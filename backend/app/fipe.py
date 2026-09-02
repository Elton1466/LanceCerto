import asyncio
import re
import httpx
from thefuzz import fuzz
from typing import Optional, List, Dict, Tuple, Any
import logging

from app.models import FipeItem
from app.utils import (
    BRAND_ALIASES_CARROS, 
    BRAND_ALIASES_MOTOS, 
    normalize_currency, 
    normalize_model_query
)

logger = logging.getLogger(__name__)

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36 LanceCerto/2.0"
}

FIPE_PARALLELUM_URL = "https://parallelum.com.br/fipe/api/v1"
BRASIL_API_URL = "https://brasilapi.com.br/api/fipe"

# Semáforo estrito (1) para evitar bloqueio por concorrência (HTTP 429)
SEMAPHORE = asyncio.Semaphore(1)

async def safe_get(client: httpx.AsyncClient, url: str, retries: int = 3) -> Optional[httpx.Response]:
    """Executa requisição GET respeitando semáforo de concorrência estrito e backoff em caso de 429."""
    for attempt in range(retries + 1):
        async with SEMAPHORE:
            try:
                resp = await client.get(url, headers=HEADERS, timeout=12.0)
                if resp.status_code == 200:
                    return resp
                elif resp.status_code == 429:
                    wait_time = 1.5 * (attempt + 1)
                    logger.info(f"Rate limit em {url}. Aguardando {wait_time}s para retentativa...")
                    await asyncio.sleep(wait_time)
                else:
                    logger.warning(f"Status {resp.status_code} para {url}")
            except Exception as e:
                if attempt == retries:
                    logger.warning(f"Falha na requisição {url}: {e}")
                await asyncio.sleep(0.5)
    return None

async def get_fipe_marcas(client: httpx.AsyncClient, tipo: str = "carros") -> List[Dict[str, Any]]:
    """Obtém lista de marcas da FIPE em tempo real usando Brasil API com fallback para Parallelum."""
    # 1. Prioridade: Brasil API oficial
    try:
        brasil_url = f"{BRASIL_API_URL}/marcas/v1/{tipo}"
        resp = await client.get(brasil_url, headers=HEADERS, timeout=8.0)
        if resp.status_code == 200:
            raw_marcas = resp.json()
            return [{"codigo": str(m.get("valor")), "nome": m.get("nome")} for m in raw_marcas]
    except Exception as e:
        logger.warning(f"Falha ao buscar marcas na Brasil API ({tipo}): {e}")

    # 2. Fallback: Parallelum
    paral_url = f"{FIPE_PARALLELUM_URL}/{tipo}/marcas"
    resp = await safe_get(client, paral_url)
    if resp and resp.status_code == 200:
        return resp.json()
    
    return []

async def get_fipe_modelos(client: httpx.AsyncClient, marca_id: str, tipo: str = "carros") -> List[Dict[str, Any]]:
    """Obtém lista de modelos de uma marca em tempo real."""
    url = f"{FIPE_PARALLELUM_URL}/{tipo}/marcas/{marca_id}/modelos"
    resp = await safe_get(client, url)
    if resp and resp.status_code == 200:
        data = resp.json()
        return data.get("modelos", []) if isinstance(data, dict) else data
    return []

async def get_model_years(client: httpx.AsyncClient, marca_id: str, modelo_id: int, tipo: str = "carros") -> List[Dict[str, Any]]:
    """Obtém os anos disponíveis de um modelo específico na FIPE em tempo real."""
    url = f"{FIPE_PARALLELUM_URL}/{tipo}/marcas/{marca_id}/modelos/{modelo_id}/anos"
    resp = await safe_get(client, url)
    if resp and resp.status_code == 200:
        anos = resp.json()
        return anos.get("anos", []) if isinstance(anos, dict) else anos
    return []

def match_fipe_brand(marca_raw: str, marcas_list: List[Dict[str, Any]], tipo: str = "carros") -> Optional[Dict[str, Any]]:
    """
    Encontra a marca FIPE correspondente usando aliases e fuzzy matching.
    """
    if not marca_raw or not marcas_list:
        return None
    
    marca_clean = marca_raw.strip().upper()
    aliases = BRAND_ALIASES_MOTOS if tipo == "motos" else BRAND_ALIASES_CARROS
    
    # 1. Alias direto
    alias_target = aliases.get(marca_clean)
    if alias_target:
        for m in marcas_list:
            if m["nome"].upper() == alias_target.upper():
                return m
            if alias_target.upper() in m["nome"].upper():
                return m

    # 2. Match exato ou por prefixo
    for m in marcas_list:
        m_name = m["nome"].upper()
        if m_name == marca_clean or m_name.startswith(marca_clean + " ") or m_name.startswith(marca_clean + "-"):
            return m

    # 3. Fuzzy matching
    best_score = -1
    best_brand = None
    for m in marcas_list:
        score = fuzz.token_set_ratio(marca_clean.lower(), m["nome"].lower())
        if score > best_score and score >= 60:
            best_score = score
            best_brand = m
            
    return best_brand

async def fetch_valuation_for_year(
    client: httpx.AsyncClient,
    marca_id: str,
    modelo_item: Dict[str, Any],
    ano_codigo: str,
    tipo: str = "carros",
    score_match: float = 0.0
) -> Optional[FipeItem]:
    """Busca o preço oficial FIPE de um modelo e ano em tempo real."""
    modelo_id = modelo_item["codigo"]
    modelo_nome = modelo_item["nome"]

    preco_url = f"{FIPE_PARALLELUM_URL}/{tipo}/marcas/{marca_id}/modelos/{modelo_id}/anos/{ano_codigo}"
    resp = await safe_get(client, preco_url)
    if resp and resp.status_code == 200:
        data = resp.json()
        val_num = normalize_currency(data.get("Valor")) or 0.0
        return FipeItem(
            codigo_fipe=data.get("CodigoFipe"),
            marca=data.get("Marca", ""),
            modelo=data.get("Modelo", modelo_nome),
            ano_modelo=int(data.get("AnoModelo") or 0),
            combustivel=data.get("Combustivel"),
            valor=val_num,
            valor_formatado=data.get("Valor", "R$ 0,00"),
            mes_referencia=data.get("MesReferencia"),
            score_match=round(score_match, 1)
        )
    return None

async def _search_single_category(
    client: httpx.AsyncClient,
    tipo: str,
    marca_raw: str,
    modelo_raw: str,
    target_year: Optional[int],
    max_suggestions: int = 5
) -> Tuple[Optional[FipeItem], bool, List[FipeItem]]:
    """Executa a busca em funil com requisições sequenciais protegidas contra 429."""
    marcas = await get_fipe_marcas(client, tipo)
    matched_brand = match_fipe_brand(marca_raw, marcas, tipo)
    
    if not matched_brand:
        return None, True, []

    marca_id = str(matched_brand["codigo"])
    modelos = await get_fipe_modelos(client, marca_id, tipo)
    if not modelos:
        return None, True, []

    # Normalização inteligente do modelo buscado
    norm_query = normalize_model_query(modelo_raw)
    logger.info(f"[DEBUG FIPE] -> Buscando modelo normalizado: '{norm_query}' (Original: '{modelo_raw}') na marca: {matched_brand.get('nome')} [ID {marca_id}] ({tipo})")
    
    q_tokens = norm_query.split()
    q_family = q_tokens[0] if q_tokens else ""
    if len(q_tokens) >= 2 and q_tokens[0] in ["T", "GRAND", "NOVO", "NOVA", "CG", "CB", "XRE", "FAZER", "MT", "G", "F", "R", "XMAX", "NMAX"]:
        q_family = f"{q_tokens[0]} {q_tokens[1]}"

    # Pré-filtra candidatos mais promissores por família e termos
    candidate_models = []
    for m in modelos:
        if not isinstance(m, dict):
            continue
        m_nome = m.get("nome", "")
        m_norm = normalize_model_query(m_nome)
        pre_score = fuzz.token_set_ratio(norm_query.lower(), m_norm.lower())
        
        # Bonificação por família
        if q_family and (q_family.lower() in m_norm.lower() or q_family.lower().replace(" ", "") in m_norm.lower().replace(" ", "")):
            pre_score += 40
            
        candidate_models.append((pre_score, m))

    candidate_models.sort(key=lambda x: x[0], reverse=True)
    
    # Seleciona apenas os modelos mais relevantes (máximo 3) para evitar chamadas excessivas
    if candidate_models and candidate_models[0][0] >= 80:
        top_candidates = [m for sc, m in candidate_models if sc >= 60][:3]
    else:
        top_candidates = [m for sc, m in candidate_models if sc >= 40][:4]
        
    if not top_candidates:
        top_candidates = [m for _, m in candidate_models[:2]]

    # FILTRO OBRIGATÓRIO DE ANO COM FALLBACK BLINDADO - Execução Sequencial com Delay Anti-429
    valid_models_for_year: List[Tuple[Dict[str, Any], str]] = []
    for m in top_candidates:
        anos_res = await get_model_years(client, marca_id, m["codigo"], tipo)
        if isinstance(anos_res, list) and len(anos_res) > 0:
            matching_ano = None
            if target_year:
                # 1. Busca exata pelo ano
                matching_ano = next((a for a in anos_res if str(target_year) in a.get("codigo", "") or str(target_year) in a.get("nome", "")), None)
                # 2. Fallback Zero KM para ano corrente/seguinte
                if not matching_ano and target_year in [2025, 2026]:
                    matching_ano = next((a for a in anos_res if "32000" in a.get("codigo", "")), None)
            
            # 3. FALLBACK DEFINITIVO: Se não achou o ano alvo ou se target_year for None, pega o primeiro (mais recente)
            if not matching_ano and len(anos_res) > 0:
                matching_ano = anos_res[0]

            if matching_ano:
                valid_models_for_year.append((m, matching_ano["codigo"]))
        await asyncio.sleep(0.4)

    # FUZZY MATCHING FINAL APENAS NOS MODELOS DO ANO ALVO
    scored_final = []
    for m, ano_codigo in valid_models_for_year:
        m_nome = m.get("nome", "") if isinstance(m, dict) else str(m)
        m_norm = normalize_model_query(m_nome)
        
        set_ratio = fuzz.token_set_ratio(norm_query.lower(), m_norm.lower())
        sort_ratio = fuzz.token_sort_ratio(norm_query.lower(), m_norm.lower())
        final_score = (set_ratio * 0.7) + (sort_ratio * 0.3)
        
        if q_family and q_family.lower() in m_norm.lower():
            final_score = min(100.0, final_score + 15.0)

        scored_final.append((final_score, m, ano_codigo))

    scored_final.sort(key=lambda x: x[0], reverse=True)

    if not scored_final:
        return None, True, []

    # BUSCA DAS AVALIAÇÕES FIPE - Execução Sequencial com Delay Anti-429
    valid_fipe_items: List[FipeItem] = []
    for item in scored_final[:max_suggestions]:
        final_score, m, ano_codigo = item
        val_item = await fetch_valuation_for_year(client, marca_id, m, ano_codigo, tipo, score_match=final_score)
        if val_item and val_item.valor > 0:
            valid_fipe_items.append(val_item)
        await asyncio.sleep(0.4)

    if not valid_fipe_items:
        return None, True, []

    top_fipe = valid_fipe_items[0]
    sugestoes = valid_fipe_items[1:]

    top_score = top_fipe.score_match or 0.0
    if top_score < 80.0:
        return None, True, valid_fipe_items

    return top_fipe, False, sugestoes

async def find_fipe_matches_funnel(
    categoria: str,
    marca_raw: Optional[str],
    modelo_raw: Optional[str],
    target_year: Optional[int],
    max_suggestions: int = 5
) -> Tuple[Optional[FipeItem], bool, List[FipeItem]]:
    """
    ESTRATÉGIA DE BUSCA EM FUNIL COM MECANISMO DE BUSCA DUPLA / FALLBACK EM TEMPO REAL:
    1. Categoria Primária: Executa funil na categoria deduzida (ex: motos ou carros).
    2. Fallback Automático: Se a categoria primária não encontrar modelos/marca válidos,
       engatilha automaticamente a busca na categoria alternativa (carros <-> motos) na mesma requisição.
    3. Retorna o resultado com a maior precisão e sugestões.
    """
    if not marca_raw or not modelo_raw:
        return None, False, []

    primary_tipo = categoria if categoria in ["carros", "motos", "caminhoes"] else "carros"

    async with httpx.AsyncClient(verify=False, timeout=15.0) as client:
        # 1. Tenta na categoria primária
        top_fipe, needs_manual, sugestoes = await _search_single_category(
            client=client,
            tipo=primary_tipo,
            marca_raw=marca_raw,
            modelo_raw=modelo_raw,
            target_year=target_year,
            max_suggestions=max_suggestions
        )

        if top_fipe or sugestoes:
            return top_fipe, needs_manual, sugestoes

        # 2. MECANISMO DE BUSCA DUPLA / FALLBACK DEFINITIVO:
        alt_tipo = "motos" if primary_tipo == "carros" else "carros"
        logger.info(f"Busca primária em '{primary_tipo}' retornou 0 resultados. Engatilhando busca dupla em '{alt_tipo}' para '{marca_raw} {modelo_raw}'...")
        
        alt_top, alt_needs, alt_sugestoes = await _search_single_category(
            client=client,
            tipo=alt_tipo,
            marca_raw=marca_raw,
            modelo_raw=modelo_raw,
            target_year=target_year,
            max_suggestions=max_suggestions
        )

        if alt_top or alt_sugestoes:
            logger.info(f"Busca dupla em '{alt_tipo}' obteve sucesso para '{marca_raw} {modelo_raw}'!")
            return alt_top, alt_needs, alt_sugestoes

        logger.warning(f"Busca FIPE falhou em ambas as categorias ({primary_tipo} e {alt_tipo}) para {marca_raw} {modelo_raw} ({target_year}).")
        return None, True, []

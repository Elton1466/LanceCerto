import asyncio
import logging
import os
from typing import Any, Dict, List, Optional, Tuple

import httpx
from thefuzz import fuzz

from app.models import FipeItem
from app.utils import (
    BRAND_ALIASES_CARROS,
    BRAND_ALIASES_MOTOS,
    normalize_currency,
    normalize_model_query,
)

logger = logging.getLogger(__name__)

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36 LanceCerto/2.1"
    )
}

FIPE_PARALLELUM_URL = os.getenv("FIPE_PARALLELUM_URL", "https://parallelum.com.br/fipe/api/v1")
BRASIL_API_URL = os.getenv("BRASIL_API_URL", "https://brasilapi.com.br/api/fipe")
HTTP_VERIFY_SSL = os.getenv("HTTP_VERIFY_SSL", "false").lower() == "true"

_SEMAPHORES: Dict[int, asyncio.Semaphore] = {}


def _get_semaphore() -> asyncio.Semaphore:
    """Retorna um Semaphore associado ao event loop ativo (seguro em múltiplos loops/testes)."""
    loop_id = id(asyncio.get_running_loop())
    semaphore = _SEMAPHORES.get(loop_id)
    if semaphore is None:
        semaphore = asyncio.Semaphore(1)
        _SEMAPHORES[loop_id] = semaphore
    return semaphore


async def safe_get(client: httpx.AsyncClient, url: str, retries: int = 2) -> Optional[httpx.Response]:
    """Executa requisição GET respeitando semáforo e timeout rápido para Vercel Serverless (3.5s)."""
    semaphore = _get_semaphore()
    for attempt in range(retries + 1):
        async with semaphore:
            try:
                resp = await client.get(url, headers=HEADERS, timeout=3.5)
                if resp.status_code == 200:
                    return resp
                elif resp.status_code == 429:
                    wait_time = 0.5 * (attempt + 1)
                    await asyncio.sleep(wait_time)
            except Exception as e:
                if attempt == retries:
                    logger.warning("Falha na requisição %s: %s", url, e)
                await asyncio.sleep(0.2)
    return None

async def get_fipe_marcas(client: httpx.AsyncClient, tipo: str = "carros") -> List[Dict[str, Any]]:
    """Obtém lista de marcas da FIPE em tempo real usando Brasil API com fallback para Parallelum."""
    try:
        brasil_url = f"{BRASIL_API_URL}/marcas/v1/{tipo}"
        resp = await client.get(brasil_url, headers=HEADERS, timeout=3.0)
        if resp.status_code == 200:
            raw_marcas = resp.json()
            return [{"codigo": str(m.get("valor")), "nome": m.get("nome")} for m in raw_marcas]
    except Exception as e:
        logger.warning(f"Falha ao buscar marcas na Brasil API ({tipo}): {e}")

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
    """Obtém os anos disponíveis de um modelo específico na FIPE."""
    url = f"{FIPE_PARALLELUM_URL}/{tipo}/marcas/{marca_id}/modelos/{modelo_id}/anos"
    resp = await safe_get(client, url)
    if resp and resp.status_code == 200:
        anos = resp.json()
        return anos.get("anos", []) if isinstance(anos, dict) else anos
    return []

def find_best_year_match(fipe_years_list: List[Dict[str, Any]], target_year: Optional[int]) -> Optional[Dict[str, Any]]:
    """
    Filtra a lista de anos da FIPE buscando correspondência exata com o target_year do leilão.
    Limpa sufixos de combustível (ex: '2024-1' -> '2024') antes de comparar.
    """
    if not fipe_years_list:
        return None

    if not target_year:
        return fipe_years_list[0]

    target_str = str(target_year)

    # Tentativa 1: Busca o ano exato comparando o código sanitizado (ex: "2024-1" -> "2024")
    for fipe_year_obj in fipe_years_list:
        raw_code = str(fipe_year_obj.get("codigo", fipe_year_obj.get("ano", "")))
        clean_year = raw_code.split('-')[0].strip()
        if clean_year == target_str:
            return fipe_year_obj

    # Tentativa 1.5: Busca pelo nome (ex: "2024 Gasolina" -> "2024")
    for fipe_year_obj in fipe_years_list:
        raw_name = str(fipe_year_obj.get("nome", ""))
        clean_name_year = raw_name.split()[0].strip() if raw_name else ""
        if clean_name_year == target_str:
            return fipe_year_obj

    # Tentativa 2: Fallback para "32000" (Zero KM) APENAS se target_year >= 2025
    if target_year >= 2025:
        for fipe_year_obj in fipe_years_list:
            raw_code = str(fipe_year_obj.get("codigo", fipe_year_obj.get("ano", "")))
            clean_year = raw_code.split('-')[0].strip()
            if clean_year == "32000":
                return fipe_year_obj

    # Tentativa 3: Retorna o mais recente se nada bater
    return fipe_years_list[0]

def match_fipe_brand(marca_raw: str, marcas_list: List[Dict[str, Any]], tipo: str = "carros") -> Optional[Dict[str, Any]]:
    if not marca_raw or not marcas_list:
        return None

    marca_clean = marca_raw.strip().upper()
    aliases = BRAND_ALIASES_MOTOS if tipo == "motos" else BRAND_ALIASES_CARROS

    alias_target = aliases.get(marca_clean)
    if alias_target:
        for m in marcas_list:
            if m["nome"].upper() == alias_target.upper():
                return m
            if alias_target.upper() in m["nome"].upper():
                return m

    for m in marcas_list:
        m_name = m["nome"].upper()
        if m_name == marca_clean or m_name.startswith(marca_clean + " ") or m_name.startswith(marca_clean + "-"):
            return m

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
    marcas = await get_fipe_marcas(client, tipo)
    matched_brand = match_fipe_brand(marca_raw, marcas, tipo)

    if not matched_brand:
        return None, True, []

    marca_id = str(matched_brand["codigo"])
    modelos = await get_fipe_modelos(client, marca_id, tipo)
    if not modelos:
        return None, True, []

    norm_query = normalize_model_query(modelo_raw)
    q_tokens = norm_query.split()
    q_family = q_tokens[0] if q_tokens else ""
    if len(q_tokens) >= 2 and q_tokens[0] in ["T", "GRAND", "NOVO", "NOVA", "CG", "CB", "XRE", "FAZER", "MT", "G", "F", "R", "XMAX", "NMAX"]:
        q_family = f"{q_tokens[0]} {q_tokens[1]}"

    candidate_models = []
    for m in modelos:
        if not isinstance(m, dict):
            continue
        m_nome = m.get("nome", "")
        m_norm = normalize_model_query(m_nome)
        pre_score = fuzz.token_set_ratio(norm_query.lower(), m_norm.lower())

        if q_family and (q_family.lower() in m_norm.lower() or q_family.lower().replace(" ", "") in m_norm.lower().replace(" ", "")):
            pre_score += 40

        candidate_models.append((pre_score, m))

    candidate_models.sort(key=lambda x: x[0], reverse=True)
    top_candidates = [m for sc, m in candidate_models if sc >= 50][:2]
    if not top_candidates:
        top_candidates = [m for _, m in candidate_models[:2]]

    valid_models_for_year: List[Tuple[Dict[str, Any], str]] = []
    for m in top_candidates:
        anos_res = await get_model_years(client, marca_id, m["codigo"], tipo)
        if isinstance(anos_res, list) and len(anos_res) > 0:
            matching_ano = find_best_year_match(anos_res, target_year)
            if matching_ano:
                valid_models_for_year.append((m, matching_ano["codigo"]))
        await asyncio.sleep(0.1)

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

    valid_fipe_items: List[FipeItem] = []
    for item in scored_final[:max_suggestions]:
        final_score, m, ano_codigo = item
        val_item = await fetch_valuation_for_year(client, marca_id, m, ano_codigo, tipo, score_match=final_score)
        if val_item and val_item.valor > 0:
            valid_fipe_items.append(val_item)
        await asyncio.sleep(0.1)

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
    if not marca_raw or not modelo_raw:
        return None, False, []

    primary_tipo = categoria if categoria in ["carros", "motos", "caminhoes"] else "carros"

    async with httpx.AsyncClient(verify=HTTP_VERIFY_SSL, timeout=6.0) as client:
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

        alt_tipo = "motos" if primary_tipo == "carros" else "carros"
        alt_top, alt_needs, alt_sugestoes = await _search_single_category(
            client=client,
            tipo=alt_tipo,
            marca_raw=marca_raw,
            modelo_raw=modelo_raw,
            target_year=target_year,
            max_suggestions=max_suggestions
        )

        if alt_top or alt_sugestoes:
            return alt_top, alt_needs, alt_sugestoes

        return None, True, []

import logging
import os
import re
from typing import List, Optional
from urllib.parse import unquote

import httpx
from bs4 import BeautifulSoup

try:
    from curl_cffi.requests import AsyncSession

    CURL_CFFI_AVAILABLE = True
except ImportError:
    CURL_CFFI_AVAILABLE = False
    logging.getLogger(__name__).warning("curl_cffi não suportado neste ambiente.")

from app.models import VehicleScrapeResult
from app.utils import (
    detect_vehicle_category,
    extract_condition_tags,
    extract_years,
    format_currency_brl,
    normalize_currency,
    parse_freitas_url,
    parse_vehicle_title,
)

logger = logging.getLogger(__name__)

HTTP_VERIFY_SSL = os.getenv("HTTP_VERIFY_SSL", "false").lower() == "true"

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7",
}


# =============================================================================
# SCRAPER FREITAS LEILOEIRO
# =============================================================================
async def fetch_lot_photos(client: httpx.AsyncClient, leilao_id: str, lote_numero: str) -> List[str]:
    """Busca as fotos de alta resolução da galeria do lote no Freitas (timeout rápido de 4s)."""
    photos_url = (
        f"https://www.freitasleiloeiro.com.br/Leiloes/ListarFotosLote"
        f"?leilaoId={leilao_id}&loteNumero={lote_numero}"
    )
    try:
        resp = await client.get(photos_url, headers=HEADERS, timeout=4.0)
        if resp.status_code == 200:
            soup = BeautifulSoup(resp.text, "html.parser")
            imgs: List[str] = []
            for img in soup.find_all("img"):
                src = img.get("src") or img.get("data-src")
                if src and "freitasleiloeiro" in src and ("/FOTOS/" in src or "/LEILOES/" in src):
                    if src not in imgs and not src.endswith("loading-gif.gif"):
                        imgs.append(src)
            return imgs
    except Exception as e:
        logger.warning("Aviso ao buscar fotos do lote Freitas: %s", e)
    return []


def parse_freitas_html(
    html: str,
    url: str,
    leilao_id: str,
    lote_numero: str,
    photos: Optional[List[str]] = None,
) -> VehicleScrapeResult:
    """Extrai os campos estruturados de uma página HTML do Freitas Leiloeiro."""
    soup = BeautifulSoup(html, "html.parser")
    photo_list = list(photos) if photos else []

    h1_el = soup.find("h1")
    h1_text = h1_el.get_text(strip=True) if h1_el else ""
    title_text = soup.title.get_text(strip=True) if soup.title else ""

    marca_raw: Optional[str] = None
    modelo_raw: Optional[str] = None
    ano_fab: Optional[int] = None
    ano_mod: Optional[int] = None
    placa: Optional[str] = None
    combustivel: Optional[str] = None
    cor: Optional[str] = None
    vehicle_line: str = ""
    observacoes: str = ""

    # Descrição completa: (MARCA/MODELO), (ANO), PLACA: (PLACA), (COMBUSTÍVEL), (COR)
    desc_regex = (
        r"([A-Z0-9\.\-\s]+/[A-Z0-9\.\-\s]+),\s*(\d{2,4}(?:/\d{2,4})?),"
        r"\s*PLACA:\s*([^,]+),\s*([^,]+),\s*([^<\n\r]+)"
    )
    desc_match = re.search(desc_regex, html)

    if desc_match:
        raw_marca_modelo = desc_match.group(1).strip()
        raw_ano = desc_match.group(2).strip()
        raw_placa = desc_match.group(3).strip()
        raw_comb = desc_match.group(4).strip()
        raw_cor = re.sub(r"<[^>]+>", "", desc_match.group(5).strip()).strip()

        vehicle_line = f"{raw_marca_modelo}, {raw_ano}, PLACA: {raw_placa}, {raw_comb}, {raw_cor}"
        marca_raw, modelo_raw = parse_vehicle_title(raw_marca_modelo)
        ano_fab, ano_mod = extract_years(raw_ano)
        placa = raw_placa
        combustivel = raw_comb
        cor = raw_cor

    # Fallback nos blocos justify_divs
    justify_divs = []
    for div in soup.find_all(["div", "p"]):
        style = div.get("style", "")
        if "justify" in style:
            txt = div.get_text(separator=" ", strip=True)
            if txt and not txt.startswith("Html.Raw"):
                justify_divs.append(txt)

    for jd in justify_divs:
        if re.search(
            r"\b(?:PLACA|GASOL|ALC|FLEX|DIESEL|GASOLINA|19\d\d|20\d\d|\d{2}/\d{2})\b",
            jd,
            re.IGNORECASE,
        ):
            if not vehicle_line:
                vehicle_line = jd
            else:
                observacoes += " " + jd
        else:
            observacoes += " " + jd

    if not marca_raw or not modelo_raw:
        if not vehicle_line:
            h3 = soup.find("h3")
            if h3:
                vehicle_line = h3.get_text(strip=True)
            elif title_text:
                vehicle_line = title_text

        parts = [p.strip() for p in vehicle_line.split(",") if p.strip()]
        headline = parts[0] if parts else vehicle_line
        marca_raw, modelo_raw = parse_vehicle_title(headline)

        if not ano_mod:
            ano_fab, ano_mod = extract_years(vehicle_line)
            if not ano_mod and observacoes:
                ano_fab, ano_mod = extract_years(observacoes)

        if not placa:
            placa_match = re.search(r"PLACA:\s*([A-Z0-9_\-]+)", vehicle_line, re.IGNORECASE)
            if placa_match:
                placa = placa_match.group(1).strip()
            else:
                placa_alt = re.search(
                    r"\b([A-Z]{3}[0-9][A-Z0-9][0-9]{2}|[A-Z]{3}-[0-9]{4}|[A-Z_]{3}-[0-9_]{4})\b",
                    vehicle_line,
                )
                if placa_alt:
                    placa = placa_alt.group(1).strip()

        if not combustivel and len(parts) >= 4:
            combustivel = parts[3] if "PLACA" in parts[2].upper() else None
        if not cor and len(parts) >= 5:
            cor = parts[4]

    categoria = detect_vehicle_category(
        h1_text=h1_text,
        title_text=title_text,
        raw_headline=vehicle_line,
        brand_raw=marca_raw,
        model_raw=modelo_raw,
    )

    target_year = ano_mod or ano_fab

    lance_atual: Optional[float] = None
    try:
        # 1ª Tentativa: Busca o input oculto diretamente pelo ID sem Regex
        hd_lance = soup.find("input", id="hdMaiorLance")
        if hd_lance and hd_lance.get("value"):
            valor_cru = str(hd_lance.get("value")).strip()  # Ex: "51000,0"
            if valor_cru:
                valor_limpo = valor_cru.replace(".", "").replace(",", ".")
                lance_atual = float(valor_limpo)

        # 2ª Tentativa (Fallback): Procura o texto dentro da div principal
        if not lance_atual:
            dv_lance = soup.find("div", id="dvMaiorLance")
            if dv_lance:
                for div in dv_lance.find_all("div"):
                    texto_div = div.get_text(strip=True)
                    if "R$" in texto_div:
                        apenas_numeros = "".join(c for c in texto_div if c.isdigit() or c == ",")
                        if apenas_numeros:
                            lance_atual = float(apenas_numeros.replace(",", "."))
                            break
    except Exception:
        pass  # Mantém None se falhar, exibindo "A definir" no frontend

    local_leilao = None
    loc_match = re.search(r"Local do leil[aã]o:\s*([^<\n\r]+)", html, re.IGNORECASE)
    if loc_match:
        local_leilao = re.sub(r"<[^>]+>", "", loc_match.group(1)).strip()

    comitente = None
    comitente_match = re.search(
        r"LEIL[AÃ]O[^\-]+-\s*(\d+\s*IM[ÓO]VEIS|\d+\s*VE[ÍI]CULOS)?\s*-?\s*"
        r"([A-Z0-9\s\.\/]+(?:BANCO[A-Z\s]+|FINANCEIRA|S\/A|LTDA))",
        html,
        re.IGNORECASE,
    )
    if comitente_match:
        comitente = comitente_match.group(2).strip()

    full_text_for_tags = f"{vehicle_line} {observacoes}"
    tags = extract_condition_tags(full_text_for_tags)

    imagem_principal = photo_list[0] if photo_list else None

    return VehicleScrapeResult(
        url=url,
        leilao_id=leilao_id,
        lote_numero=lote_numero,
        titulo_bruto=vehicle_line or h1_text or title_text,
        categoria_veiculo=categoria,
        marca_extraida=marca_raw,
        modelo_extraido=modelo_raw,
        ano_fabricacao=ano_fab,
        ano_modelo=ano_mod,
        target_year=target_year,
        placa=placa,
        combustivel=combustivel,
        cor=cor,
        lance_atual=lance_atual,
        lance_atual_formatado=format_currency_brl(lance_atual) if lance_atual else None,
        local_leilao=local_leilao,
        comitente=comitente,
        observacoes=observacoes.strip() or None,
        tags_condicao=tags,
        imagem_principal=imagem_principal,
        fotos=photo_list,
    )


async def scrape_freitas_lot(url: str) -> VehicleScrapeResult:
    """Realiza o scraping completo de um lote do Freitas Leiloeiro."""
    leilao_id, lote_numero = parse_freitas_url(url)
    if not leilao_id or not lote_numero:
        raise ValueError(
            "URL inválida do Freitas Leiloeiro. Não foi possível identificar leilaoId e loteNumero."
        )

    async with httpx.AsyncClient(verify=HTTP_VERIFY_SSL, timeout=15.0) as client:
        try:
            resp = await client.get(url, headers=HEADERS)
        except Exception as e:
            raise ValueError(f"Falha ao conectar com o Freitas Leiloeiro: {e}") from e

        if resp.status_code != 200:
            raise ValueError(
                f"Não foi possível acessar a página do lote. Código HTTP: {resp.status_code}"
            )

        photos = await fetch_lot_photos(client, leilao_id, lote_numero)
        return parse_freitas_html(resp.text, url, leilao_id, lote_numero, photos=photos)


# =============================================================================
# SCRAPER MILAN LEILÕES (milanleiloes.com.br)
# =============================================================================
def parse_milan_html(html: str, url: str) -> VehicleScrapeResult:
    """Extrai os campos estruturados de uma página HTML do Milan Leilões."""
    soup = BeautifulSoup(html, "html.parser")

    # 1. Título e Linha do Veículo
    vehicle_line = ""
    for h1 in soup.find_all("h1"):
        txt = h1.get_text(strip=True)
        if not any(k in txt.lower() for k in ["milan", "leilão", "leilao", "voltar"]) and len(txt) > 5:
            vehicle_line = txt
            break

    if not vehicle_line:
        for h in soup.find_all(["h2", "h3", "div", "p"]):
            txt = h.get_text(strip=True)
            if re.search(r"\b(ANO\s*\d{4}/\d{4}|\d{4}/\d{4})\b", txt) and len(txt) < 120:
                vehicle_line = txt
                break

    if not vehicle_line:
        vehicle_line = soup.title.get_text(strip=True) if soup.title else "Lote Milan Leilões"

    clean_title = re.sub(r"\bANO\s*\d{4}(?:/\d{4})?\b", "", vehicle_line, flags=re.IGNORECASE).strip()
    clean_title = re.sub(r"\b\d{4}/\d{4}\b", "", clean_title).strip()

    marca_raw, modelo_raw = parse_vehicle_title(clean_title)
    ano_fab, ano_mod = extract_years(vehicle_line)
    if not ano_mod and not ano_fab:
        ano_fab, ano_mod = extract_years(html)

    target_year = ano_mod or ano_fab

    # 2. Galeria de Fotos
    photos: List[str] = []
    for img in soup.find_all("img"):
        src = img.get("src") or img.get("data-src") or ""
        if "_next/image?url=" in src:
            match = re.search(r"url=([^&]+)", src)
            if match:
                real_url = unquote(match.group(1))
                if "veiculos" in real_url and real_url not in photos:
                    photos.append(real_url)
        elif "cloudflarestorage.com" in src or "veiculos" in src:
            if src not in photos and not src.endswith(".svg") and not src.endswith(".gif"):
                photos.append(src)

    imagem_principal = photos[0] if photos else None

    # 3. Especificações (Placa, Combustível, Cor)
    placa = None
    combustivel = None
    cor = None

    spec_match = re.search(r"Final Placa\s*([0-9A-Z]+)", html, re.IGNORECASE)
    if spec_match:
        placa = f"Final Placa {spec_match.group(1)}"

    if "DIESEL" in vehicle_line.upper():
        combustivel = "DIESEL"
    elif "FLEX" in vehicle_line.upper():
        combustivel = "FLEX"
    elif "GASOLINA" in vehicle_line.upper():
        combustivel = "GASOLINA"

    # 4. Lance Atual
    lance_atual = None
    lance_match = re.search(
        r"(?:LANCE ATUAL|Maior Lance|Valor Inicial)[^\d]*R\$\s*([\d\.,]+)",
        html,
        re.IGNORECASE,
    )
    if lance_match:
        val_str = lance_match.group(1).strip()
        if val_str and val_str != "---":
            lance_atual = normalize_currency(val_str)

    # 5. Comitente
    comitente = None
    comitente_match = re.search(r"\((J\.SAFRA|SAFRA|BANCO[^\)]+)\)", html, re.IGNORECASE)
    if comitente_match:
        comitente = comitente_match.group(1).strip()
    else:
        comit_img = soup.find("img", src=re.compile(r"imgComitentes", re.I))
        if comit_img:
            comit_src = str(comit_img.get("src") or "")
            if "safra" in comit_src.lower():
                comitente = "BANCO SAFRA"

    # 6. Número do Lote
    lote_match = re.search(r"[?&]lote=(\d+)", url, re.IGNORECASE) or re.search(
        r"/lote/(\d+)", url, re.IGNORECASE
    )
    lote_numero = lote_match.group(1) if lote_match else "N/A"

    categoria = detect_vehicle_category(vehicle_line, vehicle_line, vehicle_line, marca_raw, modelo_raw)
    tags = extract_condition_tags(html)

    return VehicleScrapeResult(
        url=url,
        leilao_id="milan",
        lote_numero=lote_numero,
        titulo_bruto=vehicle_line,
        categoria_veiculo=categoria,
        marca_extraida=marca_raw,
        modelo_extraido=modelo_raw,
        ano_fabricacao=ano_fab,
        ano_modelo=ano_mod,
        target_year=target_year,
        placa=placa,
        combustivel=combustivel,
        cor=cor,
        lance_atual=lance_atual,
        lance_atual_formatado=format_currency_brl(lance_atual) if lance_atual else None,
        local_leilao="Milan Leilões - SP",
        comitente=comitente,
        observacoes=None,
        tags_condicao=tags,
        imagem_principal=imagem_principal,
        fotos=photos,
    )


async def scrape_milan_lot(url: str) -> VehicleScrapeResult:
    """Realiza o scraping de um lote do Milan Leilões utilizando curl_cffi AsyncSession."""
    if not CURL_CFFI_AVAILABLE:
        raise ValueError(
            "O ambiente atual não suporta a extração do Milan Leilões (Dependência CFFI ausente)."
        )

    async with AsyncSession(impersonate="chrome110", timeout=15.0) as client:
        try:
            resp = await client.get(url, headers=HEADERS)
        except Exception as e:
            raise ValueError(f"Falha de conexão com o Milan Leilões: {e}") from e

        if resp.status_code == 403 or "Just a moment" in resp.text or "Um momento" in resp.text:
            raise ValueError(
                "A barreira de segurança (Cloudflare/WAF) do Milan Leilões impediu a leitura direta do lote."
            )

        if resp.status_code != 200:
            raise ValueError(
                f"Não foi possível acessar a página do lote no Milan Leilões. Código HTTP: {resp.status_code}"
            )

        html = resp.text

    return parse_milan_html(html, url)


# =============================================================================
# ROTEADOR DE SCRAPING (DISPATCHER PATTERN MULTI-LEILOEIRO)
# =============================================================================
async def process_auction_url(url: str) -> VehicleScrapeResult:
    """Identifica a plataforma leiloeira a partir da URL e chama o scraper dedicado."""
    url_lower = url.lower()

    if "freitasleiloeiro.com.br" in url_lower:
        return await scrape_freitas_lot(url)
    elif "milanleiloes.com.br" in url_lower:
        return await scrape_milan_lot(url)
    else:
        raise ValueError(
            "Leiloeiro ainda não suportado. Atualmente oferecemos suporte ao Freitas Leiloeiro e Milan Leilões."
        )

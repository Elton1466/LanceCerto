import re
import httpx
from bs4 import BeautifulSoup
from typing import Optional, List, Dict, Any

from app.models import VehicleScrapeResult
from app.utils import (
    parse_freitas_url,
    parse_vehicle_title,
    extract_years,
    extract_condition_tags,
    detect_vehicle_category,
    normalize_currency,
    format_currency_brl
)

HEADERS = {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36 LanceCerto/2.0",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7",
}

async def fetch_lot_photos(client: httpx.AsyncClient, leilao_id: str, lote_numero: str) -> List[str]:
    """Busca as fotos de alta resolução da galeria do lote no Freitas (timeout rápido de 4s)."""
    photos_url = f"https://www.freitasleiloeiro.com.br/Leiloes/ListarFotosLote?leilaoId={leilao_id}&loteNumero={lote_numero}"
    try:
        resp = await client.get(photos_url, headers=HEADERS, timeout=4.0)
        if resp.status_code == 200:
            soup = BeautifulSoup(resp.text, "html.parser")
            imgs = []
            for img in soup.find_all("img"):
                src = img.get("src") or img.get("data-src")
                if src and "freitasleiloeiro" in src and ("/FOTOS/" in src or "/LEILOES/" in src):
                    if src not in imgs and not src.endswith("loading-gif.gif"):
                        imgs.append(src)
            return imgs
    except Exception as e:
        print(f"Aviso ao buscar fotos do lote: {e}")
    return []

async def scrape_freitas_lot(url: str) -> VehicleScrapeResult:
    """
    Realiza o scraping completo de um lote do Freitas Leiloeiro.
    Otimizado para Vercel Serverless (timeout total rápido < 5s).
    """
    leilao_id, lote_numero = parse_freitas_url(url)
    if not leilao_id or not lote_numero:
        raise ValueError("URL inválida do Freitas Leiloeiro. Não foi possível identificar leilaoId e loteNumero.")

    async with httpx.AsyncClient(follow_redirects=True, verify=False) as client:
        resp = await client.get(url, headers=HEADERS, timeout=5.0)
        if resp.status_code != 200:
            raise ValueError(f"Não foi possível acessar a página do lote. Código HTTP: {resp.status_code}")

        html = resp.text
        soup = BeautifulSoup(html, "html.parser")

        # 1. Extrai fotos via endpoint oficial de alta resolução
        photos = await fetch_lot_photos(client, leilao_id, lote_numero)

        # 2. Busca elementos estruturais de texto (H1, Title)
        h1_el = soup.find("h1")
        h1_text = h1_el.get_text(strip=True) if h1_el else ""
        title_text = soup.title.get_text(strip=True) if soup.title else ""

        # Variáveis principais a serem extraídas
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
        desc_regex = r'([A-Z0-9\.\-\s]+/[A-Z0-9\.\-\s]+),\s*(\d{2,4}(?:/\d{2,4})?),\s*PLACA:\s*([^,]+),\s*([^,]+),\s*([^<\n\r]+)'
        desc_match = re.search(desc_regex, html)

        if desc_match:
            raw_marca_modelo = desc_match.group(1).strip()
            raw_ano = desc_match.group(2).strip()
            raw_placa = desc_match.group(3).strip()
            raw_comb = desc_match.group(4).strip()
            raw_cor = desc_match.group(5).strip()
            raw_cor = re.sub(r'<[^>]+>', '', raw_cor).strip()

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
            if re.search(r'\b(?:PLACA|GASOL|ALC|FLEX|DIESEL|GASOLINA|19\d\d|20\d\d|\d{2}/\d{2})\b', jd, re.IGNORECASE):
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
                placa_match = re.search(r'PLACA:\s*([A-Z0-9_\-]+)', vehicle_line, re.IGNORECASE)
                if placa_match:
                    placa = placa_match.group(1).strip()
                else:
                    placa_alt = re.search(r'\b([A-Z]{3}[0-9][A-Z0-9][0-9]{2}|[A-Z]{3}-[0-9]{4}|[A-Z_]{3}-[0-9_]{4})\b', vehicle_line)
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
            model_raw=modelo_raw
        )

        target_year = ano_mod or ano_fab

        lance_atual = None
        lance_match = re.search(r'(?:Maior lance|Lance atual|Lance inicial|Valor inicial)[^R$]*R\$\s*([\d\.,]+)', html, re.IGNORECASE)
        if lance_match:
            lance_atual = normalize_currency(lance_match.group(1))

        local_leilao = None
        loc_match = re.search(r'Local do leil[aã]o:\s*([^<\n\r]+)', html, re.IGNORECASE)
        if loc_match:
            local_leilao = re.sub(r'<[^>]+>', '', loc_match.group(1)).strip()

        comitente = None
        comitente_match = re.search(r'LEIL[AÃ]O[^\-]+-\s*(\d+\s*IM[ÓO]VEIS|\d+\s*VE[ÍI]CULOS)?\s*-?\s*([A-Z0-9\s\.\/]+(?:BANCO[A-Z\s]+|FINANCEIRA|S\/A|LTDA))', html, re.IGNORECASE)
        if comitente_match:
            comitente = comitente_match.group(2).strip()

        full_text_for_tags = f"{vehicle_line} {observacoes}"
        tags = extract_condition_tags(full_text_for_tags)

        imagem_principal = photos[0] if photos else None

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
            fotos=photos
        )

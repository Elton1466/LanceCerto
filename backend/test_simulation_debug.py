import logging
import asyncio
from app.utils import detect_vehicle_category, extract_years, parse_vehicle_title, normalize_to_4_digits
from app.scraper import scrape_freitas_lot
from app.models import VehicleScrapeResult

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger("LanceCerto")

SYNTHETIC_LOTS = [
    (
        "LOTE SIMULADO 1 (YAMAHA XMAX 25/25)",
        "YAMAHA/XMAX 250 ABS, 25/25, PLACA: B__-___9, GASOLINA, AZUL"
    ),
    (
        "LOTE SIMULADO 2 (BMW G310 GS 23/24)",
        "BMW/G310 GS, 23/24, PLACA: R__-___4, GASOLINA, PRETA"
    ),
    (
        "LOTE SIMULADO 3 (HONDA XRE 190 24/25)",
        "HONDA/XRE 190 ABS, 24/25, PLACA: K__-___8, FLEX, VERMELHA"
    )
]

def simulate_scraped_vehicle(titulo: str) -> VehicleScrapeResult:
    parts = [p.strip() for p in titulo.split(",") if p.strip()]
    headline = parts[0] if parts else titulo
    marca_raw, modelo_raw = parse_vehicle_title(headline)
    categoria = detect_vehicle_category(raw_headline=headline, brand_raw=marca_raw, model_raw=modelo_raw)
    ano_fab, ano_mod = extract_years(titulo)
    target_year = ano_mod or ano_fab

    return VehicleScrapeResult(
        url="https://www.freitasleiloeiro.com.br/simulado",
        leilao_id="SIMULADO",
        lote_numero="999",
        titulo_bruto=titulo,
        categoria_veiculo=categoria,
        marca_extraida=marca_raw,
        modelo_extraido=modelo_raw,
        ano_fabricacao=ano_fab,
        ano_modelo=ano_mod,
        target_year=target_year
    )

def run_simulation():
    print("\n" + "="*70)
    print("      SIMULAÇÃO DE ENTRADA DO SCRAPER -> FUNIL DA FIPE")
    print("="*70 + "\n")

    for desc, titulo in SYNTHETIC_LOTS:
        print(f"--- {desc} ---")
        print(f"Texto Bruto do Freitas: \"{titulo}\"")
        vehicle = simulate_scraped_vehicle(titulo)
        
        # Log Crítico Exato Solicitado
        logger.info(f"[DEBUG SCRAPER] -> Categoria: {vehicle.categoria_veiculo} | Marca: {vehicle.marca_extraida} | Modelo: {vehicle.modelo_extraido} | Ano Alvo: {vehicle.target_year}")
        print()

if __name__ == "__main__":
    run_simulation()

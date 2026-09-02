import asyncio
from app.utils import detect_vehicle_category, extract_years, parse_vehicle_title
from app.fipe import find_fipe_matches_funnel
from app.main import app
from fastapi.testclient import TestClient

CASES_CATEGORY_DETECTION = [
    # (headline, brand_raw, model_raw, expected_category)
    ("HONDA/XRE 190", "HONDA", "XRE 190", "motos"),
    ("HONDA/CG 160 FAN", "HONDA", "CG 160 FAN", "motos"),
    ("HONDA/BIZ 125", "HONDA", "BIZ 125", "motos"),
    ("HONDA/CIVIC SEDAN LX 2.0", "HONDA", "CIVIC SEDAN LX 2.0", "carros"),
    ("HONDA/HR-V EXL 1.8", "HONDA", "HR-V EXL 1.8", "carros"),
    ("YAMAHA/FZ25 FAZER", "YAMAHA", "FZ25 FAZER", "motos"),
    ("YAMAHA/MT03 ABS", "YAMAHA", "MT03 ABS", "motos"),
    ("BMW/F800 GS", "BMW", "F800 GS", "motos"),
    ("BMW/320I ACTIVEFLEX", "BMW", "320I ACTIVEFLEX", "carros"),
    ("SUZUKI/YES 125", "SUZUKI", "YES 125", "motos"),
    ("SUZUKI/JIMNY 4X4", "SUZUKI", "JIMNY 4X4", "carros"),
    ("KAWASAKI/NINJA 400", "KAWASAKI", "NINJA 400", "motos"),
    ("TOYOTA/COROLLA XEI20FLEX", "TOYOTA", "COROLLA XEI20FLEX", "carros")
]

CASES_YEAR_NORMALIZATION = [
    ("HONDA/CG 160 FAN, 26/26, PLACA: U__-___1, GASOL/ALC", (2026, 2026)),
    ("YAMAHA/FZ25 FAZER, 24/25, PLACA: T__-___0, GASOLINA", (2024, 2025)),
    ("TOYOTA/COROLLA XEI20FLEX, 16/17, PLACA: F__-___8", (2016, 2017)),
    ("KIA/SPORTAGE LX2 OFFG4, 12/13, PLACA: E__-___2", (2012, 2013)),
    ("FIAT/UNO MILLE, 98/99, PLACA: C__-___5", (1998, 1999)),
    ("VW/T CROSS CL TSI, 2024/2025, PLACA: S__-___3", (2024, 2025))
]

REAL_AUCTION_URLS = [
    (
        "MOTO: Yamaha FZ25 Fazer 24/25 (Lote 4)",
        "https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=7977&loteNumero=4"
    ),
    (
        "MOTO: Yamaha MT-03 24/25 (Lote 5)",
        "https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=7977&loteNumero=5"
    ),
    (
        "MOTO: Honda CG 160 Fan 26/26 (Lote 58)",
        "https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=7977&loteNumero=58"
    ),
    (
        "CARRO: Toyota Corolla 16/17 (Lote 7)",
        "https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=7977&loteNumero=7"
    )
]

def test_unit_detection():
    print("================================================================")
    print("   1. TESTE UNITÁRIO: DETECÇÃO INTELIGENTE DE CATEGORIA")
    print("================================================================")
    for headline, brand, model, expected in CASES_CATEGORY_DETECTION:
        res = detect_vehicle_category(raw_headline=headline, brand_raw=brand, model_raw=model)
        status = "OK" if res == expected else "FALHOU"
        print(f"[{status}] '{brand} {model}' -> Detectado: {res.upper()} (Esperado: {expected.upper()})")
        assert res == expected, f"Falha na detecção para {brand} {model}: obteve {res}, esperado {expected}"

def test_unit_years():
    print("\n================================================================")
    print("   2. TESTE UNITÁRIO: EXTRAÇÃO E NORMALIZAÇÃO DE ANOS")
    print("================================================================")
    for text, expected in CASES_YEAR_NORMALIZATION:
        y1, y2 = extract_years(text)
        status = "OK" if (y1, y2) == expected else "FALHOU"
        print(f"[{status}] '{text[:45]}...' -> ({y1}, {y2}) (Esperado: {expected})")
        assert (y1, y2) == expected, f"Falha nos anos para '{text}': obteve ({y1}, {y2}), esperado {expected}"

async def test_dual_search_fallback():
    print("\n================================================================")
    print("   3. TESTE DE BUSCA DUPLA / FALLBACK AUTOMÁTICO NA FIPE")
    print("================================================================")
    # Passando deliberadamente 'categoria = carros' para uma moto Honda CG 160 Fan
    # O backend DEVE engatilhar o fallback para motos e encontrar o modelo!
    print("-> Testando Fallback forçado: Buscando 'HONDA CG 160 FAN' com categoria inicial 'carros'...")
    fipe, needs_manual, sugestoes = await find_fipe_matches_funnel(
        categoria="carros", # Forçado errado de propósito para testar a busca dupla
        marca_raw="HONDA",
        modelo_raw="CG 160 FAN",
        target_year=2026
    )
    if fipe:
        print(f" [OK SUCESSO DO FALLBACK]: FIPE recuperada: {fipe.modelo} ({fipe.ano_modelo}) - {fipe.valor_formatado} [Score: {fipe.score_match}%]")
    else:
        print(" [FALHOU]: Fallback não encontrou a FIPE.")
    assert fipe is not None and "CG 160" in fipe.modelo

def test_api_real_lots():
    print("\n================================================================")
    print("   4. TESTE INTEGRADO ENDPOINT /api/analyze COM LOTES REAIS")
    print("================================================================")
    client = TestClient(app)
    for desc, url in REAL_AUCTION_URLS:
        print(f"\n[CENÁRIO]: {desc}")
        resp = client.post("/api/analyze", json={"url": url})
        assert resp.status_code == 200, f"Erro {resp.status_code}: {resp.text}"
        data = resp.json()
        veiculo = data["veiculo"]
        fipe = data["fipe_selecionada"]
        needs_manual = data["fipe_needs_manual_selection"]

        print(f" -> Categoria Detectada: {veiculo['categoria_veiculo'].upper()}")
        print(f" -> Marca / Modelo: {veiculo['marca_extraida']} | {veiculo['modelo_extraido']}")
        print(f" -> Anos: {veiculo['ano_fabricacao']}/{veiculo['ano_modelo']} (Target Year: {veiculo['target_year']})")
        print(f" -> Requer Manual: {needs_manual}")
        if fipe:
            print(f" -> MATCH FIPE: {fipe['modelo']} ({fipe['ano_modelo']}) | Valor: {fipe['valor_formatado']} | Score: {fipe['score_match']}%")
        else:
            print(" -> [AVISO]: FIPE aguardando seleção manual.")
        
        assert fipe is not None or len(data.get("sugestoes_fipe", [])) > 0

if __name__ == "__main__":
    test_unit_detection()
    test_unit_years()
    asyncio.run(test_dual_search_fallback())
    test_api_real_lots()
    print("\n>>> TODOS OS TESTES PASSARAM COM 100% DE SUCESSO! <<<")

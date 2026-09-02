import asyncio
from app.main import app
from fastapi.testclient import TestClient

TEST_CASES = [
    (
        "MOTO: Yamaha MT-03 24/25 (Ano Modelo: 2025)",
        "https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=7977&loteNumero=5"
    ),
    (
        "CARRO: Toyota Corolla XEI20FLEX 16/17 (Ano Modelo: 2017 - Não pode ser 1999!)",
        "https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=7977&loteNumero=7"
    ),
    (
        "CARRO: VW T-Cross CL TSI 24/25 (Ano Modelo: 2025)",
        "https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=8022&loteNumero=1"
    ),
    (
        "CARRO: Kia Sportage LX2 12/13 (Ano Modelo: 2013)",
        "https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=8022&loteNumero=3"
    ),
]

def run_tests():
    client = TestClient(app)
    print("================================================================")
    print("   TESTE DE VALIDAÇÃO DO FUNIL FIPE (MOTO + ANO ESTRITO)")
    print("================================================================")

    for desc, url in TEST_CASES:
        print(f"\n[CENÁRIO]: {desc}")
        print(f"URL: {url}")
        resp = client.post("/api/analyze", json={"url": url})
        
        if resp.status_code != 200:
            print(f" [ERRO {resp.status_code}]: {resp.text}")
            continue

        data = resp.json()
        veiculo = data["veiculo"]
        fipe = data["fipe_selecionada"]
        needs_manual = data["fipe_needs_manual_selection"]
        sugestoes = data["sugestoes_fipe"]

        print(f" -> Categoria Detectada: {veiculo['categoria_veiculo'].upper()}")
        print(f" -> Marca / Modelo Extraídos: {veiculo['marca_extraida']} | {veiculo['modelo_extraido']}")
        print(f" -> Ano Fab / Mod: {veiculo['ano_fabricacao']} / {veiculo['ano_modelo']} (Target Year: {veiculo['target_year']})")
        print(f" -> Requer Seleção Manual (<80%)?: {needs_manual}")
        
        if fipe:
            print(f" -> MATCH FIPE: {fipe['modelo']}")
            print(f" -> ANO FIPE: {fipe['ano_modelo']} (Combustível: {fipe['combustivel']})")
            print(f" -> VALOR FIPE: {fipe['valor_formatado']} | Cód: {fipe['codigo_fipe']} | Score: {fipe['score_match']}%")
        else:
            print(" -> [AVISO]: FIPE aguardando seleção manual.")

        if sugestoes:
            print(f" -> Sugestões do mesmo ano ({len(sugestoes)}):")
            for s in sugestoes[:3]:
                print(f"     * {s['modelo']} ({s['ano_modelo']}) - {s['valor_formatado']} [Score: {s['score_match']}%]")

        print(" [OK] Validação de cenário concluída!")

if __name__ == "__main__":
    run_tests()

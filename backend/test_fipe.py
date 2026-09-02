import asyncio
from app.main import app
from fastapi.testclient import TestClient

TEST_URLS = [
    ("Lote 001 - VW T-Cross", "https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=8022&loteNumero=1"),
    ("Lote 002 - VW Nivus", "https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=8022&loteNumero=2"),
    ("Lote 003 - Kia Sportage", "https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=8022&loteNumero=3"),
    ("Lote 005 - Hyundai HB20S", "https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=8022&loteNumero=5"),
]

def run_tests():
    client = TestClient(app)
    print("==========================================================")
    print("   TESTE DE INTEGRAÇÃO FIPE & ANALYZE (PASSO 2)")
    print("==========================================================")

    for name, url in TEST_URLS:
        print(f"\n[Testando]: {name}")
        print(f"URL: {url}")
        resp = client.post("/api/analyze", json={"url": url})
        
        if resp.status_code != 200:
            print(f" [ERRO {resp.status_code}]: {resp.text}")
            continue

        data = resp.json()
        veiculo = data["veiculo"]
        fipe = data["fipe_selecionada"]
        sugestoes = data["sugestoes_fipe"]

        print(f" -> Veículo: {veiculo['titulo_bruto']}")
        print(f" -> Tags de Risco: {veiculo['tags_condicao']}")
        print(f" -> Fotos encontradas: {len(veiculo['fotos'])}")
        
        if fipe:
            print(f" -> MATCH FIPE: {fipe['modelo']}")
            print(f" -> VALOR FIPE: {fipe['valor_formatado']} (R$ {fipe['valor']:,.2f})")
            print(f" -> Cód FIPE: {fipe['codigo_fipe']} | Ano: {fipe['ano_modelo']} | Score: {fipe['score_match']}%")
        else:
            print(" -> [AVISO]: Nenhum match FIPE automático direto encontrado.")

        if sugestoes:
            print(f" -> Sugestões alternativas ({len(sugestoes)}):")
            for s in sugestoes[:3]:
                print(f"     * {s['modelo']} ({s['ano_modelo']}) - {s['valor_formatado']} [Score: {s['score_match']}%]")

        print(" [OK] Lote analisado com sucesso!")

if __name__ == "__main__":
    run_tests()

import asyncio
import json
import sys
from app.scraper import scrape_freitas_lot

TEST_URLS = [
    "https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=8022&loteNumero=1",
    "https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=8022&loteNumero=2",
    "https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=8022&loteNumero=3",
    "https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=8022&loteNumero=5",
]

async def main():
    print("==================================================")
    print("   TESTE DE SCRAPING - FREITAS LEILOEIRO (PASSO 1)")
    print("==================================================")
    for url in TEST_URLS:
        print(f"\n[Testando URL]: {url}")
        try:
            res = await scrape_freitas_lot(url)
            print(f" -> Título: {res.titulo_bruto}")
            print(f" -> Marca: {res.marca_extraida} | Modelo: {res.modelo_extraido}")
            print(f" -> Ano Fab: {res.ano_fabricacao} | Ano Mod: {res.ano_modelo}")
            print(f" -> Placa: {res.placa} | Combustível: {res.combustivel} | Cor: {res.cor}")
            print(f" -> Lance Atual/Inicial: {res.lance_atual_formatado}")
            print(f" -> Tags de Condição: {res.tags_condicao}")
            print(f" -> Total Fotos: {len(res.fotos)} | Foto Principal: {res.imagem_principal}")
            print(" [OK] Scraping concluído com sucesso!")
        except Exception as e:
            print(f" [FALHA]: {e}")

if __name__ == "__main__":
    asyncio.run(main())

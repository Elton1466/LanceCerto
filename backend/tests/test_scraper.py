import asyncio

import pytest

from app.scraper import parse_freitas_html, parse_milan_html, process_auction_url

FREITAS_SAMPLE_HTML = """
<html>
  <head><title>Freitas Leiloeiro - Lote 12</title></head>
  <body>
    <h1>LOTE 12 - VEÍCULO</h1>
    <p style="text-align: justify;">
      TOYOTA/COROLLA XEI20FLEX, 16/17, PLACA: F__-___8, FLEX, PRATA
    </p>
    <div style="text-align: justify;">
      Veículo recuperável de FINANCEIRA. IPVA 2026 Pago. Sem chave.
    </div>
    <input type="hidden" id="hdMaiorLance" value="51000,0" />
    <div>Local do leilão: Pátio Santa Bárbara - SP</div>
    <div>LEILÃO 8022 - 120 VEÍCULOS - BANCO SANTANDER S/A</div>
  </body>
</html>
"""

FREITAS_FALLBACK_BID_HTML = """
<html>
  <head><title>Freitas Leiloeiro - Lote 4</title></head>
  <body>
    <p style="text-align: justify;">
      YAMAHA/MT03 ABS, 24/25, PLACA: T__-___0, GASOLINA, AZUL
    </p>
    <div id="dvMaiorLance">
      <div>Maior Lance</div>
      <div>R$ 18.500,00</div>
    </div>
  </body>
</html>
"""

MILAN_SAMPLE_HTML = """
<html>
  <head><title>Milan Leilões</title></head>
  <body>
    <h1>HONDA/HR-V EXL 1.8 FLEX ANO 2020/2021</h1>
    <div>Final Placa 7</div>
    <div>LANCE ATUAL: R$ 62.300,00</div>
    <div>Comitente (BANCO SAFRA) - Origem Financeira</div>
    <img src="/_next/image?url=https%3A%2F%2Fcdn.example.com%2Fveiculos%2Ffoto1.jpg&w=828" />
    <img src="https://pub.r2.cloudflarestorage.com/veiculos/foto2.jpg" />
  </body>
</html>
"""


def test_parse_freitas_html_with_hidden_input_bid():
    url = "https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=8022&loteNumero=12"
    photos = ["https://www.freitasleiloeiro.com.br/FOTOS/8022/12_1.jpg"]

    result = parse_freitas_html(FREITAS_SAMPLE_HTML, url, "8022", "12", photos=photos)

    assert result.leilao_id == "8022"
    assert result.lote_numero == "12"
    assert result.categoria_veiculo == "carros"
    assert result.marca_extraida == "TOYOTA"
    assert result.modelo_extraido == "COROLLA XEI20FLEX"
    assert result.ano_fabricacao == 2016
    assert result.ano_modelo == 2017
    assert result.target_year == 2017
    assert result.placa == "F__-___8"
    assert result.combustivel == "FLEX"
    assert result.cor == "PRATA"
    assert result.lance_atual == 51000.0
    assert result.lance_atual_formatado == "R$ 51.000,00"
    assert result.local_leilao == "Pátio Santa Bárbara - SP"
    assert "Recuperável" in result.tags_condicao
    assert "Sem Chave" in result.tags_condicao
    assert "IPVA Pago" in result.tags_condicao
    assert result.imagem_principal == photos[0]


def test_parse_freitas_html_with_div_fallback_and_moto_category():
    url = "https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=7977&loteNumero=4"

    result = parse_freitas_html(FREITAS_FALLBACK_BID_HTML, url, "7977", "4")

    assert result.categoria_veiculo == "motos"
    assert result.marca_extraida == "YAMAHA"
    assert result.modelo_extraido == "MT03 ABS"
    assert result.ano_fabricacao == 2024
    assert result.ano_modelo == 2025
    assert result.lance_atual == 18500.0
    assert result.lance_atual_formatado == "R$ 18.500,00"


def test_parse_milan_html():
    url = "https://www.milanleiloes.com.br/Leiloes/Lote?lote=42"

    result = parse_milan_html(MILAN_SAMPLE_HTML, url)

    assert result.leilao_id == "milan"
    assert result.lote_numero == "42"
    assert result.categoria_veiculo == "carros"
    assert result.marca_extraida == "HONDA"
    assert result.ano_fabricacao == 2020
    assert result.ano_modelo == 2021
    assert result.target_year == 2021
    assert result.placa == "Final Placa 7"
    assert result.combustivel == "FLEX"
    assert result.lance_atual == 62300.0
    assert result.comitente == "BANCO SAFRA"
    assert len(result.fotos) == 2
    assert result.imagem_principal == "https://cdn.example.com/veiculos/foto1.jpg"


def test_process_auction_url_rejects_unsupported_provider():
    with pytest.raises(ValueError, match="Leiloeiro ainda não suportado"):
        asyncio.run(process_auction_url("https://www.unsupported-auction.com/lot/123"))

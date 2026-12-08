import asyncio

from fastapi.testclient import TestClient

from app import fipe, main
from app.models import FipeItem, VehicleScrapeResult


def test_find_best_year_match_exact_and_zero_km_rules():
    years = [
        {"codigo": "32000-1", "nome": "32000 Gasolina"},
        {"codigo": "2024-1", "nome": "2024 Gasolina"},
        {"codigo": "2017-5", "nome": "2017 Flex"},
    ]

    assert fipe.find_best_year_match(years, 2017)["codigo"] == "2017-5"
    assert fipe.find_best_year_match(years, 2024)["codigo"] == "2024-1"
    # Zero KM fallback only applies when target_year >= 2025
    assert fipe.find_best_year_match(years, 2026)["codigo"] == "32000-1"
    # When target_year < 2025 and missing, falls back to first (latest) item
    assert fipe.find_best_year_match(years, 2020)["codigo"] == "32000-1"
    assert fipe.find_best_year_match([], 2024) is None


def test_match_fipe_brand_aliases():
    marcas_carros = [
        {"codigo": "59", "nome": "VW - VolksWagen"},
        {"codigo": "23", "nome": "GM - Chevrolet"},
        {"codigo": "56", "nome": "Toyota"},
    ]
    assert fipe.match_fipe_brand("VW", marcas_carros, "carros")["codigo"] == "59"
    assert fipe.match_fipe_brand("CHEVROLET", marcas_carros, "carros")["codigo"] == "23"
    assert fipe.match_fipe_brand("TOYOTA", marcas_carros, "carros")["codigo"] == "56"


def test_find_fipe_matches_funnel_car_to_moto_fallback(monkeypatch):
    async def fake_marcas(_client, tipo="carros"):
        if tipo == "carros":
            return [{"codigo": "25", "nome": "Honda"}]
        return [{"codigo": "80", "nome": "HONDA"}]

    async def fake_modelos(_client, _marca_id, tipo="carros"):
        if tipo == "carros":
            return []  # Forces fallback from carros -> motos
        return [{"codigo": 999, "nome": "CG 160 FAN ESDI"}]

    async def fake_years(_client, _marca_id, _modelo_id, _tipo="carros"):
        return [{"codigo": "2026-1", "nome": "2026 Flex"}]

    async def fake_valuation(_client, _marca_id, modelo_item, _ano_codigo, _tipo="carros", score_match=0.0):
        return FipeItem(
            codigo_fipe="811138-1",
            marca="HONDA",
            modelo=modelo_item["nome"],
            ano_modelo=2026,
            combustivel="Flex",
            valor=18500.0,
            valor_formatado="R$ 18.500,00",
            mes_referencia="março de 2026",
            score_match=round(score_match, 1),
        )

    monkeypatch.setattr(fipe, "get_fipe_marcas", fake_marcas)
    monkeypatch.setattr(fipe, "get_fipe_modelos", fake_modelos)
    monkeypatch.setattr(fipe, "get_model_years", fake_years)
    monkeypatch.setattr(fipe, "fetch_valuation_for_year", fake_valuation)

    best, needs_manual, suggestions = asyncio.run(
        fipe.find_fipe_matches_funnel(
            categoria="carros",
            marca_raw="HONDA",
            modelo_raw="CG 160 FAN",
            target_year=2026,
        )
    )

    assert best is not None
    assert needs_manual is False
    assert best.modelo == "CG 160 FAN ESDI"
    assert best.valor == 18500.0
    assert suggestions == []


def test_api_health_and_root_endpoints():
    client = TestClient(main.app)

    root_res = client.get("/api")
    assert root_res.status_code == 200
    assert root_res.json()["status"] == "online"

    health_res = client.get("/api/health")
    assert health_res.status_code == 200
    assert health_res.json() == {"status": "ok", "message": "Backend operacional"}


def test_api_scrape_unsupported_url_returns_400():
    client = TestClient(main.app)

    res = client.post("/api/scrape", json={"url": "https://example.com/lot/1"})
    assert res.status_code == 400
    assert "Leiloeiro ainda não suportado" in res.json()["detail"]


def test_api_analyze_endpoint_with_mocks(monkeypatch):
    mock_vehicle = VehicleScrapeResult(
        url="https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=8022&loteNumero=1",
        leilao_id="8022",
        lote_numero="1",
        titulo_bruto="VW/T CROSS CL TSI, 24/25",
        categoria_veiculo="carros",
        marca_extraida="VW",
        modelo_extraido="T CROSS CL TSI",
        ano_fabricacao=2024,
        ano_modelo=2025,
        target_year=2025,
        lance_atual=72000.0,
        lance_atual_formatado="R$ 72.000,00",
    )
    mock_fipe = FipeItem(
        codigo_fipe="005509-3",
        marca="VW - VolksWagen",
        modelo="T-Cross Comfortline 200 TSI 1.0 Flex Aut.",
        ano_modelo=2025,
        combustivel="Flex",
        valor=132000.0,
        valor_formatado="R$ 132.000,00",
        mes_referencia="março de 2026",
        score_match=94.5,
    )

    async def fake_process_url(_url: str):
        return mock_vehicle

    async def fake_fipe_funnel(**_kwargs):
        return mock_fipe, False, []

    monkeypatch.setattr(main, "process_auction_url", fake_process_url)
    monkeypatch.setattr(main, "find_fipe_matches_funnel", fake_fipe_funnel)

    client = TestClient(main.app)
    res = client.post("/api/analyze", json={"url": mock_vehicle.url})
    assert res.status_code == 200

    body = res.json()
    assert body["success"] is True
    assert body["veiculo"]["marca_extraida"] == "VW"
    assert body["fipe_selecionada"]["codigo_fipe"] == "005509-3"
    assert body["fipe_needs_manual_selection"] is False


def test_api_fipe_search_endpoint_with_mocks(monkeypatch):
    mock_item = FipeItem(
        codigo_fipe="002111-3",
        marca="Toyota",
        modelo="Corolla XEi 2.0 Flex 16V Aut.",
        ano_modelo=2017,
        combustivel="Flex",
        valor=84500.0,
        valor_formatado="R$ 84.500,00",
        score_match=96.0,
    )

    async def fake_fipe_funnel(**_kwargs):
        return mock_item, False, []

    monkeypatch.setattr(main, "find_fipe_matches_funnel", fake_fipe_funnel)

    client = TestClient(main.app)
    res = client.get("/api/fipe/search", params={"categoria": "carros", "marca": "Toyota", "modelo": "Corolla XEi", "ano": 2017})
    assert res.status_code == 200
    items = res.json()
    assert len(items) == 1
    assert items[0]["codigo_fipe"] == "002111-3"

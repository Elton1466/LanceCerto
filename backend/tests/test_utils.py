import pytest

from app.utils import (
    detect_vehicle_category,
    extract_condition_tags,
    extract_years,
    format_currency_brl,
    normalize_currency,
    normalize_model_query,
    normalize_to_4_digits,
    parse_freitas_url,
    parse_vehicle_title,
)


@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        ("R$ 51.000,00", 51000.0),
        ("28.450,50", 28450.5),
        ("15000,0", 15000.0),
        ("28000.00", 28000.0),
        ("", None),
        (None, None),
    ],
)
def test_normalize_currency(raw, expected):
    assert normalize_currency(raw) == expected


def test_format_currency_brl():
    assert format_currency_brl(51000.0) == "R$ 51.000,00"
    assert format_currency_brl(1234.5) == "R$ 1.234,50"
    assert format_currency_brl(None) == "R$ 0,00"


def test_parse_freitas_url():
    url = "https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=8022&loteNumero=15"
    assert parse_freitas_url(url) == ("8022", "15")
    assert parse_freitas_url("https://www.freitasleiloeiro.com.br/") == (None, None)


@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        ("25", 2025),
        ("2025", 2025),
        ("16", 2016),
        ("98", 1998),
        (None, None),
        ("abc", None),
    ],
)
def test_normalize_to_4_digits(raw, expected):
    assert normalize_to_4_digits(raw) == expected


@pytest.mark.parametrize(
    ("text", "expected"),
    [
        ("HONDA/CG 160 FAN, 26/26, PLACA: U__-___1, GASOL/ALC", (2026, 2026)),
        ("YAMAHA/FZ25 FAZER, 24/25, PLACA: T__-___0, GASOLINA", (2024, 2025)),
        ("TOYOTA/COROLLA XEI20FLEX, 16/17, PLACA: F__-___8", (2016, 2017)),
        ("FIAT/UNO MILLE, 98/99, PLACA: C__-___5", (1998, 1999)),
        ("VW/T CROSS CL TSI, 2024/2025, PLACA: S__-___3", (2024, 2025)),
        ("CHEVROLET ONIX ANO 2023", (2023, 2023)),
        ("SEM ANO INFORMADO", (None, None)),
    ],
)
def test_extract_years(text, expected):
    assert extract_years(text) == expected


@pytest.mark.parametrize(
    ("headline", "brand", "model", "expected"),
    [
        ("HONDA/XRE 190", "HONDA", "XRE 190", "motos"),
        ("HONDA/CG 160 FAN", "HONDA", "CG 160 FAN", "motos"),
        ("HONDA/CIVIC SEDAN LX 2.0", "HONDA", "CIVIC SEDAN LX 2.0", "carros"),
        ("YAMAHA/FZ25 FAZER", "YAMAHA", "FZ25 FAZER", "motos"),
        ("BMW/F800 GS", "BMW", "F800 GS", "motos"),
        ("BMW/320I ACTIVEFLEX", "BMW", "320I ACTIVEFLEX", "carros"),
        ("SUZUKI/YES 125", "SUZUKI", "YES 125", "motos"),
        ("SUZUKI/JIMNY 4X4", "SUZUKI", "JIMNY 4X4", "carros"),
        ("SCANIA/R 450 A6X2", "SCANIA", "R 450 A6X2", "caminhoes"),
    ],
)
def test_detect_vehicle_category(headline, brand, model, expected):
    assert detect_vehicle_category(raw_headline=headline, brand_raw=brand, model_raw=model) == expected


def test_normalize_model_query():
    assert "G 310 GS" in normalize_model_query("G310 GS")
    assert "XMAX 250 ABS" in normalize_model_query("XMAX")
    assert "2.0 FLEX" in normalize_model_query("COROLLA XEI20FLEX")
    assert "COMFORTLINE" in normalize_model_query("T CROSS CL TSI")


def test_extract_condition_tags():
    notes = "Veículo SINISTRADO, Média Monta, Sem Chave, IPVA 2026 Pago, origem Seguradora."
    tags = extract_condition_tags(notes)
    assert "Sinistrado" in tags
    assert "Média Monta" in tags
    assert "Sem Chave" in tags
    assert "IPVA Pago" in tags
    assert "Origem Seguradora" in tags


@pytest.mark.parametrize(
    ("headline", "expected_brand", "expected_model"),
    [
        ("YAMAHA/XMAX, 25/25, PLACA: B__-___9", "YAMAHA", "XMAX"),
        ("I/BMW G310 GS, 23/24", "BMW", "G310 GS"),
        ("TOYOTA/COROLLA XEI20FLEX 16/17", "TOYOTA", "COROLLA XEI20FLEX"),
    ],
)
def test_parse_vehicle_title(headline, expected_brand, expected_model):
    brand, model = parse_vehicle_title(headline)
    assert brand == expected_brand
    assert model == expected_model

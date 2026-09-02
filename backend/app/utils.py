import re
from typing import Optional, Tuple, List, Dict, Set, Any, Union

# 1. Marcas exclusivas ou fortemente associadas a motocicletas
MOTO_EXCLUSIVE_BRANDS: Set[str] = {
    "YAMAHA", "KAWASAKI", "HARLEY-DAVIDSON", "HARLEY", "DUCATI", 
    "TRIUMPH", "DAFRA", "SHINERAY", "ROYAL ENFIELD", "BAJAJ", 
    "HAOJUE", "KTM", "KYMCO", "KASINSKI", "SUNDOWN", "TRAXX", 
    "VESPA", "BUELL", "INDIAN", "PIAGGIO", "APRILIA", "BETA", 
    "GAS GAS", "MUVIN", "ZONTES"
}

# Marcas de caminhões / pesados
CAMINHAO_BRANDS: Set[str] = {
    "SCANIA", "VOLVO CAMINHOES", "MERCEDES-BENZ CAMINHOES", "IVECO", "MAN", "AGRALE"
}

# 2. Palavras-chave inequívocas de motocicletas para marcas híbridas (Honda, BMW, Suzuki, etc.)
MOTO_MODEL_KEYWORDS: Set[str] = {
    # Honda
    "CG", "XRE", "BIZ", "CB", "NXR", "FAN", "TITAN", "TWISTER", "PCX", 
    "BROS", "POP", "ELITE", "LEAD", "SH150", "SH300", "FORZA", "NC750", 
    "NC700", "CRF", "HORNET", "TRANSALP", "AFRICA", "SHADOW", "GOLD WING", 
    "FALCON", "TORNADO", "SAHARA", "ADV150", "ADV350", "ADV", "START", "CARGO", 
    "POP110", "POP100", "BIZ125", "BIZ110", "CG160", "CG150", "CG125", "CB300", 
    "CB500", "CB650", "CB1000", "XRE300", "XRE190", "NXR160", "NXR150", "BROS160",
    # Yamaha
    "FZ25", "FAZER", "LANDER", "XTZ", "NMAX", "XMAX", "FLUO", "NEO", "FACTOR", 
    "CROSSER", "R3", "R6", "R1", "MT03", "MT07", "MT09", "MT", "TRACER", 
    "SUPER TENERE", "TENERE", "VIRAGO", "DRAG STAR", "CRYPTON", "RD350", "XT660", "XT600",
    # BMW
    "GS", "G310", "G310GS", "G310R", "F800", "F750", "F850", "F900", "F700", "F650", 
    "R1200", "R1250", "R1300", "R1150", "R1100", "S1000", "S1000RR", "S1000XR", 
    "C400", "C400X", "C650", "K1600", "R NINET", "HP4", "R18",
    # Suzuki
    "YES", "BANDIT", "INTRUDER", "HAYABUSA", "BURGMAN", "V-STROM", "VSTROM", 
    "DL650", "DL1000", "GSX", "GSX-R", "GSX-S", "BOULEVARD", "INAZUMA", "GLADIUS", 
    "KATANA", "DR650", "DR400", "ADDRESS", "LET'S", "EN125", "GN125",
    # Kawasaki
    "NINJA", "Z400", "Z650", "Z900", "Z1000", "VERSYS", "VULCAN", "KLX", "KX", "ZX-6R", "ZX-10R",
    # Dafra / Shineray / Royal Enfield / Bajaj / Outros
    "CITYCOM", "MAXSYM", "HORIZON", "NEXT", "APACHE", "DOMINAR", "ROUSER", 
    "METEOR", "CLASSIC 350", "HUNTER", "HIMALAYAN", "SCRAM", "INTERCEPTOR", "CONTINENTAL",
    "JET", "PHOENIX", "SHERPA", "XY50", "WORKER", "SCOOTER", "MOTONETA", "CICLOMOTOR"
}

BRAND_ALIASES_CARROS: Dict[str, str] = {
    "VW": "VW - VolksWagen",
    "VOLKSWAGEN": "VW - VolksWagen",
    "VOLKS": "VW - VolksWagen",
    "GM": "GM - Chevrolet",
    "CHEV": "GM - Chevrolet",
    "CHEVROLET": "GM - Chevrolet",
    "FIAT": "Fiat",
    "FORD": "Ford",
    "TOYOTA": "Toyota",
    "HYUNDAI": "Hyundai",
    "HONDA": "Honda",
    "RENAULT": "Renault",
    "JEEP": "Jeep",
    "NISSAN": "Nissan",
    "PEUGEOT": "Peugeot",
    "CITROEN": "Citroën",
    "CITROËN": "Citroën",
    "MITSUBISHI": "Mitsubishi",
    "BMW": "BMW",
    "M.BENZ": "Mercedes-Benz",
    "MERCEDES": "Mercedes-Benz",
    "MERCEDES-BENZ": "Mercedes-Benz",
    "AUDI": "Audi",
    "KIA": "Kia Motors",
    "CHERY": "Caoa Chery / Chery",
    "CAOA CHERY": "Caoa Chery / Chery",
    "VOLVO": "Volvo",
    "SUZUKI": "Suzuki",
    "LAND ROVER": "Land Rover",
    "RAM": "RAM",
    "PORSCHE": "Porsche",
    "JAGUAR": "Jaguar",
    "BYD": "BYD",
    "GWM": "GWM",
    "TROLLER": "Troller"
}

BRAND_ALIASES_MOTOS: Dict[str, str] = {
    "HONDA": "HONDA",
    "YAMAHA": "YAMAHA",
    "SUZUKI": "SUZUKI",
    "KAWASAKI": "KAWASAKI",
    "BMW": "BMW",
    "HARLEY-DAVIDSON": "HARLEY-DAVIDSON",
    "HARLEY": "HARLEY-DAVIDSON",
    "TRIUMPH": "TRIUMPH",
    "DUCATI": "DUCATI",
    "ROYAL ENFIELD": "ROYAL ENFIELD",
    "ROYAL": "ROYAL ENFIELD",
    "DAFRA": "DAFRA",
    "SHINERAY": "SHINERAY",
    "KTM": "KTM",
    "KYMCO": "KYMCO",
    "HAOJUE": "HAOJUE",
    "BAJAJ": "BAJAJ",
    "KASINSKI": "KASINSKI",
    "SUNDOWN": "SUNDOWN",
    "TRAXX": "TRAXX",
    "VESPA": "VESPA",
    "ZONTES": "ZONTES"
}

def normalize_currency(val_str: Optional[str]) -> Optional[float]:
    """Converte 'R$ 28.000,00' ou '28000.00' em float."""
    if not val_str:
        return None
    cleaned = re.sub(r'[^\d,.]', '', val_str)
    if not cleaned:
        return None
    if ',' in cleaned and '.' in cleaned:
        cleaned = cleaned.replace('.', '').replace(',', '.')
    elif ',' in cleaned:
        cleaned = cleaned.replace(',', '.')
    try:
        return float(cleaned)
    except ValueError:
        return None

def format_currency_brl(value: Optional[float]) -> str:
    """Converte float para 'R$ 28.000,00'."""
    if value is None:
        return "R$ 0,00"
    return f"R$ {value:,.2f}".replace(',', 'X').replace('.', ',').replace('X', '.')

def parse_freitas_url(url: str) -> Tuple[Optional[str], Optional[str]]:
    """Extrai leilaoId e loteNumero de URLs do Freitas."""
    leilao_match = re.search(r'leilaoId=(\d+)', url, re.IGNORECASE)
    lote_match = re.search(r'loteNumero=(\d+)', url, re.IGNORECASE)
    
    leilao_id = leilao_match.group(1) if leilao_match else None
    lote_numero = lote_match.group(1) if lote_match else None
    return leilao_id, lote_numero

def normalize_to_4_digits(year_str: Any) -> Optional[int]:
    """
    Converte qualquer representação de ano de 2 ou 4 dígitos para int de 4 dígitos.
    - '25' -> 2025
    - '2025' -> 2025
    - '26' -> 2026
    - '16' -> 2016
    - '98' -> 1998
    """
    if year_str is None:
        return None
    s = str(year_str).strip()
    if len(s) == 2 and s.isdigit():
        val = int(s)
        return int(f"20{s}") if val <= 50 else int(f"19{s}")
    elif len(s) == 4 and s.isdigit():
        return int(s)
    elif s.isdigit():
        return int(s)
    return None

def extract_years(text: str) -> Tuple[Optional[int], Optional[int]]:
    """
    Extrai Ano Fabricação e Ano Modelo a partir do texto do leiloeiro.
    Regra: O Ano Modelo é SEMPRE o valor da direita (ou o único valor).
    - '25/25' -> (2025, 2025) -> target_year = 2025
    - '24/25' -> (2024, 2025) -> target_year = 2025
    - '2024/2025' -> (2024, 2025) -> target_year = 2025
    - '2025' -> (2025, 2025) -> target_year = 2025
    - '25' -> (2025, 2025) -> target_year = 2025
    """
    if not text:
        return None, None

    # 1. Padrão composto: 'AAAA/AAAA' ou 'AA/AA' ou 'AAAA/AA' ou 'AA/AAAA' (ex: 24/25, 25/25, 2024/2025)
    match_composite = re.search(r'\b(\d{2,4})[/-](\d{2,4})\b', text)
    if match_composite:
        raw_fab = match_composite.group(1)
        raw_mod = match_composite.group(2) # Valor da direita = Ano Modelo
        return normalize_to_4_digits(raw_fab), normalize_to_4_digits(raw_mod)

    # 2. Padrão de 4 dígitos isolado (ex: 2025, 2017)
    match_single_4 = re.search(r'\b(19\d\d|20\d\d)\b', text)
    if match_single_4:
        y = int(match_single_4.group(1))
        return y, y

    # 3. Padrão de 2 dígitos precedido por ano/ano mod (ex: 'ANO: 25' ou 'MOD: 25')
    match_single_2 = re.search(r'\b(?:ANO|MOD|MODELO)[\s:]*(\d{2})\b', text, re.IGNORECASE)
    if match_single_2:
        y = normalize_to_4_digits(match_single_2.group(1))
        return y, y

    return None, None

def detect_vehicle_category(
    h1_text: str = "", 
    title_text: str = "", 
    raw_headline: str = "", 
    brand_raw: Optional[str] = None,
    model_raw: Optional[str] = None
) -> str:
    """
    Passo 1 do Funil: Identificação Inteligente de Categoria (motos vs carros vs caminhoes).
    1. Análise de marcas exclusivas de moto (Yamaha, Kawasaki, Harley, Ducati, Triumph, etc.).
    2. Análise de palavras-chave no modelo para marcas híbridas (Honda, BMW, Suzuki, etc.).
    3. Análise semântica no H1, título e headline do lote.
    """
    brand_clean = (brand_raw or "").strip().upper()
    model_clean = (model_raw or "").strip().upper()
    combined = f"{h1_text} {title_text} {raw_headline} {model_clean}".upper()

    # 1. Marcas exclusivas de motocicletas
    if brand_clean in MOTO_EXCLUSIVE_BRANDS:
        return "motos"

    # 2. Marcas de caminhões e pesados
    if brand_clean in CAMINHAO_BRANDS or any(k in combined for k in ["CAMINHÃO", "CAMINHAO", "ÔNIBUS", "ONIBUS", "CAVALO TRATOR", "SEMI-REBOQUE"]):
        return "caminhoes"

    # 3. Marcas Híbridas (Honda, BMW, Suzuki, etc.) e Verificação por Modelo
    model_tokens = set(re.findall(r'[A-Z0-9]+', f"{model_clean} {raw_headline.upper()}"))
    if any(token in MOTO_MODEL_KEYWORDS for token in model_tokens):
        return "motos"

    # 4. Verificação explícita por palavras-chave textuais
    if any(k in combined for k in ["MOTOCICLETA", "MOTO", "CICLOMOTOR", "SCOOTER", "MOTONETA"]):
        if re.search(r'\b(?:MOTO|MOTOS|MOTOCICLETA|MOTOCICLETAS|CICLOMOTOR|SCOOTER|MOTONETA)\b', combined):
            return "motos"

    return "carros"

def normalize_model_query(text: str) -> str:
    """
    Normaliza strings brutas do leiloeiro para maximizar o fuzzy match na FIPE:
    - Corrige espaçamentos de motos BMW (G310 GS -> G 310 GS, F800 GS -> F 800 GS, R1250 GS -> R 1250 GS)
    - Trata siglas de motos (XMAX -> XMAX 250, FZ25 FAZER -> FAZER FZ25 250, CG 160 FAN -> CG 160 FAN)
    - Separa letras e números colados (ex: XEI20FLEX -> XEI 20 FLEX -> XEI 2.0 FLEX)
    """
    if not text:
        return ""
    
    t = text.upper().strip()
    
    # 1. Separa letras e números colados com 1 ou mais letras (ex: G310 -> G 310, F800 -> F 800, MT03 -> MT 03, XEI20 -> XEI 20)
    t = re.sub(r'([A-Z]+)(\d+)', r'\1 \2', t)
    t = re.sub(r'(\d+)([A-Z]+)', r'\1 \2', t)
    
    # 2. Ajuste de Espaçamento e Siglas Específicas para Motos BMW (FIPE: 'G 310 GS', 'F 800 GS', 'R 1250 GS')
    t = re.sub(r'\bG\s*310\s*GS\b', 'G 310 GS', t)
    t = re.sub(r'\bG\s*310\s*R\b', 'G 310 R', t)
    t = re.sub(r'\bF\s*800\s*GS\b', 'F 800 GS', t)
    t = re.sub(r'\bF\s*750\s*GS\b', 'F 750 GS', t)
    t = re.sub(r'\bF\s*850\s*GS\b', 'F 850 GS', t)
    t = re.sub(r'\bF\s*900\s*R\b', 'F 900 R', t)
    t = re.sub(r'\bR\s*1200\s*GS\b', 'R 1200 GS', t)
    t = re.sub(r'\bR\s*1250\s*GS\b', 'R 1250 GS', t)
    t = re.sub(r'\bR\s*1300\s*GS\b', 'R 1300 GS', t)
    t = re.sub(r'\bS\s*1000\s*RR\b', 'S 1000 RR', t)
    t = re.sub(r'\bS\s*1000\s*XR\b', 'S 1000 XR', t)
    t = re.sub(r'\bC\s*400\s*X\b', 'C 400 X', t)
    
    # 3. Motos Yamaha (XMAX, FZ25, NMAX, Lander, MT, Crosser)
    t = re.sub(r'\bX-?MAX(?:\s*250)?(?:\s*ABS)?\b', 'XMAX 250 ABS', t)
    t = re.sub(r'\b(?:FAZER\s*)?FZ-?\s*25(?:\s*FAZER)?\b', 'FAZER FZ25 250', t)
    t = re.sub(r'\bFAZER\s*250\b', 'FAZER FZ25 250', t)
    t = re.sub(r'\bMT-?\s*03\b', 'MT-03 321', t)
    t = re.sub(r'\bMT-?\s*07\b', 'MT-07 689', t)
    t = re.sub(r'\bMT-?\s*09\b', 'MT-09 850', t)
    t = re.sub(r'\bNMAX\s*160\b', 'NMAX 160', t)
    t = re.sub(r'\bLANDER\s*250\b', 'LANDER XTZ 250', t)
    t = re.sub(r'\bCROSSER\s*150\s*Z\b', 'CROSSER Z 150 FLEX', t)
    t = re.sub(r'\bCROSSER\s*Z\b', 'CROSSER Z 150 FLEX', t)
    t = re.sub(r'\bCROSSER\s*150\s*S\b', 'CROSSER S 150 FLEX', t)
    t = re.sub(r'\bCROSSER\s*S\b', 'CROSSER S 150 FLEX', t)
    t = re.sub(r'\bCROSSER\s*150\b', 'CROSSER 150', t)
    t = re.sub(r'\bFACTOR\s*150\b', 'FACTOR YBR 150', t)

    # 4. Motos Honda (XRE, CG, Biz, Bros, Elite, Twister)
    t = re.sub(r'\bXRE\s*190\b', 'XRE 190 ABS', t)
    t = re.sub(r'\bXRE\s*300\b', 'XRE 300 ABS', t)
    t = re.sub(r'\bCG\s*160\s*FAN\b', 'CG 160 FAN ESDI', t)
    t = re.sub(r'\bCG\s*160\s*TITAN\b', 'CG 160 TITAN', t)
    t = re.sub(r'\bCG\s*160\s*START\b', 'CG 160 START', t)
    t = re.sub(r'\bNXR\s*160\b', 'NXR 160 BROS', t)
    t = re.sub(r'\bELITE\s*125\b', 'ELITE 125', t)
    t = re.sub(r'\bBIZ\s*125\b', 'BIZ 125', t)
    t = re.sub(r'\bBIZ\s*110\b', 'BIZ 110', t)
    
    # 5. Siglas e motorização de Carros
    t = re.sub(r'\b20\s*FLEX\b', '2.0 FLEX', t)
    t = re.sub(r'\b18\s*FLEX\b', '1.8 FLEX', t)
    t = re.sub(r'\b16\s*FLEX\b', '1.6 FLEX', t)
    t = re.sub(r'\b15\s*FLEX\b', '1.5 FLEX', t)
    t = re.sub(r'\b14\s*FLEX\b', '1.4 FLEX', t)
    t = re.sub(r'\b10\s*FLEX\b', '1.0 FLEX', t)
    t = re.sub(r'\b1\.6A\b', '1.6 AUT', t)
    t = re.sub(r'\b1\.0T\b', '1.0 TSI TURBO', t)
    t = re.sub(r'\b1\.4T\b', '1.4 TSI TURBO', t)
    t = re.sub(r'\b2\.0T\b', '2.0 TSI TURBO', t)
    t = re.sub(r'\bCL\b', 'COMFOR COMFORTLINE', t)
    t = re.sub(r'\bHL\b', 'HIGHLINE', t)
    t = re.sub(r'\bTL\b', 'TRENDLINE', t)
    t = re.sub(r'\bCOMF\b', 'COMFOR COMFORTLINE', t)
    t = re.sub(r'\bCOMFORTLINE\b', 'COMFOR COMFORTLINE', t)
    t = re.sub(r'\bCOMFOR\.\b', 'COMFOR COMFORTLINE', t)
    t = re.sub(r'\bAD\b', 'AUT', t)
    t = re.sub(r'\bAT\b', 'AUT', t)
    t = re.sub(r'\bMT\b(?!\s*[-]?\s*\d)', 'MEC', t)
    t = re.sub(r'\bOFFG4\b', 'LX', t)
    
    # Remove pontuação e caracteres especiais indesejados
    t = re.sub(r'[^\w\s\.]', ' ', t)
    return " ".join(t.split())

def extract_condition_tags(text: str) -> List[str]:
    """Identifica tags táticas baseadas nas observações do leiloeiro."""
    if not text:
        return []
    
    tags = []
    text_upper = text.upper()
    
    patterns = [
        (r'\bSUCATA\b', 'Sucata (Sem Direito a Doc)'),
        (r'\bRECUPER[AÁ]VEL\b', 'Recuperável'),
        (r'\bSINISTRADO\b', 'Sinistrado'),
        (r'\bPEQUENA MONTA\b', 'Pequena Monta'),
        (r'\bM[EÉ]DIA MONTA\b', 'Média Monta'),
        (r'\bGRANDE MONTA\b', 'Grande Monta'),
        (r'\bDANOS ESTRUTURAIS\b', 'Danos Estruturais'),
        (r'\bAIR BAGS? DANIFICADOS?\b', 'Air Bags Danificados'),
        (r'\bSEM CHAVE\b', 'Sem Chave'),
        (r'\bSEM ESTEPE\b', 'Sem Estepe'),
        (r'\bKIT G[AÁ]S\b', 'Possui Kit Gás'),
        (r'\bMOTOR (?:QUEIMADO|TRAVADO|DESMONTADO)\b', 'Avarias no Motor'),
        (r'\bC[AÂ]MBIO DANIFICADO\b', 'Avarias no Câmbio'),
        (r'\bIPVA \d{4} PAGO\b', 'IPVA Pago'),
        (r'\bREMARCA[CÇ][AÃ]O\b', 'Remarcação de Chassi/Motor'),
        (r'\bFINANCEIRA\b', 'Recuperado de Financiamento'),
        (r'\bSEGURADORA\b', 'Origem Seguradora'),
        (r'\bFROTA\b', 'Ex-Frota')
    ]
    
    for regex, label in patterns:
        if re.search(regex, text_upper):
            if label not in tags:
                tags.append(label)
                
    return tags

def parse_vehicle_title(headline: str) -> Tuple[Optional[str], Optional[str]]:
    """
    Extrai Marca e Modelo de headlines do Freitas, limpando vírgulas, anos e placas:
    'YAMAHA/XMAX, 25/25, PLACA: B__-___9' -> ('YAMAHA', 'XMAX')
    'BMW/G310 GS, 23/24, PLACA: R__-___4' -> ('BMW', 'G310 GS')
    'VW/T CROSS CL TSI, 24/25' -> ('VW', 'T CROSS CL TSI')
    'TOYOTA/COROLLA XEI20FLEX, 16/17' -> ('TOYOTA', 'COROLLA XEI20FLEX')
    """
    cleaned = headline.strip()
    # Remove prefixos de importação (I/ ou IMP/)
    cleaned = re.sub(r'^(?:I/|IMP/|I_|IMP_)', '', cleaned, flags=re.IGNORECASE).strip()
    
    brand_raw = None
    model_raw = cleaned
    
    if '/' in cleaned:
        parts = cleaned.split('/', 1)
        brand_raw = parts[0].strip()
        model_raw = parts[1].strip()
    else:
        parts = cleaned.split(' ', 1)
        if len(parts) == 2:
            brand_raw = parts[0].strip()
            model_raw = parts[1].strip()

    # 1. Limpeza agressiva no model_raw para remover anos, vírgulas, placas e combustíveis
    if model_raw:
        # Remove vírgula e tudo que vier após ela (ex: 'XMAX 250 ABS, 25/25, PLACA: ...' -> 'XMAX 250 ABS')
        model_raw = re.sub(r',\s*.*$', '', model_raw).strip()
        # Remove anos compostos no formato AA/AA ou AAAA/AAAA (ex: 'XMAX 25/25' -> 'XMAX', 'COROLLA 16/17' -> 'COROLLA')
        model_raw = re.sub(r'\b(?:\d{2}|\d{4})/(?:\d{2}|\d{4})\b.*$', '', model_raw).strip()
        # Remove anos de 4 dígitos (19xx ou 20xx) isolados (ex: 'COROLLA 2017' -> 'COROLLA')
        model_raw = re.sub(r'\b(?:19\d\d|20\d\d)\b.*$', '', model_raw).strip()
        # Remove sufixos como PLACA:, GASOLINA, FLEX
        model_raw = re.sub(r'\bPLACA[:\s].*$', '', model_raw, flags=re.IGNORECASE).strip()
        model_raw = re.sub(r'\b(?:GASOLINA|ALCOOL|FLEX|DIESEL|GASOL)\b.*$', '', model_raw, flags=re.IGNORECASE).strip()
        model_raw = model_raw.strip(' ,/-')

    return brand_raw, model_raw

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, HttpUrl, Field

class AnalyzeRequest(BaseModel):
    url: str = Field(..., description="URL do lote no Freitas Leiloeiro")

class FipeItem(BaseModel):
    codigo_fipe: Optional[str] = None
    marca: str
    modelo: str
    ano_modelo: int
    combustivel: Optional[str] = None
    valor: float
    valor_formatado: str
    mes_referencia: Optional[str] = None
    score_match: Optional[float] = 0.0

class VehicleScrapeResult(BaseModel):
    url: str
    leilao_id: Optional[str] = None
    lote_numero: Optional[str] = None
    titulo_bruto: str
    categoria_veiculo: str = "carros" # "carros", "motos", "caminhoes"
    marca_extraida: Optional[str] = None
    modelo_extraido: Optional[str] = None
    ano_fabricacao: Optional[int] = None
    ano_modelo: Optional[int] = None
    target_year: Optional[int] = None
    placa: Optional[str] = None
    combustivel: Optional[str] = None
    cor: Optional[str] = None
    cambio: Optional[str] = None
    km: Optional[str] = None
    lance_atual: Optional[float] = None
    lance_atual_formatado: Optional[str] = None
    local_leilao: Optional[str] = None
    comitente: Optional[str] = None
    observacoes: Optional[str] = None
    tags_condicao: List[str] = []
    imagem_principal: Optional[str] = None
    fotos: List[str] = []

class AnalyzeResponse(BaseModel):
    success: bool
    message: Optional[str] = None
    veiculo: VehicleScrapeResult
    fipe_selecionada: Optional[FipeItem] = None
    fipe_needs_manual_selection: bool = False
    sugestoes_fipe: List[FipeItem] = []

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import logging
from typing import Optional, List

from app.models import AnalyzeRequest, VehicleScrapeResult, AnalyzeResponse, FipeItem
from app.scraper import scrape_freitas_lot
from app.fipe import find_fipe_matches_funnel, get_fipe_marcas, get_fipe_modelos

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

app = FastAPI(
    title="LanceCerto API",
    description="API de Scraping e Busca FIPE em Funil (Categoria -> Marca -> Ano -> Fuzzy) para Freitas Leiloeiro",
    version="2.0.0"
)

# Configuração de CORS para permitir acesso do frontend React
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {
        "status": "online",
        "app": "LanceCerto API (FIPE Funnel v2)",
        "endpoints": {
            "health": "/api/health",
            "scrape": "/api/scrape",
            "analyze": "/api/analyze",
            "fipe_search": "/api/fipe/search"
        }
    }

@app.get("/api/health")
async def health_check():
    return {"status": "ok", "message": "Backend operacional"}

@app.post("/api/scrape", response_model=VehicleScrapeResult)
async def scrape_vehicle(request: AnalyzeRequest):
    """
    Endpoint focado exclusivamente no scraping dos dados do veículo a partir da URL do Freitas.
    """
    logger.info(f"Iniciando scraping para URL: {request.url}")
    try:
        data = await scrape_freitas_lot(request.url)
        return data
    except ValueError as e:
        logger.warning(f"Erro de validação ao raspar URL {request.url}: {e}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Erro interno no scraping de {request.url}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Falha ao extrair dados do leiloeiro: {str(e)}")

@app.post("/api/analyze", response_model=AnalyzeResponse)
async def analyze_lot(request: AnalyzeRequest):
    """
    Endpoint principal consolidado com Busca em Funil:
    1. Scraping do lote (marca, modelo, categoria [carro/moto], ano modelo [target_year], placa, fotos).
    2. Busca na FIPE via Funil: Categoria -> Marca ID -> Filtro Obrigatório de Ano -> Fuzzy Match.
    3. Se o score for < 80%, retorna fipe_needs_manual_selection=True com lista de top 5 sugestões.
    """
    logger.info(f"Analisando lote com Funil FIPE: {request.url}")
    try:
        # 1. Scraping com identificação de categoria e target_year
        vehicle = await scrape_freitas_lot(request.url)
        
        # Log crítico solicitado para depuração
        logger.info(f"[DEBUG SCRAPER] -> Categoria: {vehicle.categoria_veiculo} | Marca: {vehicle.marca_extraida} | Modelo: {vehicle.modelo_extraido} | Ano Alvo: {vehicle.target_year}")

        # 2. Busca FIPE em Funil Estrito
        fipe_match, needs_manual, sugestoes = await find_fipe_matches_funnel(
            categoria=vehicle.categoria_veiculo,
            marca_raw=vehicle.marca_extraida,
            modelo_raw=vehicle.modelo_extraido,
            target_year=vehicle.target_year
        )

        return AnalyzeResponse(
            success=True,
            message="Análise concluída com sucesso",
            veiculo=vehicle,
            fipe_selecionada=fipe_match,
            fipe_needs_manual_selection=needs_manual,
            sugestoes_fipe=sugestoes
        )
    except ValueError as e:
        logger.warning(f"Erro de validação na análise: {e}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Erro ao processar análise do lote: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Erro ao processar o lote: {str(e)}")

@app.get("/api/fipe/search", response_model=List[FipeItem])
async def search_fipe_manual(
    categoria: str = Query("carros", description="carros ou motos"),
    marca: str = Query(..., description="Nome da marca (ex: Toyota, Yamaha, Honda)"),
    modelo: str = Query(..., description="Nome ou termo do modelo"),
    ano: Optional[int] = Query(None, description="Ano modelo estrito (ex: 2017)")
):
    """Permite busca manual de modelos FIPE com funil para ajustes finos no frontend."""
    best, needs_manual, suggestions = await find_fipe_matches_funnel(
        categoria=categoria,
        marca_raw=marca,
        modelo_raw=modelo,
        target_year=ano
    )
    results = []
    if best:
        results.append(best)
    results.extend(suggestions)
    return results

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

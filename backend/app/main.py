import logging
import os
import sys
from pathlib import Path
from typing import List, Optional

# Garante resolução de imports (ex: 'from app.models import ...') no Vercel Serverless
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import uvicorn  # noqa: E402
from fastapi import FastAPI, HTTPException, Query  # noqa: E402
from fastapi.middleware.cors import CORSMiddleware  # noqa: E402

from app.fipe import find_fipe_matches_funnel  # noqa: E402
from app.models import (  # noqa: E402
    AnalyzeRequest,
    AnalyzeResponse,
    FipeItem,
    VehicleScrapeResult,
)
from app.scraper import process_auction_url  # noqa: E402

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

app = FastAPI(
    title="LanceCerto API",
    description="API Multi-Leiloeiro (Freitas Leiloeiro & Milan Leilões) com Busca FIPE em Funil",
    version="2.1.0",
)

# Configuração de CORS via variável de ambiente (compatível com frontend local e Vercel)
_raw_origins = os.getenv("ALLOWED_ORIGINS", "*").strip()
_allowed_origins = (
    ["*"]
    if _raw_origins == "*"
    else [origin.strip() for origin in _raw_origins.split(",") if origin.strip()]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_credentials=_allowed_origins != ["*"],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

@app.get("/")
@app.get("/api")
async def root():
    return {
        "status": "online",
        "app": "LanceCerto API Multi-Leiloeiro (Vercel Serverless)",
        "leiloeiros_suportados": ["Freitas Leiloeiro", "Milan Leilões"],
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
    Endpoint de scraping com Roteamento Multi-Leiloeiro.
    """
    logger.info(f"Iniciando scraping para URL: {request.url}")
    try:
        data = await process_auction_url(request.url)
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
    Endpoint principal consolidado com Roteador Multi-Leiloeiro + Busca FIPE em Funil:
    1. Roteamento e Scraping do lote (Freitas ou Milan).
    2. Busca na FIPE via Funil: Categoria -> Marca ID -> Filtro Obrigatório de Ano -> Fuzzy Match.
    """
    logger.info(f"Analisando lote com Funil FIPE: {request.url}")
    try:
        vehicle = await process_auction_url(request.url)
        logger.info(f"[DEBUG SCRAPER] -> Categoria: {vehicle.categoria_veiculo} | Marca: {vehicle.marca_extraida} | Modelo: {vehicle.modelo_extraido} | Ano Alvo: {vehicle.target_year}")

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
    """Permite busca manual de modelos FIPE para ajustes finos no frontend."""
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
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)

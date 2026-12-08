#!/usr/bin/env bash
set -euo pipefail

# Script para iniciar o LanceCerto (Backend FastAPI + Frontend React Vite)
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "=========================================================="
echo "          INICIANDO LANCECERTO (LEILÃO & FIPE)            "
echo "=========================================================="

# 1. Resolve Python / Uvicorn (suporta .venv, venv ou ambiente global)
cd "$ROOT_DIR/backend"
if [ -x "./.venv/bin/uvicorn" ]; then
  UVICORN_CMD="./.venv/bin/uvicorn"
elif [ -x "./venv/bin/uvicorn" ]; then
  UVICORN_CMD="./venv/bin/uvicorn"
elif [ -x "$ROOT_DIR/.venv/bin/uvicorn" ]; then
  UVICORN_CMD="$ROOT_DIR/.venv/bin/uvicorn"
else
  UVICORN_CMD="python3 -m uvicorn"
fi

echo "[1/2] Iniciando Backend FastAPI na porta 8000 ($UVICORN_CMD)..."
$UVICORN_CMD app.main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!

# 2. Inicia Frontend Vite
echo "[2/2] Iniciando Frontend React (Vite) na porta 5173..."
cd "$ROOT_DIR/frontend"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "=========================================================="
echo "  LanceCerto está rodando!"
echo "  Frontend:    http://localhost:5173"
echo "  Backend API: http://localhost:8000 (Docs: http://localhost:8000/docs)"
echo "=========================================================="
echo "Pressione Ctrl+C para encerrar ambos os servidores."

trap 'kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || true; exit 0' SIGINT SIGTERM
wait

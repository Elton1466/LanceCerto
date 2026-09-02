#!/usr/bin/env bash
# Script para iniciar o LanceCerto (Backend FastAPI + Frontend React Vite)

echo "=========================================================="
echo "          INICIANDO LANCECERTO (LEILÃO & FIPE)            "
echo "=========================================================="

# 1. Inicia Backend FastAPI
echo "[1/2] Iniciando Backend FastAPI na porta 8000..."
cd "$(dirname "$0")/backend"
./venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

# 2. Inicia Frontend Vite
echo "[2/2] Iniciando Frontend React (Vite) na porta 5173..."
cd "../frontend"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "=========================================================="
echo "  🚀 LanceCerto está rodando!"
echo "  🌐 Frontend: http://localhost:5173"
echo "  🔌 Backend API: http://localhost:8000 (Docs: http://localhost:8000/docs)"
echo "=========================================================="
echo "Pressione Ctrl+C para encerrar ambos os servidores."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" SIGINT SIGTERM
wait

# LanceCerto — Vehicle Auction Tactical Calculator & FIPE Valuation Engine

[🇺🇸 English](#-english) · [🇧🇷 Português](#-português)

[![Live Demo](https://img.shields.io/badge/Live_Demo-arrematecerto.vercel.app-0A84FF?style=flat-square&logo=vercel&logoColor=white)](https://arrematecerto.vercel.app)
[![CI](https://img.shields.io/github/actions/workflow/status/Elton1466/lance-certo-auction-calculator/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/Elton1466/lance-certo-auction-calculator/actions/workflows/ci.yml)
[![Python 3.12](https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React 18](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](./LICENSE)

---

## 🇺🇸 English

### Overview

**LanceCerto** is a full-stack decision-support application built for vehicle auction buyers and resellers in Brazil. Given a lot URL from **Freitas Leiloeiro** or **Milan Leilões**, it automatically scrapes the vehicle metadata, photo gallery, current bid, and risk tags, runs a **Multi-Stage FIPE Valuation Funnel** (category detection → brand alias resolution → strict model-year matching → fuzzy scoring with automatic car-to-motorcycle fallback), and provides a **real-time Tactical Bid Calculator** to compute the safe **Maximum Bid Ceiling** (*Lance Máximo*).

**Live Production App:** [https://arrematecerto.vercel.app](https://arrematecerto.vercel.app)

### Architecture

```mermaid
flowchart LR
    U["User (Mobile / Desktop SPA)"] --> FE["React 18 + Vite + Tailwind\n(Apple HIG / OLED Dark Mode)"]
    FE -->|"POST /api/analyze\nGET /api/fipe/search"| API["FastAPI Backend\n(Vercel Serverless / Uvicorn)"]
    API --> DISP["Multi-Auctioneer Dispatcher"]
    DISP --> FREITAS["Freitas Scraper\n(httpx + BeautifulSoup)"]
    DISP --> MILAN["Milan Scraper\n(curl_cffi + BeautifulSoup)"]
    API --> FIPE["FIPE Valuation Funnel\n(Brasil API + Parallelum + Fuzzy Match)"]
    FE --> CALC["Reactive Tactical Calculator\n(Max Bid + Viability Thermometer)"]
```

### Key Features

- **Multi-Auctioneer Scraping Dispatcher:** Extracts vehicle title, brand/model, fabrication & model year (`24/25 → 2024/2025`), plate, fuel, color, auctioneer notes, condition risk tags (`Sinistrado`, `Média Monta`, `Sem Chave`, `IPVA Pago`), high-resolution photo gallery, and live bid (`hdMaiorLance` / `dvMaiorLance`) across **Freitas Leiloeiro** and **Milan Leilões**.
- **Intelligent FIPE Valuation Funnel:**
  1. Automatic vehicle category detection (`carros`, `motos`, `caminhoes`) including hybrid brands (`Honda`, `BMW`, `Suzuki`).
  2. Brand alias normalization (`VW → VW - VolksWagen`, `GM → GM - Chevrolet`, etc.) and model tokenization (`G310 GS`, `XEI20FLEX`, `T CROSS CL TSI`).
  3. Strict model-year matching with fuel-suffix sanitization (`2024-1 → 2024`) and FIPE `32000 → Zero KM` handling.
  4. Automatic fallback across categories (`carros ↔ motos`) and manual version selection drawer (`vaul`) when match confidence is below 80%.
- **Real-Time Tactical Bid Calculator:**
  - Computes projected resale price, fixed operational costs (yard fee, towing, repairs, documentation), fixed 5% auctioneer commission, and net profit target (either fixed `R$` or `% of FIPE`).
  - Dynamic **Bid Viability Thermometer** comparing the auctioneer's current bid against your calculated ceiling (`Safe`, `Caution`, `Unviable`).
- **Mobile-First Apple HIG Interface:** OLED dark mode (`light` / `dark` / `system`), tabular numeric alignment (`tabular-nums`), sticky bottom ceiling bar, and iOS safe-area support.

### Tactical Max Bid Formula

$$\text{Expected Sale Price} = \text{FIPE Value} \times \left(\frac{\text{Projected Sale \%}}{100}\right)$$

$$\text{Total Fixed Costs} = \text{Yard Fee} + \text{Towing} + \text{Repairs} + \text{Documentation}$$

$$\text{Maximum Bid Ceiling} = \frac{\text{Expected Sale Price} - \text{Total Fixed Costs} - \text{Target Net Profit}}{1 + 0.05}$$

### API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Backend health check |
| `POST` | `/api/scrape` | Scrapes lot metadata, photos, bid, and risk tags from a supported auction URL |
| `POST` | `/api/analyze` | Full pipeline: multi-auctioneer scrape + FIPE funnel valuation + alternative suggestions |
| `GET` | `/api/fipe/search` | Manual FIPE lookup (`categoria`, `marca`, `modelo`, `ano`) |

### Getting Started

#### Option 1 — Docker Compose (Recommended)

```bash
docker compose up --build
```

- **Frontend:** [http://localhost:5173](http://localhost:5173)
- **Backend API & Swagger Docs:** [http://localhost:8000/docs](http://localhost:8000/docs)

#### Option 2 — Local Development

```bash
# 1. Backend
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# 2. Frontend (in a second terminal)
cd frontend
npm ci
npm run dev
```

Or launch both services together using `./start.sh`.

### Running Tests & Quality Checks

```bash
# Backend lint & deterministic offline test suite
cd backend
ruff check app tests
pytest -v

# Frontend unit tests & production build
cd frontend
npm test
npm run build
```

### Project Structure

```text
LanceCerto/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI routes & CORS configuration
│   │   ├── scraper.py       # Multi-auctioneer dispatcher & HTML parsers (Freitas & Milan)
│   │   ├── fipe.py          # FIPE funnel integration (Brasil API + Parallelum + Fuzzy Match)
│   │   ├── models.py        # Pydantic v2 schemas
│   │   └── utils.py         # Normalization, category detection, year & risk tag extractors
│   ├── tests/               # Offline Pytest unit & FastAPI integration suite
│   ├── Dockerfile
│   ├── pyproject.toml
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/      # Apple HIG UI (VehicleCard, TacticalCalculator, FipeBottomSheet, etc.)
│   │   ├── services/api.js  # REST client (dev localhost / Vercel /api)
│   │   ├── utils/           # Financial calculator & BRL/FIPE formatters
│   │   └── App.jsx
│   ├── tests/               # Native Node test suite for calculator & formatters
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── .github/workflows/ci.yml # GitHub Actions CI (Ruff, Pytest, Node tests, Vite & Docker builds)
├── docker-compose.yml
├── vercel.json              # Monorepo serverless + static Vercel deployment config
├── .env.example
└── LICENSE
```

### AI Assistance Note

Built and maintained by **Elton Lima Araujo**. AI-assisted tooling was used during UI design iterations, test scaffolding, and refactoring under human review and verification.

---

## 🇧🇷 Português

### Visão Geral

O **LanceCerto** é uma aplicação Full-Stack de apoio à decisão para compradores e revendedores de veículos de leilão no Brasil. A partir do link de um lote do **Freitas Leiloeiro** ou **Milan Leilões**, o sistema extrai automaticamente os dados do veículo, galeria de fotos, lance atual e tags de risco, executa um **Funil Inteligente de Consulta FIPE** (detecção de categoria → resolução de marca → filtro estrito de ano modelo → correspondência *fuzzy* com fallback automático carro/moto) e disponibiliza uma **Calculadora Tática em tempo real** para apurar o **Lance Máximo (Teto Seguro)**.

**Aplicação em Produção:** [https://arrematecerto.vercel.app](https://arrematecerto.vercel.app)

### Principais Funcionalidades

- **Roteador Multi-Leiloeiro (Dispatcher Pattern):** Extrai título, marca/modelo, ano fabricação/modelo (`24/25 → 2024/2025`), placa, combustível, cor, observações do edital, tags de risco (`Sinistrado`, `Média Monta`, `Sem Chave`, `IPVA Pago`), fotos em alta resolução e lance atual no **Freitas Leiloeiro** e **Milan Leilões**.
- **Funil Inteligente de Tabela FIPE:**
  - Detecção automática de categoria (`carros`, `motos`, `caminhoes`), inclusive para marcas híbridas (`Honda`, `BMW`, `Suzuki`).
  - Normalização de marcas e siglas de modelos (`G310 GS`, `XEI20FLEX`, `T CROSS CL TSI`).
  - Correspondência exata de ano modelo com sanitização de sufixo (`2024-1 → 2024`) e formatação de código `32000 → Zero KM`.
  - Fallback automático entre categorias e seletor *bottom sheet* (`vaul`) quando o score de confiança for inferior a 80%.
- **Calculadora Tática e Termômetro de Viabilidade:**
  - Recalcula instantaneamente o teto de lance considerando comissão fixa de 5% do leiloeiro, custos fixos (pátio, guincho, mecânica e documentação) e margem de lucro em `R$` fixo ou `% da FIPE`.
  - Compara o lance atual do leiloeiro com o teto calculado em tempo real (`Margem Segura`, `Atenção` ou `Inviável`).

### Fórmula do Lance Máximo

$$\text{Preço de Venda Esperado} = \text{Valor FIPE} \times \left(\frac{\text{Venda Projetada \%}}{100}\right)$$

$$\text{Custos Fixos Totais} = \text{Taxa Adm/Pátio} + \text{Guincho} + \text{Mecânica/Funilaria} + \text{Documentação/Débitos}$$

$$\text{Lance Máximo (Teto)} = \frac{\text{Preço de Venda Esperado} - \text{Custos Fixos Totais} - \text{Lucro Líquido Desejado}}{1 + 0{,}05}$$

### Como Executar

#### Com Docker Compose (Recomendado)

```bash
docker compose up --build
```

Acesse o frontend em [http://localhost:5173](http://localhost:5173) e a documentação Swagger da API em [http://localhost:8000/docs](http://localhost:8000/docs).

#### Execução Local

```bash
# Backend
cd backend && python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# Frontend (outro terminal)
cd frontend && npm ci && npm run dev
```

Ou inicie ambos simultaneamente com `./start.sh`.

### Nota sobre Uso de IA

Desenvolvido e mantido por **Elton Lima Araujo**. Ferramentas assistidas por IA foram utilizadas como apoio em iterações de interface, estruturação de testes e refatoração, com revisão e validação humana.

---

## Author / Autor

**Elton Lima Araujo** — [Portfolio](https://portfolio-elton-araujo.vercel.app/) · [GitHub](https://github.com/Elton1466) · [LinkedIn](https://www.linkedin.com/in/elton-lima-araujo/)

# 🎯 LanceCerto - Calculadora Tática para Leilão de Veículos

O **LanceCerto** é uma aplicação Full-Stack desenvolvida para investidores e arrematantes de leilão de veículos. A ferramenta extrai automaticamente os dados do veículo a partir de um link de lote do **Freitas Leiloeiro**, consulta a **Tabela FIPE oficial** (via Brasil API / FIPE com Fuzzy Matching inteligente) e fornece uma **Calculadora Tática em tempo real** para determinar o **Lance Máximo (Teto Seguro)** com base em custos e margem de lucro.

---

## 🚀 Como Executar

### 1. Iniciar com o Script Único (Recomendado)
```bash
./start.sh
```

Acesse:
- **Frontend (Interface Web)**: [http://localhost:5173](http://localhost:5173)
- **Backend API (Swagger Docs)**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 🛠️ Stack Tecnológica

- **Backend**: Python 3.12, FastAPI, Uvicorn, HTTPX (assíncrono), BeautifulSoup4, TheFuzz, Python-Levenshtein, Pydantic v2.
- **Frontend**: React 18, Vite, TailwindCSS (Dark/Emerald Theme, Glassmorphism), Lucide React.
- **Integrações Externas**:
  - Scraping direto de lotes e galeria de fotos em alta resolução do **Freitas Leiloeiro**.
  - **Tabela FIPE Oficial** (Brasil API / Parallelum FIPE) com algoritmo de correspondência textual e bonificação de ano/modelo.

---

## 🧮 Fórmula Tática do Lance Máximo

$$\text{Preço de Venda Esperado} = \text{Valor FIPE} \times \left(\frac{\text{Venda Projetada \%}}{100}\right)$$

$$\text{Custos Fixos Totais} = \text{Taxa Adm/Pátio} + \text{Guincho} + \text{Mecânica/Funilaria} + \text{Documentação/Débitos}$$

$$\text{Lance Máximo (Teto)} = \frac{\text{Preço de Venda Esperado} - \text{Custos Fixos Totais} - \text{Lucro Líquido Desejado}}{1 + \left(\frac{\text{Taxa do Leiloeiro \%}}{100}\right)}$$

---

## 📁 Estrutura do Projeto

```
LanceCerto/
├── backend/
│   ├── app/
│   │   ├── main.py            # API FastAPI com endpoints /api/analyze, /api/scrape, /api/fipe/search
│   │   ├── scraper.py         # Scraper HTML & AJAX de fotos do Freitas Leiloeiro
│   │   ├── fipe.py            # Integração FIPE com Fuzzy Matching e cache em memória
│   │   ├── models.py          # Schemas Pydantic para requisições e respostas
│   │   └── utils.py           # Normalização de marcas, anos (24/25 -> 2024/2025), tags e moedas
│   ├── requirements.txt       # Dependências do backend
│   ├── test_scraper.py        # Teste automatizado do scraper
│   └── test_fipe.py           # Teste automatizado da integração FIPE & Analyze
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx             # Cabeçalho com status do backend
│   │   │   ├── HeroInput.jsx          # Input principal com detecção de URL e lotes de teste
│   │   │   ├── VehicleCard.jsx        # Foto, galeria, tags de risco e dados do lote
│   │   │   ├── MetricsDisplay.jsx     # Destaque do Lance Máximo e breakdown financeiro
│   │   │   ├── TacticalCalculator.jsx # Sliders e inputs de custos táticos
│   │   │   ├── FipeSelectorModal.jsx  # Modal de troca de versão FIPE
│   │   │   └── LoadingSkeleton.jsx    # Animação de shimmer loading
│   │   ├── services/
│   │   │   └── api.js                 # Cliente HTTP
│   │   ├── App.jsx                    # Gerenciador de estado e cálculos reativos (useMemo)
│   │   ├── main.jsx
│   │   └── index.css                  # Estilos Tailwind e Glassmorphism
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── start.sh                   # Script para iniciar backend e frontend simultaneamente
└── README.md
```

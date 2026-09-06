import React, { useState, useEffect, useMemo } from 'react';
import Navbar from './components/Navbar';
import HeroInput from './components/HeroInput';
import VehicleCard from './components/VehicleCard';
import TacticalCalculator from './components/TacticalCalculator';
import MetricsDisplay from './components/MetricsDisplay';
import FipeBottomSheet from './components/FipeBottomSheet';
import StickyBottomBar from './components/StickyBottomBar';
import LoadingSkeleton from './components/LoadingSkeleton';
import { analyzeLotUrl, checkBackendHealth } from './services/api';

const DEFAULT_TACTICAL_PARAMS = {
  vendaProjetadaPerc: 85,
  taxaAdministrativa: 1800,
  guincho: 500,
  mecanica: 3000,
  documentacao: 1200,
  lucroTipo: 'absoluto', // 'absoluto' (R$ Fixo) ou 'percentual' (% FIPE)
  lucroDesejado: 8000,
  lucroPercFipe: 10,
};

export default function App() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isBackendOnline, setIsBackendOnline] = useState(false);
  
  // Data State from Scraper & FIPE
  const [analysisData, setAnalysisData] = useState(null);
  const [selectedFipe, setSelectedFipe] = useState(null);
  const [isFipeModalOpen, setIsFipeModalOpen] = useState(false);

  // Tactical Calculator Inputs
  const [tacticalParams, setTacticalParams] = useState(DEFAULT_TACTICAL_PARAMS);

  // Check Backend Health on mount & recurring
  useEffect(() => {
    const ping = async () => {
      const online = await checkBackendHealth();
      setIsBackendOnline(online);
    };
    ping();
    const interval = setInterval(ping, 10000);
    return () => clearInterval(interval);
  }, []);

  // Handle Analysis Submit
  const handleAnalyze = async (targetUrl) => {
    setError(null);
    setLoading(true);
    try {
      const data = await analyzeLotUrl(targetUrl);
      setAnalysisData(data);
      if (data.fipe_selecionada) {
        setSelectedFipe(data.fipe_selecionada);
      } else if (data.sugestoes_fipe && data.sugestoes_fipe.length > 0) {
        setSelectedFipe(data.sugestoes_fipe[0]);
      } else {
        setSelectedFipe(null);
      }

      // Smooth scroll to results
      setTimeout(() => {
        const resultsEl = document.getElementById('results-section');
        if (resultsEl) {
          resultsEl.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } catch (err) {
      setError(err.message || 'Falha ao conectar ao servidor para raspagem.');
      setAnalysisData(null);
    } finally {
      setLoading(false);
    }
  };

  // Reset tactical params
  const handleResetDefaults = () => {
    setTacticalParams(DEFAULT_TACTICAL_PARAMS);
  };

  // Reactive Calculations via useMemo
  const metrics = useMemo(() => {
    const fipeValue = selectedFipe?.valor || 0;
    const {
      vendaProjetadaPerc,
      taxaAdministrativa,
      guincho,
      mecanica,
      documentacao,
      lucroTipo,
      lucroDesejado,
      lucroPercFipe
    } = tacticalParams;

    // 1. Preço de Venda Esperado = FIPE * (% de Venda)
    const precoVendaEsperado = fipeValue * (vendaProjetadaPerc / 100);

    // 2. Custos Fixos Totais = Taxa Adm + Guincho + Mecânica + Doc
    const custosFixosTotais = (
      (Number(taxaAdministrativa) || 0) +
      (Number(guincho) || 0) +
      (Number(mecanica) || 0) +
      (Number(documentacao) || 0)
    );

    // 3. Lucro Absoluto Dinâmico (R$ Fixo vs % FIPE)
    const lucroAbsoluto = lucroTipo === 'percentual'
      ? fipeValue * ((Number(lucroPercFipe) || 0) / 100)
      : (Number(lucroDesejado) || 0);

    // 4. Lance Máximo (Teto) com Comissão Fixa de 5% (Divisor = 1.05)
    // Formula: (Preço Venda - Custos Fixos - Lucro Absoluto) / 1.05
    const lanceMaximoCalc = (precoVendaEsperado - custosFixosTotais - lucroAbsoluto) / 1.05;
    const lanceMaximo = lanceMaximoCalc > 0 ? lanceMaximoCalc : 0;

    // 5. Comissão Fixa do Leiloeiro (5%)
    const comissaoLeiloeiro = lanceMaximo * 0.05;

    // 6. Custo Total de Aquisição
    const custoTotalAquisicao = lanceMaximo + comissaoLeiloeiro + custosFixosTotais;

    // 7. Lucro Real e Retorno
    const lucroReal = precoVendaEsperado - custoTotalAquisicao;
    const retornoPercentual = custoTotalAquisicao > 0 ? (lucroReal / custoTotalAquisicao) * 100 : 0;
    const isViable = lanceMaximoCalc > 0;

    return {
      fipeValue,
      vendaProjetadaPerc,
      taxaLeiloeiroPerc: 5, // Fixado em 5%
      precoVendaEsperado,
      custosFixosTotais,
      lanceMaximo,
      comissaoLeiloeiro,
      custoTotalAquisicao,
      lucroAbsoluto,
      lucroReal,
      retornoPercentual,
      isViable
    };
  }, [selectedFipe, tacticalParams]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased font-sans pb-28 sm:pb-24">
      
      {/* Top Mobile Navigation */}
      <Navbar isBackendOnline={isBackendOnline} />

      {/* Main Content Area */}
      <main className="flex-1">
        
        {/* Hero Section with URL Input */}
        <HeroInput 
          url={url}
          setUrl={setUrl}
          onAnalyze={handleAnalyze}
          loading={loading}
          error={error}
        />

        {/* Loading Skeleton */}
        {loading && (
          <div className="max-w-4xl mx-auto p-4">
            <LoadingSkeleton />
          </div>
        )}

        {/* Results and Tactical Calculator Section */}
        {!loading && analysisData && (
          <section id="results-section" className="max-w-5xl mx-auto px-3 sm:px-6 py-6 space-y-6 animate-fadeIn">
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Column: Vehicle Card & Photos */}
              <div className="lg:col-span-5 space-y-4">
                <VehicleCard 
                  veiculo={analysisData.veiculo} 
                />
              </div>

              {/* Right Column: FIPE & Tactical Inputs */}
              <div className="lg:col-span-7 space-y-5">
                
                {/* Financial Metrics Breakdown */}
                <MetricsDisplay 
                  fipeItem={selectedFipe}
                  onOpenFipeModal={() => setIsFipeModalOpen(true)}
                  metrics={metrics}
                  lanceAtualLeiloeiro={analysisData.veiculo.lance_atual}
                  needsManualSelection={analysisData.fipe_needs_manual_selection}
                  sugestoesCount={analysisData?.sugestoes_fipe?.length}
                />

                {/* Tactical Cost Inputs */}
                <TacticalCalculator 
                  fipeValue={metrics.fipeValue}
                  tacticalParams={tacticalParams}
                  setTacticalParams={setTacticalParams}
                  onResetDefaults={handleResetDefaults}
                />

              </div>

            </div>

          </section>
        )}

      </main>

      {/* Sticky Bottom Action Bar for Real-Time Bid Highlight */}
      {!loading && analysisData && (
        <StickyBottomBar 
          metrics={metrics}
          lanceAtualLeiloeiro={analysisData?.veiculo?.lance_atual}
        />
      )}

      {/* Vaul Bottom Sheet Drawer for FIPE Version Switching */}
      <FipeBottomSheet 
        isOpen={isFipeModalOpen}
        onClose={() => setIsFipeModalOpen(false)}
        fipeSelecionada={selectedFipe}
        sugestoesFipe={analysisData?.sugestoes_fipe}
        onSelectFipe={(item) => setSelectedFipe(item)}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500 mt-8">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 LanceCerto - Calculadora Tática para Leilão (Freitas Leiloeiro).</p>
          <div className="flex items-center space-x-3 text-slate-600 font-medium">
            <span>FIPE Oficial</span>
            <span>•</span>
            <span>Blindagem Financeira Mobile</span>
          </div>
        </div>
      </footer>

    </div>
  );
}

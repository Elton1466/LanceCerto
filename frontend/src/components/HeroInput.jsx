import React, { useState } from 'react';
import { Search, Link as LinkIcon, Sparkles, Clipboard, AlertCircle, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';

const SAMPLE_LOTS = [
  {
    title: 'Yamaha MT-03 2025 (Moto)',
    url: 'https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=7977&loteNumero=5',
    badge: 'Moto / FIPE 2025'
  },
  {
    title: 'Toyota Corolla 2017 (Carro)',
    url: 'https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=7977&loteNumero=7',
    badge: 'Ano Estrito 2017'
  },
  {
    title: 'VW T-Cross 2025 (Lote 001)',
    url: 'https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=8022&loteNumero=1',
    badge: 'Sinistro / Airbag'
  },
  {
    title: 'Kia Sportage 2013 (Lote 003)',
    url: 'https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=8022&loteNumero=3',
    badge: 'Sinistrado'
  }
];

export default function HeroInput({ url, setUrl, onAnalyze, loading, error }) {
  const [copiedPill, setCopiedPill] = useState(null);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrl(text);
      }
    } catch {
      // ignore
    }
  };

  const handleSampleClick = (sampleUrl, title) => {
    setUrl(sampleUrl);
    setCopiedPill(title);
    setTimeout(() => setCopiedPill(null), 2000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (url.trim() && !loading) {
      onAnalyze(url.trim());
    }
  };

  return (
    <section className="relative pt-8 pb-12 overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 max-w-4xl h-80 bg-gradient-to-b from-emerald-500/15 via-teal-500/5 to-transparent blur-3xl pointer-events-none -z-10" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        
        {/* Badge */}
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-6 shadow-sm">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Calculadora Tática com Busca em Funil & Tabela FIPE (Carros e Motos)</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight sm:leading-tight mb-4">
          Descubra o <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-200 bg-clip-text text-transparent">Lance Máximo Seguro</span> para qualquer lote
        </h1>
        
        <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto mb-8 font-normal">
          Cole o link do lote do <strong className="text-slate-200 font-semibold">Freitas Leiloeiro</strong>. Extraímos os dados de Carros ou Motos, filtramos o Ano Modelo estrito na FIPE oficial e blindamos seu lucro.
        </p>

        {/* Grand Search Box Form */}
        <form onSubmit={handleSubmit} className="relative max-w-3xl mx-auto mb-6">
          <div className="relative flex items-center rounded-2xl glass-panel bg-slate-900/90 p-2 shadow-2xl transition-all duration-300 focus-within:ring-2 focus-within:ring-emerald-400/80 focus-within:border-emerald-400/50 focus-within:shadow-emerald-500/20">
            
            <div className="pl-3 pr-2 text-slate-400 hidden sm:block">
              <LinkIcon className="w-5 h-5 text-emerald-400" />
            </div>

            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Cole a URL do lote (ex: https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=...)"
              className="w-full bg-transparent border-0 text-white placeholder-slate-500 px-3 py-3 text-sm sm:text-base focus:outline-none focus:ring-0 font-medium"
              required
            />

            {/* Paste Button */}
            {typeof navigator !== 'undefined' && navigator.clipboard && (
              <button
                type="button"
                onClick={handlePaste}
                title="Colar da Área de Transferência"
                className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-xl transition-colors mr-1 hidden sm:flex items-center"
              >
                <Clipboard className="w-4 h-4" />
              </button>
            )}

            {/* Submit Action Button */}
            <button
              type="submit"
              disabled={loading || !url.trim()}
              className={`px-5 sm:px-7 py-3 rounded-xl font-bold text-sm sm:text-base flex items-center space-x-2 transition-all duration-200 shadow-lg ${
                loading || !url.trim()
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 glow-emerald active:scale-98'
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                  <span>Analisando...</span>
                </>
              ) : (
                <>
                  <span>Analisar</span>
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Error Notification Alert */}
        {error && (
          <div className="max-w-3xl mx-auto mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-start space-x-3 text-left">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-rose-200">Não foi possível processar o lote</p>
              <p className="text-xs text-rose-300/90 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* Quick Test Samples */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <span className="text-xs text-slate-400 font-medium mr-1 flex items-center">
            <Sparkles className="w-3 h-3 text-emerald-400 mr-1" />
            Lotes reais para validação rápida:
          </span>
          {SAMPLE_LOTS.map((sample) => (
            <button
              key={sample.title}
              type="button"
              onClick={() => handleSampleClick(sample.url, sample.title)}
              className="text-xs px-3 py-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/40 text-slate-300 hover:text-emerald-300 transition-all flex items-center space-x-1.5"
            >
              <span>{sample.title}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700">
                {sample.badge}
              </span>
              {copiedPill === sample.title && (
                <CheckCircle2 className="w-3 h-3 text-emerald-400 ml-1" />
              )}
            </button>
          ))}
        </div>

      </div>
    </section>
  );
}

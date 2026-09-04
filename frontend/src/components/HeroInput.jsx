import React, { useState } from 'react';
import { Search, Link as LinkIcon, Clipboard, AlertCircle, ArrowRight, Loader2, CheckCircle2, Sparkles } from 'lucide-react';

const SAMPLE_LOTS = [
  {
    title: 'Yamaha MT-03 2025 (Moto)',
    url: 'https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=7977&loteNumero=5',
    badge: 'Moto FIPE'
  },
  {
    title: 'Toyota Corolla 2017 (Carro)',
    url: 'https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=7977&loteNumero=7',
    badge: 'Carro FIPE'
  },
  {
    title: 'VW T-Cross 2025',
    url: 'https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=8022&loteNumero=1',
    badge: 'Sinistro'
  },
  {
    title: 'Kia Sportage 2013',
    url: 'https://www.freitasleiloeiro.com.br/Leiloes/LoteDetalhes?leilaoId=8022&loteNumero=3',
    badge: 'Sinistrado'
  }
];

export default function HeroInput({ url, setUrl, onAnalyze, loading, error }) {
  const [copiedPill, setCopiedPill] = useState(null);

  const handlePaste = async () => {
    try {
      if (navigator.clipboard) {
        const text = await navigator.clipboard.readText();
        if (text) {
          setUrl(text);
        }
      }
    } catch {
      // fallback ignore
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
    <section className="bg-white border-b border-slate-200 py-6 px-4 shadow-sm">
      <div className="max-w-xl mx-auto space-y-4">
        
        {/* Title & Subtitle */}
        <div className="text-center space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
            Calculadora Tática de Leilão
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            Cole o link do lote do <span className="font-bold text-slate-900">Freitas Leiloeiro</span> para apurar o Lance Máximo Seguro.
          </p>
        </div>

        {/* 100% Width Mobile Input Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative flex items-center">
            <div className="absolute left-3.5 text-slate-400 pointer-events-none">
              <LinkIcon className="w-5 h-5 text-slate-400" />
            </div>

            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Cole o link do lote do Freitas Leiloeiro..."
              className="w-full h-12 pl-11 pr-12 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
              required
            />

            {/* Paste Button inside input */}
            <button
              type="button"
              onClick={handlePaste}
              title="Colar da área de transferência"
              className="absolute right-2 p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-200/80 rounded-lg transition-colors"
            >
              <Clipboard className="w-4 h-4" />
            </button>
          </div>

          {/* Full-width Large Analyze Button */}
          <button
            type="submit"
            disabled={loading || !url.trim()}
            className={`w-full h-12 rounded-xl font-black text-sm flex items-center justify-center space-x-2 transition-all shadow-md active:scale-[0.99] ${
              loading || !url.trim()
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Analisando Lote & FIPE...</span>
              </>
            ) : (
              <>
                <span>Analisar Lote Agora</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>

        {/* Error Alert */}
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start space-x-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Erro ao extrair lote</p>
              <p className="text-rose-700 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* Sample Lots Pills (Touch Friendly) */}
        <div className="pt-1">
          <div className="flex items-center text-[11px] text-slate-500 font-semibold mb-2">
            <Sparkles className="w-3 h-3 text-emerald-600 mr-1" />
            <span>Exemplos de testes rápidos:</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {SAMPLE_LOTS.map((sample) => (
              <button
                key={sample.title}
                type="button"
                onClick={() => handleSampleClick(sample.url, sample.title)}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-left text-xs font-semibold text-slate-800 flex flex-col justify-center transition-colors relative"
              >
                <span className="truncate">{sample.title}</span>
                <span className="text-[10px] text-emerald-700 font-bold">{sample.badge}</span>
                {copiedPill === sample.title && (
                  <span className="absolute right-2 top-2 text-[10px] text-emerald-600 font-bold flex items-center">
                    <CheckCircle2 className="w-3 h-3 mr-0.5" /> OK
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}

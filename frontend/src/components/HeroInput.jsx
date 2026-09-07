import React from 'react';
import { Link as LinkIcon, Clipboard, AlertCircle, ArrowRight, Loader2 } from 'lucide-react';

export default function HeroInput({ url, setUrl, onAnalyze, loading, error }) {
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (url.trim() && !loading) {
      onAnalyze(url.trim());
    }
  };

  return (
    <section className="bg-canvas dark:bg-[#000000] text-text-main dark:text-white border-b border-hairline dark:border-[#38383A] py-8 sm:py-12 px-4 transition-colors duration-300">
      <div className="max-w-2xl mx-auto space-y-6">
        
        {/* Title & Subtitle */}
        <div className="text-center space-y-2">
          <h1 className="text-2xl sm:text-4xl font-bold text-text-main dark:text-white tracking-tight leading-tight uppercase">
            Calculadora Tática de Leilão
          </h1>
          <p className="text-xs sm:text-sm text-muted dark:text-[#8E8E93] font-light max-w-lg mx-auto leading-relaxed">
            Insira o link do lote do <strong className="font-bold text-text-main dark:text-white">Freitas Leiloeiro</strong> ou <strong className="font-bold text-text-main dark:text-white">Milan Leilões</strong> para apurar o Lance Máximo Recomendado.
          </p>
        </div>

        {/* 100% Width Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative flex items-center">
            <div className="absolute left-3.5 text-muted dark:text-[#8E8E93] pointer-events-none">
              <LinkIcon className="w-5 h-5 text-muted dark:text-[#8E8E93]" strokeWidth={1.5} />
            </div>

            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Cole a URL do lote (Freitas ou Milan Leilões)..."
              className="w-full h-13 pl-11 pr-12 bg-surface dark:bg-[#1C1C1E] border border-slate-200 dark:border-[#38383A] rounded-2xl text-text-main dark:text-white placeholder-muted dark:placeholder-[#8E8E93] text-base font-light focus:outline-none focus:ring-2 focus:ring-[#0A84FF] transition-all"
              required
            />

            {/* Paste Button inside input */}
            <button
              type="button"
              onClick={handlePaste}
              title="Colar da área de transferência"
              className="absolute right-2 p-2 text-muted dark:text-[#8E8E93] hover:text-text-main dark:hover:text-white hover:bg-slate-200 dark:hover:bg-[#2C2C2E] rounded-xl active:scale-90 transition-all duration-200"
            >
              <Clipboard className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          {/* Full-width iOS System Blue Button */}
          <button
            type="submit"
            disabled={loading || !url.trim()}
            className={`w-full h-14 rounded-2xl text-[17px] font-semibold uppercase tracking-wide flex items-center justify-center space-x-2.5 active:scale-95 transition-all duration-200 shadow-md ${
              loading || !url.trim()
                ? 'bg-slate-300 dark:bg-[#2C2C2E] text-muted dark:text-[#8E8E93] cursor-not-allowed'
                : 'bg-primary dark:bg-[#0A84FF] hover:bg-[#007AFF] text-white active:bg-[#007AFF]'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" strokeWidth={2} />
                <span>Processando Extração & FIPE...</span>
              </>
            ) : (
              <>
                <span>Analisar Lote Agora</span>
                <ArrowRight className="w-5 h-5" strokeWidth={2} />
              </>
            )}
          </button>
        </form>

        {/* Error Alert */}
        {error && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-text-main dark:text-white text-xs flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <p className="font-bold uppercase tracking-wide text-red-500">Erro na Extração do Lote</p>
              <p className="text-muted dark:text-[#8E8E93] font-light mt-1 leading-relaxed">{error}</p>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}

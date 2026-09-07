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
    <section className="bg-[#1a2129] text-white border-b border-[#262e38] py-8 sm:py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        
        {/* Title & Subtitle */}
        <div className="text-center space-y-2">
          <h1 className="text-2xl sm:text-4xl font-bold text-white tracking-tight leading-tight uppercase">
            Calculadora Tática de Leilão
          </h1>
          <p className="text-xs sm:text-sm text-[#bbbbbb] font-light max-w-lg mx-auto leading-relaxed">
            Insira o link do lote do <strong className="font-bold text-white">Freitas Leiloeiro</strong> ou <strong className="font-bold text-white">Milan Leilões</strong> para apurar o Lance Máximo Recomendado.
          </p>
        </div>

        {/* 100% Width Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative flex items-center">
            <div className="absolute left-3.5 text-[#6b6b6b] pointer-events-none">
              <LinkIcon className="w-5 h-5 text-[#6b6b6b]" strokeWidth={1.5} />
            </div>

            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Cole a URL do lote (Freitas ou Milan Leilões)..."
              className="w-full h-12 pl-11 pr-12 bg-white border border-[#cccccc] rounded-xl text-[#262626] placeholder-[#9a9a9a] text-base font-light focus:outline-none focus:border-[#1c69d4] transition-all"
              required
            />

            {/* Paste Button inside input */}
            <button
              type="button"
              onClick={handlePaste}
              title="Colar da área de transferência"
              className="absolute right-2 p-2 text-[#6b6b6b] hover:text-[#262626] hover:bg-[#ebebeb] rounded-lg active:scale-95 transition-transform duration-200"
            >
              <Clipboard className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          {/* Full-width Corporate Primary Button */}
          <button
            type="submit"
            disabled={loading || !url.trim()}
            className={`w-full h-12 rounded-xl font-bold text-sm uppercase tracking-[0.5px] flex items-center justify-center space-x-2 active:scale-95 transition-all duration-200 ${
              loading || !url.trim()
                ? 'bg-[#d6d6d6] text-[#6b6b6b] cursor-not-allowed'
                : 'bg-[#1c69d4] hover:bg-[#0653b6] text-white active:bg-[#0653b6]'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" strokeWidth={1.5} />
                <span>Processando Extração & FIPE...</span>
              </>
            ) : (
              <>
                <span>Analisar Lote Agora</span>
                <ArrowRight className="w-5 h-5" strokeWidth={1.5} />
              </>
            )}
          </button>
        </form>

        {/* Error Alert */}
        {error && (
          <div className="p-4 rounded-xl bg-[#dc2626]/10 border border-[#dc2626]/40 text-white text-xs flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-[#dc2626] shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <p className="font-bold uppercase tracking-[0.5px] text-[#dc2626]">Erro na Extração do Lote</p>
              <p className="text-[#bbbbbb] font-light mt-1 leading-relaxed">{error}</p>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}

import React from 'react';
import { Target } from 'lucide-react';

export default function StickyBottomBar({ metrics, lanceAtualLeiloeiro }) {
  const { lanceMaximo, isViable, lucroAbsoluto } = metrics;

  const formatBRL = (val) => {
    return (val || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2
    });
  };

  const diffLanceAtual = lanceAtualLeiloeiro && lanceMaximo > 0
    ? lanceMaximo - lanceAtualLeiloeiro
    : null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#222832] border-t border-slate-700 shadow-2xl px-4 py-3.5 sm:py-3.5">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
        
        {/* Left Info: Label & Status */}
        <div className="flex items-center space-x-3">
          <div className={`p-2.5 rounded-xl shrink-0 ${isViable ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white'}`}>
            <Target className="w-5 h-5 font-bold" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs uppercase tracking-wider font-bold text-slate-300">
                Lance Máximo Recomendado
              </span>
              {isViable ? (
                <span className="text-[10px] px-2 py-0.5 rounded-pill bg-emerald-500/20 text-emerald-400 font-semibold hidden xs:inline border border-emerald-500/30">
                  Lucro {formatBRL(lucroAbsoluto)}
                </span>
              ) : (
                <span className="text-[10px] px-2 py-0.5 rounded-pill bg-rose-500/20 text-rose-300 font-semibold border border-rose-500/30">
                  Inviável
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 font-normal hidden sm:block">
              Teto limite calculado com comissão de 5% e custos fixos
            </p>
          </div>
        </div>

        {/* Right Info: Massive High Contrast White Amount */}
        <div className="text-right">
          {isViable ? (
            <div>
              <div className="text-2xl sm:text-3xl font-black text-white font-mono tracking-tight leading-none">
                {formatBRL(lanceMaximo)}
              </div>
              {diffLanceAtual !== null && (
                <div className={`text-[11px] sm:text-xs font-semibold mt-1 ${diffLanceAtual >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {diffLanceAtual >= 0 ? `Margem: +${formatBRL(diffLanceAtual)}` : `Excede por ${formatBRL(Math.abs(diffLanceAtual))}`}
                </div>
              )}
            </div>
          ) : (
            <div className="text-right">
              <span className="text-xl sm:text-2xl font-bold text-rose-400 block leading-tight font-mono">
                R$ 0,00
              </span>
              <span className="text-[10px] text-slate-400 font-normal block">
                Ajuste as premissas
              </span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

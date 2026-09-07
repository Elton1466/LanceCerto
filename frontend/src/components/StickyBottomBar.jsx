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
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#222832]/90 dark:bg-[#12161c]/90 backdrop-blur-md border-t border-slate-200/50 dark:border-white/10 px-4 pt-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] transition-colors duration-300">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
        
        {/* Left Info: Label & Status */}
        <div className="flex items-center space-x-3">
          <div className={`p-2.5 rounded-xl shrink-0 ${isViable ? 'bg-[#1c69d4] text-white' : 'bg-[#dc2626] text-white'}`}>
            <Target className="w-5 h-5 font-bold" strokeWidth={1.5} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs uppercase tracking-[1.5px] font-bold text-white">
                Lance Máximo Recomendado
              </span>
              {isViable ? (
                <span className="text-[10px] uppercase px-2 py-0.5 rounded-lg bg-[#1c69d4]/20 text-[#60a5fa] font-bold hidden xs:inline border border-[#1c69d4]/40 tracking-[0.5px] tabular-nums">
                  Lucro {formatBRL(lucroAbsoluto)}
                </span>
              ) : (
                <span className="text-[10px] uppercase px-2 py-0.5 rounded-lg bg-[#dc2626]/20 text-[#ef4444] font-bold border border-[#dc2626]/40 tracking-[0.5px]">
                  Inviável
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#a1a1aa] font-light hidden sm:block">
              Teto limite calculado com comissão de 5% e custos fixos
            </p>
          </div>
        </div>

        {/* Right Info: Massive High Contrast White Amount */}
        <div className="text-right">
          {isViable ? (
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white font-mono tabular-nums tracking-tight leading-none">
                {formatBRL(lanceMaximo)}
              </div>
              {diffLanceAtual !== null && (
                <div className={`text-[11px] sm:text-xs font-bold mt-1 uppercase tracking-[0.5px] tabular-nums ${diffLanceAtual >= 0 ? 'text-[#22c55e]' : 'text-[#ef4444]'}`}>
                  {diffLanceAtual >= 0 ? `Margem: +${formatBRL(diffLanceAtual)}` : `Excede por ${formatBRL(Math.abs(diffLanceAtual))}`}
                </div>
              )}
            </div>
          ) : (
            <div className="text-right">
              <span className="text-xl sm:text-2xl font-bold text-[#ef4444] block leading-tight font-mono tabular-nums tracking-tight">
                R$ 0,00
              </span>
              <span className="text-[10px] text-[#a1a1aa] font-light block">
                Ajuste as premissas
              </span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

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
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-surface/90 dark:bg-[#1C1C1E]/90 backdrop-blur-md border-t border-hairline dark:border-[#38383A] px-4 pt-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] transition-colors duration-300">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
        
        {/* Left Info: Label & Status */}
        <div className="flex items-center space-x-3">
          <div className={`p-2.5 rounded-full shrink-0 ${isViable ? 'bg-[#30D158] text-white' : 'bg-[#FF453A] text-white'} shadow-xs`}>
            <Target className="w-5 h-5 font-bold" strokeWidth={2} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs uppercase tracking-wide font-bold text-text-main dark:text-white">
                Lance Máximo Recomendado
              </span>
              {isViable ? (
                <span className="text-[10px] uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-[#30D158] font-bold hidden xs:inline border border-emerald-500/30 tracking-wide tabular-nums">
                  Lucro {formatBRL(lucroAbsoluto)}
                </span>
              ) : (
                <span className="text-[10px] uppercase px-2.5 py-0.5 rounded-full bg-red-500/20 text-[#FF453A] font-bold border border-red-500/30 tracking-wide">
                  Inviável
                </span>
              )}
            </div>
            <p className="text-[11px] text-muted dark:text-[#8E8E93] font-light hidden sm:block">
              Teto limite calculado com comissão de 5% e custos fixos
            </p>
          </div>
        </div>

        {/* Right Info: Massive High Contrast Amount */}
        <div className="text-right">
          {isViable ? (
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-text-main dark:text-white font-mono tabular-nums tracking-tight leading-none">
                {formatBRL(lanceMaximo)}
              </div>
              {diffLanceAtual !== null && (
                <div className={`text-[11px] sm:text-xs font-bold mt-1 uppercase tracking-wide tabular-nums ${diffLanceAtual >= 0 ? 'text-[#30D158]' : 'text-[#FF453A]'}`}>
                  {diffLanceAtual >= 0 ? `Margem: +${formatBRL(diffLanceAtual)}` : `Excede por ${formatBRL(Math.abs(diffLanceAtual))}`}
                </div>
              )}
            </div>
          ) : (
            <div className="text-right">
              <span className="text-xl sm:text-2xl font-bold text-[#FF453A] block leading-tight font-mono tabular-nums tracking-tight">
                R$ 0,00
              </span>
              <span className="text-[10px] text-muted dark:text-[#8E8E93] font-light block">
                Ajuste as premissas
              </span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

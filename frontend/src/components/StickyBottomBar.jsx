import React from 'react';
import { Target, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function StickyBottomBar({ metrics, lanceAtualLeiloeiro }) {
  const { lanceMaximo, isViable, lucroDesejado } = metrics;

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
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t-2 border-emerald-500 shadow-[0_-4px_20px_rgba(0,0,0,0.15)] px-4 py-3 sm:py-3">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
        
        {/* Left Info: Label & Status */}
        <div className="flex items-center space-x-2.5">
          <div className={`p-2.5 rounded-xl shrink-0 ${isViable ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}>
            <Target className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-slate-500">
                Lance Máximo Teto
              </span>
              {isViable ? (
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-bold hidden xs:inline">
                  Lucro R$ {(lucroDesejado || 0).toLocaleString('pt-BR')}
                </span>
              ) : (
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-rose-100 text-rose-800 font-bold">
                  Inviável
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-600 font-medium hidden sm:block">
              Teto seguro para o leilão
            </p>
          </div>
        </div>

        {/* Right Info: Massive Bold Amount */}
        <div className="text-right">
          {isViable ? (
            <div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-600 font-mono tracking-tight leading-none">
                {formatBRL(lanceMaximo)}
              </div>
              {diffLanceAtual !== null && (
                <div className={`text-[10px] sm:text-xs font-bold mt-0.5 ${diffLanceAtual >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                  {diffLanceAtual >= 0 ? `Margem: +${formatBRL(diffLanceAtual)}` : `Ultrapassa por ${formatBRL(Math.abs(diffLanceAtual))}`}
                </div>
              )}
            </div>
          ) : (
            <div className="text-right">
              <span className="text-base sm:text-xl font-bold text-rose-600 block leading-tight font-mono">
                R$ 0,00
              </span>
              <span className="text-[10px] text-rose-700 font-semibold block">
                Ajuste os custos
              </span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

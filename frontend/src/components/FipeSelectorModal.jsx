import React, { useState } from 'react';
import { X, Check, Search, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';
import { formatFipeYear } from '../utils/formatters';

export default function FipeSelectorModal({ 
  isOpen, 
  onClose, 
  fipeSelecionada, 
  sugestoesFipe, 
  onSelectFipe,
  marcaVeiculo 
}) {
  if (!isOpen) return null;

  const allOptions = [
    ...(fipeSelecionada ? [{ ...fipeSelecionada, isCurrent: true }] : []),
    ...(sugestoesFipe || []).filter(s => s.codigo_fipe !== fipeSelecionada?.codigo_fipe)
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="glass-panel bg-white dark:bg-[#222832] border border-slate-200 dark:border-slate-700 w-full max-w-2xl rounded-2xl p-6 shadow-2xl space-y-6 max-h-[90vh] flex flex-col text-slate-900 dark:text-white">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Versões da Tabela FIPE</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Selecione o modelo exato para recalcular a FIPE</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Options List */}
        <div className="space-y-3 overflow-y-auto pr-1 flex-1">
          {allOptions.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <AlertCircle className="w-8 h-8 text-slate-500 mx-auto mb-2" strokeWidth={1.5} />
              <p className="text-sm">Nenhuma outra sugestão FIPE disponível para esta marca.</p>
            </div>
          ) : (
            allOptions.map((item, idx) => {
              const isSelected = item.codigo_fipe === fipeSelecionada?.codigo_fipe;
              return (
                <div
                  key={idx}
                  onClick={() => {
                    onSelectFipe(item);
                    onClose();
                  }}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-emerald-500/10 dark:bg-emerald-950/30 border-emerald-500/60 ring-1 ring-emerald-500/30 shadow-lg shadow-emerald-500/10'
                      : 'bg-white dark:bg-[#1a1f26] hover:bg-slate-50 dark:hover:bg-[#262e38] border-slate-200 dark:border-slate-700/80 hover:border-emerald-500/40'
                  }`}
                >
                  <div className="space-y-1 pr-4">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">{item.modelo}</span>
                      {item.score_match && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono font-semibold border border-emerald-500/20">
                          {item.score_match}% match
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-3 text-xs text-slate-500 dark:text-slate-400">
                      <span>Ano: <strong className="text-slate-700 dark:text-slate-300">{formatFipeYear(item.ano_modelo)}</strong></span>
                      {item.combustivel && <span>• {item.combustivel}</span>}
                      {item.codigo_fipe && <span>• Cód: <span className="font-mono text-slate-700 dark:text-slate-300">{item.codigo_fipe}</span></span>}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 block font-mono">
                      {item.valor_formatado}
                    </span>
                    {isSelected ? (
                      <span className="inline-flex items-center text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
                        <Check className="w-3.5 h-3.5 mr-1" strokeWidth={1.5} /> Selecionado
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400 hover:text-emerald-500 dark:hover:text-emerald-300 mt-1 block">
                        Usar esta versão
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-sm font-semibold transition-colors"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
}

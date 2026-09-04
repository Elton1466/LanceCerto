import React from 'react';
import { Drawer } from 'vaul';
import { Check, X, ShieldCheck, AlertCircle } from 'lucide-react';

export default function FipeBottomSheet({ 
  isOpen, 
  onClose, 
  fipeSelecionada, 
  sugestoesFipe, 
  onSelectFipe 
}) {
  const allOptions = [
    ...(fipeSelecionada ? [{ ...fipeSelecionada, isCurrent: true }] : []),
    ...(sugestoesFipe || []).filter(s => s.codigo_fipe !== fipeSelecionada?.codigo_fipe)
  ];

  return (
    <Drawer.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/60 z-50 backdrop-blur-xs" />
        <Drawer.Content className="bg-white flex flex-col rounded-t-[24px] h-[85vh] max-h-[600px] fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 outline-none shadow-2xl">
          
          {/* Drag Handle Bar */}
          <div className="p-3 bg-white rounded-t-[24px] flex flex-col items-center shrink-0">
            <div className="w-12 h-1.5 bg-slate-300 rounded-full mb-2" />
          </div>

          {/* Drawer Header */}
          <div className="px-5 pb-3 border-b border-slate-200 flex items-center justify-between shrink-0">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <Drawer.Title className="text-base font-black text-slate-900">
                  Selecione a Versão FIPE
                </Drawer.Title>
                <Drawer.Description className="text-xs text-slate-500">
                  Toque na versão exata do veículo para atualizar a referência
                </Drawer.Description>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Options Scrollable Content */}
          <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
            {allOptions.length === 0 ? (
              <div className="text-center py-10 text-slate-500">
                <AlertCircle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-medium">Nenhuma outra sugestão de FIPE disponível.</p>
              </div>
            ) : (
              allOptions.map((item, idx) => {
                const isSelected = item.codigo_fipe === fipeSelecionada?.codigo_fipe;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      onSelectFipe(item);
                      onClose();
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between min-h-[56px] active:scale-[0.99] ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/20'
                        : 'bg-white hover:bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="space-y-1 pr-3">
                      <div className="flex items-center space-x-2 flex-wrap">
                        <span className="font-bold text-xs sm:text-sm text-slate-900">
                          {item.modelo}
                        </span>
                        {item.score_match && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                            {item.score_match}% match
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-2 text-[11px] text-slate-500">
                        <span>Ano: <strong className="text-slate-700">{item.ano_modelo}</strong></span>
                        {item.combustivel && <span>• {item.combustivel}</span>}
                        {item.codigo_fipe && <span>• Cód: <span className="font-mono">{item.codigo_fipe}</span></span>}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-sm sm:text-base font-black text-emerald-700 block font-mono">
                        {item.valor_formatado}
                      </span>
                      {isSelected ? (
                        <span className="inline-flex items-center text-[11px] font-bold text-emerald-600 mt-0.5">
                          <Check className="w-3.5 h-3.5 mr-0.5" /> Atual
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-slate-500">
                          Selecionar
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Drawer Footer */}
          <div className="p-4 border-t border-slate-200 bg-slate-50 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="w-full h-11 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold transition-colors"
            >
              Concluído
            </button>
          </div>

        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

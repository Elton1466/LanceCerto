import React from 'react';
import { Drawer } from 'vaul';
import { Check, X, ShieldCheck, AlertCircle } from 'lucide-react';
import { formatFipeYear } from '../utils/formatters';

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
        <Drawer.Content className="bg-surface dark:bg-[#1C1C1E] text-text-main dark:text-white flex flex-col rounded-t-3xl h-[85vh] max-h-[600px] fixed bottom-0 left-0 right-0 z-50 border-t border-hairline dark:border-[#38383A] outline-none shadow-2xl">
          
          {/* Drag Handle Bar */}
          <div className="p-3 bg-surface dark:bg-[#1C1C1E] flex flex-col items-center shrink-0 rounded-t-3xl">
            <div className="w-10 h-1 bg-slate-300 dark:bg-[#38383A] rounded-full mb-1" />
          </div>

          {/* Drawer Header */}
          <div className="px-5 pb-3 border-b border-hairline dark:border-[#38383A] flex items-center justify-between shrink-0">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-full bg-primary/10 dark:bg-[#0A84FF]/20 text-primary dark:text-[#0A84FF]">
                <ShieldCheck className="w-5 h-5 text-primary dark:text-[#0A84FF]" strokeWidth={2} />
              </div>
              <div>
                <Drawer.Title className="text-base font-bold text-text-main dark:text-white uppercase tracking-tight">
                  Selecione a Versão FIPE
                </Drawer.Title>
                <Drawer.Description className="text-xs text-muted dark:text-[#8E8E93] font-light">
                  Toque na versão exata do veículo para atualizar a referência
                </Drawer.Description>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="p-2 rounded-full text-muted dark:text-[#8E8E93] hover:text-text-main dark:hover:text-white hover:bg-slate-200 dark:hover:bg-[#2C2C2E] transition-all active:scale-90"
            >
              <X className="w-5 h-5 text-text-main dark:text-white" strokeWidth={2} />
            </button>
          </div>

          {/* Options Scrollable Content */}
          <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
            {allOptions.length === 0 ? (
              <div className="text-center py-10 text-muted dark:text-[#8E8E93]">
                <AlertCircle className="w-8 h-8 text-muted dark:text-[#8E8E93] mx-auto mb-2" strokeWidth={1.5} />
                <p className="text-sm font-light">Nenhuma outra sugestão de FIPE disponível.</p>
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
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between min-h-[56px] ${
                      isSelected
                        ? 'bg-primary/10 dark:bg-[#0A84FF]/20 border-2 border-primary dark:border-[#0A84FF]'
                        : 'bg-surface dark:bg-[#2C2C2E] hover:bg-slate-100 dark:hover:bg-[#3A3A3C] border-hairline dark:border-[#38383A]'
                    }`}
                  >
                    <div className="space-y-1 pr-3">
                      <div className="flex items-center space-x-2 flex-wrap">
                        <span className="font-bold text-xs sm:text-sm text-text-main dark:text-white uppercase">
                          {item.modelo}
                        </span>
                        {item.score_match && (
                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary dark:text-[#0A84FF] border border-primary/30">
                            {item.score_match}% match
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-2 text-[11px] text-muted dark:text-[#8E8E93] font-light">
                        <span>Ano: <strong className="text-text-main dark:text-white font-bold tabular-nums">{formatFipeYear(item.ano_modelo)}</strong></span>
                        {item.combustivel && <span>• {item.combustivel}</span>}
                        {item.codigo_fipe && <span>• Cód: <span className="font-mono tabular-nums">{item.codigo_fipe}</span></span>}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-sm sm:text-base font-bold text-primary dark:text-[#0A84FF] block font-mono tabular-nums">
                        {item.valor_formatado}
                      </span>
                      {isSelected ? (
                        <span className="inline-flex items-center text-[11px] font-bold text-primary dark:text-[#0A84FF] uppercase tracking-wide mt-0.5">
                          <Check className="w-3.5 h-3.5 mr-0.5" strokeWidth={2} /> Atual
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-muted dark:text-[#8E8E93] uppercase tracking-wide">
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
          <div className="p-4 border-t border-hairline dark:border-[#38383A] bg-surface-soft dark:bg-[#1C1C1E] shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="w-full h-12 rounded-2xl bg-primary dark:bg-[#0A84FF] hover:bg-[#007AFF] text-white text-sm font-bold uppercase tracking-wide transition-all active:scale-95"
            >
              Concluído
            </button>
          </div>

        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

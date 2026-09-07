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
        <Drawer.Content className="bg-white dark:bg-[#222832] text-[#262626] dark:text-[#f4f4f5] flex flex-col rounded-none h-[85vh] max-h-[600px] fixed bottom-0 left-0 right-0 z-50 border-t border-[#e6e6e6] dark:border-[#262e38] outline-none shadow-2xl">
          
          {/* Drag Handle Bar */}
          <div className="p-3 bg-white dark:bg-[#222832] flex flex-col items-center shrink-0">
            <div className="w-12 h-1 bg-[#cccccc] dark:bg-[#404040] rounded-none mb-1" />
          </div>

          {/* Drawer Header */}
          <div className="px-5 pb-3 border-b border-[#e6e6e6] dark:border-[#262e38] flex items-center justify-between shrink-0">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-none bg-[#1c69d4] text-white">
                <ShieldCheck className="w-5 h-5 text-white" strokeWidth={1.5} />
              </div>
              <div>
                <Drawer.Title className="text-base font-bold text-[#262626] dark:text-white uppercase tracking-[0.5px]">
                  Selecione a Versão FIPE
                </Drawer.Title>
                <Drawer.Description className="text-xs text-[#6b6b6b] dark:text-[#a1a1aa] font-light">
                  Toque na versão exata do veículo para atualizar a referência
                </Drawer.Description>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="p-2 rounded-none text-[#6b6b6b] dark:text-[#a1a1aa] hover:text-[#262626] dark:hover:text-white hover:bg-[#fafafa] dark:hover:bg-[#1a1f26] transition-colors"
            >
              <X className="w-5 h-5 text-[#222832] dark:text-white" strokeWidth={1.5} />
            </button>
          </div>

          {/* Options Scrollable Content */}
          <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
            {allOptions.length === 0 ? (
              <div className="text-center py-10 text-[#6b6b6b] dark:text-[#a1a1aa]">
                <AlertCircle className="w-8 h-8 text-[#9a9a9a] dark:text-[#6b6b6b] mx-auto mb-2" strokeWidth={1.5} />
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
                    className={`w-full text-left p-3.5 rounded-none border transition-all flex items-center justify-between min-h-[56px] ${
                      isSelected
                        ? 'bg-[#1c69d4]/5 dark:bg-[#1c69d4]/20 border-2 border-[#1c69d4]'
                        : 'bg-white dark:bg-[#222832] hover:bg-[#fafafa] dark:hover:bg-[#1a1f26] border-[#e6e6e6] dark:border-[#262e38]'
                    }`}
                  >
                    <div className="space-y-1 pr-3">
                      <div className="flex items-center space-x-2 flex-wrap">
                        <span className="font-bold text-xs sm:text-sm text-[#262626] dark:text-white uppercase">
                          {item.modelo}
                        </span>
                        {item.score_match && (
                          <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-none bg-[#1c69d4]/10 text-[#1c69d4] dark:text-[#60a5fa] border border-[#1c69d4]/30">
                            {item.score_match}% match
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-2 text-[11px] text-[#6b6b6b] dark:text-[#a1a1aa] font-light">
                        <span>Ano: <strong className="text-[#262626] dark:text-white font-bold">{item.ano_modelo}</strong></span>
                        {item.combustivel && <span>• {item.combustivel}</span>}
                        {item.codigo_fipe && <span>• Cód: <span className="font-mono">{item.codigo_fipe}</span></span>}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-sm sm:text-base font-bold text-[#1c69d4] dark:text-[#60a5fa] block font-mono">
                        {item.valor_formatado}
                      </span>
                      {isSelected ? (
                        <span className="inline-flex items-center text-[11px] font-bold text-[#1c69d4] dark:text-[#60a5fa] uppercase tracking-[0.5px] mt-0.5">
                          <Check className="w-3.5 h-3.5 mr-0.5" strokeWidth={1.5} /> Atual
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-[#6b6b6b] dark:text-[#a1a1aa] uppercase tracking-[0.5px]">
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
          <div className="p-4 border-t border-[#e6e6e6] dark:border-[#262e38] bg-[#fafafa] dark:bg-[#1a2129] shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="w-full h-12 rounded-none bg-[#1c69d4] hover:bg-[#0653b6] text-white text-sm font-bold uppercase tracking-[0.5px] transition-colors"
            >
              Concluído
            </button>
          </div>

        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

import React from 'react';
import { 
  TrendingUp, Layers, ShieldCheck, AlertTriangle
} from 'lucide-react';

export default function MetricsDisplay({
  fipeItem,
  onOpenFipeModal,
  metrics,
  needsManualSelection,
  sugestoesCount
}) {
  const {
    fipeValue,
    precoVendaEsperado,
    custosFixosTotais,
    custoTotalAquisicao,
  } = metrics;

  const formatBRL = (val) => {
    return (val || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2
    });
  };

  return (
    <div className="space-y-4">
      
      {/* Manual Selection Warning Banner */}
      {needsManualSelection && (
        <div className="p-4 rounded-xl bg-[#f59e0b]/10 text-[#262626] flex flex-col xs:flex-row xs:items-center justify-between gap-3 shadow-[0_16px_20px_0_rgba(0,0,0,0.04)]">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-[#f59e0b] shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <p className="font-bold text-xs sm:text-sm uppercase tracking-[0.5px]">Confirmação de Versão Recomendada</p>
              <p className="text-[11px] text-[#6b6b6b] font-light leading-tight mt-0.5">
                Existem diferentes acabamentos para este ano. Selecione a versão exata para maior precisão.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenFipeModal}
            className="h-10 px-4 rounded-xl bg-[#1c69d4] hover:bg-[#0653b6] text-white font-bold text-xs uppercase tracking-[0.5px] shrink-0 active:scale-95 transition-all duration-200"
          >
            Trocar Versão ({sugestoesCount || 0})
          </button>
        </div>
      )}

      {/* FIPE Reference Header Card */}
      <div className="bg-surface dark:bg-[#1a2129] text-text-main dark:text-[#f4f4f5] border border-hairline dark:border-[#262e38] rounded-xl shadow-[0_16px_20px_0_rgba(0,0,0,0.04)] p-4 sm:p-5 flex flex-col xs:flex-row xs:items-center justify-between gap-3 transition-colors duration-300">
        <div>
          <span className="text-[11px] font-bold text-muted dark:text-[#a1a1aa] uppercase tracking-[1.5px] block">
            Referência Oficial FIPE
          </span>

          <h3 className="text-base sm:text-lg font-bold text-text-main dark:text-[#f4f4f5] mt-1 leading-snug uppercase">
            {fipeItem?.modelo || 'Nenhum modelo FIPE selecionado'}
          </h3>

          <div className="flex items-center space-x-2 text-xs text-muted dark:text-[#a1a1aa] mt-1 font-light">
            <span>Ano: <strong className="text-text-main dark:text-[#f4f4f5] font-bold tabular-nums">{fipeItem?.ano_modelo || '-'}</strong></span>
            {fipeItem?.combustivel && <span>• {fipeItem.combustivel}</span>}
          </div>
        </div>

        <div className="flex xs:flex-col items-center xs:items-end justify-between gap-2 pt-2 xs:pt-0 border-t xs:border-t-0 border-slate-100 dark:border-[#262e38]">
          <div className="text-left xs:text-right">
            <span className="text-[10px] text-muted dark:text-[#a1a1aa] uppercase font-bold tracking-[1px] block">Valor 100% FIPE</span>
            <span className="text-xl sm:text-2xl font-bold text-[#1c69d4] dark:text-[#60a5fa] font-mono tracking-tight tabular-nums">
              {formatBRL(fipeValue)}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenFipeModal}
            className="h-10 px-4 rounded-xl bg-surface-soft dark:bg-[#222832] hover:bg-[#ebebeb] dark:hover:bg-[#2c3440] text-text-main dark:text-[#f4f4f5] text-xs font-bold uppercase tracking-[0.5px] border border-slate-200 dark:border-[#262e38] active:scale-95 transition-all duration-200 flex items-center space-x-1"
          >
            <span>Trocar Versão</span>
          </button>
        </div>
      </div>

      {/* Financial Breakdown Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        
        {/* Preço de Venda Esperado */}
        <div className="bg-surface dark:bg-[#1a2129] border border-hairline dark:border-[#262e38] rounded-xl shadow-[0_16px_20px_0_rgba(0,0,0,0.04)] p-3.5 space-y-1 transition-colors duration-300">
          <span className="text-[11px] font-bold text-muted dark:text-[#a1a1aa] uppercase tracking-[1px] flex items-center">
            <TrendingUp className="w-3.5 h-3.5 text-[#22c55e] mr-1.5" strokeWidth={1.5} /> Venda ({metrics.vendaProjetadaPerc}%)
          </span>
          <div className="text-base sm:text-lg font-bold text-text-main dark:text-[#f4f4f5] font-mono tabular-nums">
            {formatBRL(precoVendaEsperado)}
          </div>
          <span className="text-[10px] text-muted dark:text-[#a1a1aa] block font-light">Preço projetado no mercado</span>
        </div>

        {/* Custos Fixos Totais */}
        <div className="bg-surface dark:bg-[#1a2129] border border-hairline dark:border-[#262e38] rounded-xl shadow-[0_16px_20px_0_rgba(0,0,0,0.04)] p-3.5 space-y-1 transition-colors duration-300">
          <span className="text-[11px] font-bold text-muted dark:text-[#a1a1aa] uppercase tracking-[1px] flex items-center">
            <Layers className="w-3.5 h-3.5 text-[#f59e0b] mr-1.5" strokeWidth={1.5} /> Custos Fixos
          </span>
          <div className="text-base sm:text-lg font-bold text-[#b45309] dark:text-[#fbbf24] font-mono tabular-nums">
            {formatBRL(custosFixosTotais)}
          </div>
          <span className="text-[10px] text-muted dark:text-[#a1a1aa] block font-light">Pátio + Guincho + Peças + Doc</span>
        </div>

        {/* Custo Total de Aquisição */}
        <div className="bg-surface dark:bg-[#1a2129] border border-hairline dark:border-[#262e38] rounded-xl shadow-[0_16px_20px_0_rgba(0,0,0,0.04)] p-3.5 space-y-1 transition-colors duration-300">
          <span className="text-[11px] font-bold text-muted dark:text-[#a1a1aa] uppercase tracking-[1px] flex items-center">
            <ShieldCheck className="w-3.5 h-3.5 text-[#1c69d4] dark:text-[#60a5fa] mr-1.5" strokeWidth={1.5} /> Desembolso Total
          </span>
          <div className="text-base sm:text-lg font-bold text-text-main dark:text-[#f4f4f5] font-mono tabular-nums">
            {formatBRL(custoTotalAquisicao)}
          </div>
          <span className="text-[10px] text-muted dark:text-[#a1a1aa] block font-light">Lance + 5% Comiss. + Custos</span>
        </div>

      </div>

    </div>
  );
}

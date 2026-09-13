import React from 'react';
import { 
  TrendingUp, Layers, ShieldCheck, AlertTriangle
} from 'lucide-react';
import { formatFipeYear } from '../utils/formatters';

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
        <div className="p-4 rounded-2xl bg-amber-500/10 text-text-main dark:text-white flex flex-col xs:flex-row xs:items-center justify-between gap-3 border border-amber-500/30">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <p className="font-bold text-xs sm:text-sm uppercase tracking-wide">Confirmação de Versão Recomendada</p>
              <p className="text-[11px] text-muted dark:text-[#8E8E93] font-light leading-tight mt-0.5">
                Existem diferentes acabamentos para este ano. Selecione a versão exata para maior precisão.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenFipeModal}
            className="h-10 px-4 rounded-full bg-primary dark:bg-[#0A84FF] hover:bg-[#007AFF] text-white font-bold text-xs uppercase tracking-wide shrink-0 active:scale-90 transition-all duration-200"
          >
            Trocar Versão ({sugestoesCount || 0})
          </button>
        </div>
      )}

      {/* FIPE Reference Header Card */}
      <div className="bg-surface dark:bg-[#1C1C1E] text-text-main dark:text-white border border-hairline dark:border-[#38383A] rounded-3xl p-5 flex flex-col xs:flex-row xs:items-center justify-between gap-3 transition-colors duration-300 shadow-sm">
        <div>
          <span className="text-[11px] font-bold text-muted dark:text-[#8E8E93] uppercase tracking-wider block">
            Referência Oficial FIPE
          </span>

          <h3 className="text-base sm:text-lg font-bold text-text-main dark:text-white mt-1 leading-snug uppercase">
            {fipeItem?.modelo || 'Nenhum modelo FIPE selecionado'}
          </h3>

          <div className="flex items-center space-x-2 text-xs text-muted dark:text-[#8E8E93] mt-1 font-light">
            <span>Ano: <strong className="text-text-main dark:text-white font-bold tabular-nums">{formatFipeYear(fipeItem?.ano_modelo) || '-'}</strong></span>
            {fipeItem?.combustivel && <span>• {fipeItem.combustivel}</span>}
          </div>
        </div>

        <div className="flex xs:flex-col items-center xs:items-end justify-between gap-2 pt-2 xs:pt-0 border-t xs:border-t-0 border-slate-100 dark:border-[#38383A]">
          <div className="text-left xs:text-right">
            <span className="text-[10px] text-muted dark:text-[#8E8E93] uppercase font-bold tracking-wider block">Valor 100% FIPE</span>
            <span className="text-xl sm:text-2xl font-bold text-primary dark:text-[#0A84FF] font-mono tracking-tight tabular-nums">
              {formatBRL(fipeValue)}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenFipeModal}
            className="h-10 px-4 rounded-full bg-surface-soft dark:bg-[#2C2C2E] hover:bg-slate-200 dark:hover:bg-[#3A3A3C] text-text-main dark:text-white text-xs font-bold uppercase tracking-wide active:scale-90 transition-all duration-200 flex items-center space-x-1 border-none"
          >
            <span>Trocar Versão</span>
          </button>
        </div>
      </div>

      {/* Financial Breakdown Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        
        {/* Preço de Venda Esperado */}
        <div className="bg-surface dark:bg-[#1C1C1E] border border-hairline dark:border-[#38383A] rounded-2xl p-4 space-y-1 transition-colors duration-300">
          <span className="text-[11px] font-bold text-muted dark:text-[#8E8E93] uppercase tracking-wider flex items-center">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500 dark:text-[#30D158] mr-1.5" strokeWidth={1.5} /> Venda ({metrics.vendaProjetadaPerc}%)
          </span>
          <div className="text-base sm:text-lg font-bold text-text-main dark:text-white font-mono tabular-nums">
            {formatBRL(precoVendaEsperado)}
          </div>
          <span className="text-[10px] text-muted dark:text-[#8E8E93] block font-light">Preço projetado no mercado</span>
        </div>

        {/* Custos Fixos Totais */}
        <div className="bg-surface dark:bg-[#1C1C1E] border border-hairline dark:border-[#38383A] rounded-2xl p-4 space-y-1 transition-colors duration-300">
          <span className="text-[11px] font-bold text-muted dark:text-[#8E8E93] uppercase tracking-wider flex items-center">
            <Layers className="w-3.5 h-3.5 text-amber-500 dark:text-[#FF9F0A] mr-1.5" strokeWidth={1.5} /> Custos Fixos
          </span>
          <div className="text-base sm:text-lg font-bold text-amber-600 dark:text-[#FF9F0A] font-mono tabular-nums">
            {formatBRL(custosFixosTotais)}
          </div>
          <span className="text-[10px] text-muted dark:text-[#8E8E93] block font-light">Pátio + Guincho + Peças + Doc</span>
        </div>

        {/* Custo Total de Aquisição */}
        <div className="bg-surface dark:bg-[#1C1C1E] border border-hairline dark:border-[#38383A] rounded-2xl p-4 space-y-1 transition-colors duration-300">
          <span className="text-[11px] font-bold text-muted dark:text-[#8E8E93] uppercase tracking-wider flex items-center">
            <ShieldCheck className="w-3.5 h-3.5 text-primary dark:text-[#0A84FF] mr-1.5" strokeWidth={1.5} /> Desembolso Total
          </span>
          <div className="text-base sm:text-lg font-bold text-text-main dark:text-white font-mono tabular-nums">
            {formatBRL(custoTotalAquisicao)}
          </div>
          <span className="text-[10px] text-muted dark:text-[#8E8E93] block font-light">Lance + 5% Comiss. + Custos</span>
        </div>

      </div>

    </div>
  );
}

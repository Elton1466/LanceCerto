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
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 flex flex-col xs:flex-row xs:items-center justify-between gap-3 shadow-card">
          <div className="flex items-start space-x-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-xs sm:text-sm">Confirmação de Versão Recomendada</p>
              <p className="text-[11px] text-amber-800 leading-tight">
                Existem diferentes acabamentos para este ano. Selecione a versão exata para maior precisão.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenFipeModal}
            className="h-10 px-3.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shrink-0 shadow-xs transition-colors"
          >
            Trocar Versão ({sugestoesCount || 0})
          </button>
        </div>
      )}

      {/* FIPE Reference Header Card */}
      <div className="bg-surface rounded-xl shadow-card border border-slate-200/60 p-4 sm:p-5 flex flex-col xs:flex-row xs:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold text-[#5f646c] uppercase tracking-wider block">
            Referência Oficial FIPE
          </span>

          <h3 className="text-base sm:text-lg font-bold text-[#222832] mt-1 leading-snug">
            {fipeItem?.modelo || 'Nenhum modelo FIPE selecionado'}
          </h3>

          <div className="flex items-center space-x-2 text-xs text-[#5f646c] mt-1 font-medium">
            <span>Ano: <strong className="text-[#222832] font-semibold">{fipeItem?.ano_modelo || '-'}</strong></span>
            {fipeItem?.combustivel && <span>• {fipeItem.combustivel}</span>}
          </div>
        </div>

        <div className="flex xs:flex-col items-center xs:items-end justify-between gap-2 pt-2 xs:pt-0 border-t xs:border-t-0 border-slate-200">
          <div className="text-left xs:text-right">
            <span className="text-[10px] text-[#5f646c] uppercase font-bold block">Valor 100% FIPE</span>
            <span className="text-xl sm:text-2xl font-black text-emerald-700 font-mono tracking-tight">
              {formatBRL(fipeValue)}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenFipeModal}
            className="h-10 px-3.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#222832] text-xs font-bold border border-slate-300 transition-colors flex items-center space-x-1"
          >
            <span>Trocar Versão</span>
          </button>
        </div>
      </div>

      {/* Financial Breakdown Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        
        {/* Preço de Venda Esperado */}
        <div className="bg-surface rounded-xl shadow-card border border-slate-200/60 p-3.5 space-y-0.5">
          <span className="text-[11px] font-bold text-[#5f646c] flex items-center">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600 mr-1" /> Venda ({metrics.vendaProjetadaPerc}%)
          </span>
          <div className="text-base sm:text-lg font-black text-[#222832] font-mono">
            {formatBRL(precoVendaEsperado)}
          </div>
          <span className="text-[10px] text-[#5f646c] block font-medium">Preço projetado no mercado</span>
        </div>

        {/* Custos Fixos Totais */}
        <div className="bg-surface rounded-xl shadow-card border border-slate-200/60 p-3.5 space-y-0.5">
          <span className="text-[11px] font-bold text-[#5f646c] flex items-center">
            <Layers className="w-3.5 h-3.5 text-amber-600 mr-1" /> Custos Fixos
          </span>
          <div className="text-base sm:text-lg font-black text-amber-700 font-mono">
            {formatBRL(custosFixosTotais)}
          </div>
          <span className="text-[10px] text-[#5f646c] block font-medium">Pátio + Guincho + Peças + Doc</span>
        </div>

        {/* Custo Total de Aquisição */}
        <div className="bg-surface rounded-xl shadow-card border border-slate-200/60 p-3.5 space-y-0.5">
          <span className="text-[11px] font-bold text-[#5f646c] flex items-center">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600 mr-1" /> Desembolso Total
          </span>
          <div className="text-base sm:text-lg font-black text-[#222832] font-mono">
            {formatBRL(custoTotalAquisicao)}
          </div>
          <span className="text-[10px] text-[#5f646c] block font-medium">Lance + 5% Comiss. + Custos</span>
        </div>

      </div>

    </div>
  );
}

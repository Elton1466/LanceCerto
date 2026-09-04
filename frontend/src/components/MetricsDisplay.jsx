import React from 'react';
import { 
  Target, TrendingUp, Layers, ShieldCheck, 
  Info, AlertTriangle
} from 'lucide-react';

export default function MetricsDisplay({
  fipeItem,
  onOpenFipeModal,
  metrics,
  lanceAtualLeiloeiro,
  needsManualSelection,
  sugestoesCount
}) {
  const {
    fipeValue,
    precoVendaEsperado,
    custosFixosTotais,
    lanceMaximo,
    custoTotalAquisicao,
    isViable
  } = metrics;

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
    <div className="space-y-4">
      
      {/* Manual Selection Warning Banner */}
      {needsManualSelection && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 flex flex-col xs:flex-row xs:items-center justify-between gap-3 shadow-sm">
          <div className="flex items-start space-x-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-black text-xs sm:text-sm">Confirmação de Versão Recomendada</p>
              <p className="text-[11px] text-amber-800 leading-tight">
                Existem diferentes acabamentos para este ano. Selecione a versão exata para maior precisão.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenFipeModal}
            className="h-10 px-3.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shrink-0 shadow-sm transition-colors"
          >
            Trocar Versão ({sugestoesCount || 0})
          </button>
        </div>
      )}

      {/* FIPE Reference Header Card */}
      <div className="card-fintech rounded-2xl p-4 sm:p-5 flex flex-col xs:flex-row xs:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Referência Oficial FIPE
            </span>
            {fipeItem?.score_match ? (
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
                fipeItem.score_match >= 80 
                  ? 'bg-emerald-100 text-emerald-800' 
                  : 'bg-amber-100 text-amber-800'
              }`}>
                {fipeItem.score_match}% match
              </span>
            ) : null}
          </div>

          <h3 className="text-base sm:text-lg font-black text-slate-900 mt-1 leading-snug">
            {fipeItem?.modelo || 'Nenhum modelo FIPE selecionado'}
          </h3>

          <div className="flex items-center space-x-2 text-xs text-slate-500 mt-1">
            <span>Ano: <strong className="text-slate-800">{fipeItem?.ano_modelo || '-'}</strong></span>
            {fipeItem?.combustivel && <span>• {fipeItem.combustivel}</span>}
            {fipeItem?.codigo_fipe && <span>• Cód: <strong className="font-mono">{fipeItem.codigo_fipe}</strong></span>}
          </div>
        </div>

        <div className="flex xs:flex-col items-center xs:items-end justify-between gap-2 pt-2 xs:pt-0 border-t xs:border-t-0 border-slate-200">
          <div className="text-left xs:text-right">
            <span className="text-[10px] text-slate-500 uppercase font-bold block">Valor 100% FIPE</span>
            <span className="text-xl sm:text-2xl font-black text-emerald-700 font-mono tracking-tight">
              {formatBRL(fipeValue)}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenFipeModal}
            className="h-10 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-300 transition-colors flex items-center space-x-1"
          >
            <span>Trocar Versão</span>
          </button>
        </div>
      </div>

      {/* Grand Maximum Bid Hero Highlight */}
      <div className={`rounded-2xl p-5 sm:p-6 border-2 transition-all ${
        isViable
          ? 'bg-gradient-to-br from-emerald-900 to-slate-900 text-white border-emerald-500 shadow-lg'
          : 'bg-gradient-to-br from-rose-900 to-slate-900 text-white border-rose-500 shadow-lg'
      }`}>
        <div className="space-y-3">
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold">
                <Target className="w-5 h-5" />
              </div>
              <span className="text-xs uppercase tracking-widest font-black text-emerald-300">
                Recomendação Tática
              </span>
            </div>

            {isViable && (
              <span className="inline-flex items-center text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                <ShieldCheck className="w-3.5 h-3.5 mr-1" /> Margem Blindada
              </span>
            )}
          </div>

          {/* GIGANTIC NUMBER */}
          <div>
            {isViable ? (
              <div className="space-y-1">
                <div className="text-3xl sm:text-5xl font-black text-emerald-400 font-mono tracking-tight">
                  {formatBRL(lanceMaximo)}
                </div>
                <p className="text-xs text-slate-300">
                  Teto seguro no leilão para garantir seu lucro limpo de{' '}
                  <strong className="text-emerald-300">{formatBRL(metrics.lucroDesejado)}</strong>.
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="text-2xl sm:text-3xl font-black text-rose-400 font-mono">
                  Inviável com estes custos
                </div>
                <p className="text-xs text-rose-200">
                  Os custos fixos estimados superam o potencial de venda. Reduza os custos ou ajuste o lucro.
                </p>
              </div>
            )}
          </div>

          {/* Compare with current auction bid */}
          {diffLanceAtual !== null && (
            <div className="p-2.5 rounded-xl bg-black/40 border border-white/10 text-xs flex items-center justify-between">
              <span className="text-slate-300 text-[11px]">
                Vs. Lance Atual ({formatBRL(lanceAtualLeiloeiro)}):
              </span>
              <span className={`font-mono font-bold ${diffLanceAtual >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {diffLanceAtual >= 0 ? `+ ${formatBRL(diffLanceAtual)} margem` : `${formatBRL(diffLanceAtual)} teto`}
              </span>
            </div>
          )}

        </div>
      </div>

      {/* Financial Breakdown Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        
        {/* Preço de Venda Esperado */}
        <div className="card-fintech p-3.5 rounded-xl space-y-0.5">
          <span className="text-[11px] font-bold text-slate-500 flex items-center">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600 mr-1" /> Venda ({metrics.vendaProjetadaPerc}%)
          </span>
          <div className="text-base sm:text-lg font-black text-slate-900 font-mono">
            {formatBRL(precoVendaEsperado)}
          </div>
          <span className="text-[10px] text-slate-500 block">Preço projetado no mercado</span>
        </div>

        {/* Custos Fixos Totais */}
        <div className="card-fintech p-3.5 rounded-xl space-y-0.5">
          <span className="text-[11px] font-bold text-slate-500 flex items-center">
            <Layers className="w-3.5 h-3.5 text-amber-600 mr-1" /> Custos Fixos
          </span>
          <div className="text-base sm:text-lg font-black text-amber-700 font-mono">
            {formatBRL(custosFixosTotais)}
          </div>
          <span className="text-[10px] text-slate-500 block">Pátio + Guincho + Peças + Doc</span>
        </div>

        {/* Custo Total de Aquisição */}
        <div className="card-fintech p-3.5 rounded-xl space-y-0.5">
          <span className="text-[11px] font-bold text-slate-500 flex items-center">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600 mr-1" /> Desembolso Total
          </span>
          <div className="text-base sm:text-lg font-black text-slate-900 font-mono">
            {formatBRL(custoTotalAquisicao)}
          </div>
          <span className="text-[10px] text-slate-500 block">Lance + 5% Comiss. + Custos</span>
        </div>

      </div>

      {/* Formula Explanation Card */}
      <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-600 space-y-1">
        <div className="flex items-center text-slate-800 font-bold">
          <Info className="w-3.5 h-3.5 text-emerald-600 mr-1" /> Fórmula Tática Aplicada:
        </div>
        <p className="font-mono text-[10px] sm:text-[11px] text-slate-800 bg-white p-2 rounded-lg border border-slate-200">
          Lance Teto = (Venda Esperada - Custos Fixos - Lucro Desejado) ÷ (1 + {metrics.taxaLeiloeiroPerc}%)
        </p>
      </div>

    </div>
  );
}

import React from 'react';
import { 
  Target, TrendingUp, AlertOctagon, CheckCircle2, 
  HelpCircle, ArrowDownRight, Layers, ShieldCheck,
  Zap, Info, AlertTriangle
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
    comissaoLeiloeiro,
    custoTotalAquisicao,
    lucroReal,
    retornoPercentual,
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
    <div className="space-y-6">
      
      {/* Fallback Manual Selection Warning Alert (If score < 80% or manual selection flagged) */}
      {needsManualSelection && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm text-amber-100">Confirmação Manual Recomendada</p>
              <p className="text-xs text-amber-200/90 mt-0.5">
                O modelo raspado possui variações de acabamento/versão para este ano. Selecione a versão exata para maior precisão.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenFipeModal}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs tracking-tight transition-all shrink-0 shadow"
          >
            Escolher Versão FIPE ({sugestoesCount || 0} opções)
          </button>
        </div>
      )}

      {/* 1. FIPE Header Card with Version Switcher */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Referência Oficial FIPE
            </span>
            {fipeItem?.score_match ? (
              <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold border ${
                fipeItem.score_match >= 80 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
              }`}>
                {fipeItem.score_match}% match
              </span>
            ) : null}
          </div>

          <h3 className="text-lg sm:text-xl font-bold text-white mt-1">
            {fipeItem?.modelo || 'Nenhum modelo FIPE selecionado'}
          </h3>

          <div className="flex items-center space-x-3 text-xs text-slate-400 mt-1">
            <span>Ano: <strong className="text-slate-200">{fipeItem?.ano_modelo || '-'}</strong></span>
            {fipeItem?.combustivel && <span>• {fipeItem.combustivel}</span>}
            {fipeItem?.codigo_fipe && <span>• Cód: <strong className="font-mono text-slate-300">{fipeItem.codigo_fipe}</strong></span>}
            {fipeItem?.mes_referencia && <span className="hidden md:inline">• Mês: {fipeItem.mes_referencia}</span>}
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-800">
          <div>
            <span className="text-xs text-slate-400 block sm:text-right">Valor 100% FIPE</span>
            <span className="text-xl sm:text-2xl font-black text-emerald-400 font-mono tracking-tight">
              {formatBRL(fipeValue)}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenFipeModal}
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 transition-colors flex items-center space-x-1"
          >
            <span>Trocar Versão</span>
          </button>
        </div>
      </div>

      {/* 2. GRAND MAX BID (LANCE MÁXIMO TETO) HERO HIGHLIGHT */}
      <div className={`relative rounded-3xl p-6 sm:p-8 border shadow-2xl transition-all duration-300 overflow-hidden ${
        lanceMaximo > 0
          ? 'bg-gradient-to-br from-slate-900 via-emerald-950/40 to-slate-900 border-emerald-500/50 glow-emerald-lg'
          : 'bg-gradient-to-br from-slate-900 via-rose-950/30 to-slate-900 border-rose-500/40'
      }`}>
        
        {/* Glow ambient background element */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-emerald-400 text-slate-950 font-bold">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs uppercase tracking-widest font-extrabold text-emerald-400 block">
                  Recomendação Estratégica
                </span>
                <h4 className="text-sm font-semibold text-slate-300">
                  Lance Máximo Teto no Auditório / Online
                </h4>
              </div>
            </div>

            {lanceMaximo > 0 && (
              <span className="inline-flex items-center text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 self-start sm:self-auto">
                <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                Margem de Lucro Blindada
              </span>
            )}
          </div>

          {/* GIGANTIC NUMBER */}
          <div className="py-2">
            {lanceMaximo > 0 ? (
              <div className="space-y-1">
                <div className="text-4xl sm:text-6xl font-black text-emerald-400 font-mono tracking-tight filter drop-shadow">
                  {formatBRL(lanceMaximo)}
                </div>
                <p className="text-xs sm:text-sm text-slate-300">
                  Não ultrapasse este valor no leilão para garantir seu lucro limpo de{' '}
                  <strong className="text-emerald-300">{formatBRL(metrics.lucroDesejado)}</strong>.
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="text-3xl sm:text-4xl font-bold text-rose-400 font-mono">
                  Inviável com estes parâmetros
                </div>
                <p className="text-xs text-rose-300">
                  Os custos fixos estimados superam o potencial de venda com o lucro desejado. Reduza os custos ou ajuste a margem.
                </p>
              </div>
            )}
          </div>

          {/* Compare with Current Auction Bid if available */}
          {diffLanceAtual !== null && (
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs flex items-center justify-between">
              <span className="text-slate-400">
                Comparado ao lance atual de <strong className="text-slate-200">{formatBRL(lanceAtualLeiloeiro)}</strong>:
              </span>
              <span className={`font-mono font-bold ${diffLanceAtual >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {diffLanceAtual >= 0 ? `+ ${formatBRL(diffLanceAtual)} de margem` : `${formatBRL(diffLanceAtual)} acima do teto`}
              </span>
            </div>
          )}

        </div>
      </div>

      {/* 3. FINANCIAL BREAKDOWN CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Preço de Venda Esperado */}
        <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400 flex items-center">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400 mr-1.5" />
            Venda Esperada ({metrics.vendaProjetadaPerc}%)
          </span>
          <div className="text-lg sm:text-xl font-bold text-white font-mono">
            {formatBRL(precoVendaEsperado)}
          </div>
          <span className="text-[11px] text-slate-500 block">
            Preço de saída no mercado
          </span>
        </div>

        {/* Custos Fixos Totais */}
        <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400 flex items-center">
            <Layers className="w-3.5 h-3.5 text-amber-400 mr-1.5" />
            Custos Fixos Totais
          </span>
          <div className="text-lg sm:text-xl font-bold text-amber-300 font-mono">
            {formatBRL(custosFixosTotais)}
          </div>
          <span className="text-[11px] text-slate-500 block">
            Pátio + Guincho + Peças + Doc
          </span>
        </div>

        {/* Custo Total de Aquisição */}
        <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400 flex items-center">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-400 mr-1.5" />
            Desembolso Total
          </span>
          <div className="text-lg sm:text-xl font-bold text-teal-300 font-mono">
            {formatBRL(custoTotalAquisicao)}
          </div>
          <span className="text-[11px] text-slate-500 block">
            Lance + 5% Comiss. + Custos
          </span>
        </div>

      </div>

      {/* 4. Formula Explanation */}
      <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400 space-y-1">
        <div className="flex items-center text-slate-300 font-semibold mb-1">
          <Info className="w-3.5 h-3.5 text-emerald-400 mr-1.5" />
          Fórmula Matemática Aplicada:
        </div>
        <p className="font-mono text-[11px] text-slate-300 bg-slate-950/80 p-2 rounded-lg border border-slate-800">
          Lance Máximo = (Venda Esperada - Custos Fixos - Lucro Desejado) ÷ (1 + {metrics.taxaLeiloeiroPerc}%)
        </p>
      </div>

    </div>
  );
}

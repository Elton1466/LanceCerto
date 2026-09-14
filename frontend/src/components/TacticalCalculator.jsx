import React from 'react';
import { 
  Percent, DollarSign, Truck, Wrench, FileText, 
  TrendingUp, RefreshCw, Plus, Minus
} from 'lucide-react';

export default function TacticalCalculator({
  fipeValue,
  tacticalParams,
  setTacticalParams,
  onResetDefaults
}) {
  const handleChange = (field, val) => {
    const num = parseFloat(val);
    setTacticalParams(prev => ({
      ...prev,
      [field]: isNaN(num) ? 0 : num
    }));
  };

  const handleStep = (field, delta, min = 0) => {
    setTacticalParams(prev => {
      const current = Number(prev[field]) || 0;
      const next = Math.max(min, current + delta);
      return {
        ...prev,
        [field]: next
      };
    });
  };

  const setLucroTipo = (tipo) => {
    setTacticalParams(prev => ({
      ...prev,
      lucroTipo: tipo
    }));
  };

  // Cálculo ilustrativo do lucro em R$ quando em % da FIPE
  const lucroCalculadoFipe = fipeValue && tacticalParams.lucroTipo === 'percentual'
    ? fipeValue * ((Number(tacticalParams.lucroPercFipe) || 0) / 100)
    : 0;

  const formatBRL = (val) => {
    return (val || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2
    });
  };

  return (
    <div className="bg-surface dark:bg-[#1C1C1E] text-text-main dark:text-white rounded-3xl p-5 sm:p-6 space-y-5 border border-hairline dark:border-[#38383A] transition-colors duration-300 shadow-sm">
      
      {/* Header Nativo iOS Apple HIG */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#38383A] pb-4">
        <div className="flex flex-col gap-1 pr-2">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-lg font-semibold tracking-tight text-text-main dark:text-white">Calculadora Tática</h2>
            <span className="bg-surface-soft dark:bg-[#2C2C2E] text-text-main dark:text-[#EBEBF5] text-[11px] font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wider whitespace-nowrap">
              Comissão do Leiloeiro: 5%
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted dark:text-[#8E8E93]">Ajuste as premissas da arrematação</p>
        </div>
        
        <button 
          type="button"
          onClick={onResetDefaults} 
          className="p-2.5 rounded-full bg-surface-soft dark:bg-[#2C2C2E] hover:bg-slate-200 dark:hover:bg-[#3A3A3C] active:scale-90 transition-all text-primary dark:text-[#0A84FF] shrink-0 border-none outline-none"
          aria-label="Restaurar Padrões"
          title="Restaurar Padrões"
        >
          <RefreshCw className="w-5 h-5" strokeWidth={2}/>
        </button>
      </div>

      {/* Grid of Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* 1. Venda Projetada (% FIPE) */}
        <div className="bg-surface-soft dark:bg-[#2C2C2E] p-4 rounded-2xl space-y-2.5 col-span-1 md:col-span-2 transition-colors duration-300">
          <div className="flex justify-between items-center text-xs">
            <label className="font-bold text-text-main dark:text-white uppercase tracking-[0.5px] flex items-center">
              <Percent className="w-3.5 h-3.5 text-primary dark:text-[#0A84FF] mr-1.5" strokeWidth={1.5} />
              Venda Projetada (% FIPE)
            </label>
            <span className="font-mono font-bold text-primary dark:text-[#0A84FF] text-sm tabular-nums">
              {tacticalParams.vendaProjetadaPerc}%
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleStep('vendaProjetadaPerc', -5, 10)}
              className="w-12 h-12 rounded-xl bg-surface dark:bg-[#1C1C1E] hover:bg-slate-200 dark:hover:bg-[#3A3A3C] flex items-center justify-center text-text-main dark:text-white font-bold active:scale-90 transition-all duration-200 shrink-0"
            >
              <Minus className="w-5 h-5 text-text-main dark:text-white" strokeWidth={2} />
            </button>

            {/* Range Input Slider */}
            <input
              type="range"
              min="50"
              max="100"
              step="1"
              value={tacticalParams.vendaProjetadaPerc}
              onChange={(e) => handleChange('vendaProjetadaPerc', e.target.value)}
              className="w-full accent-[#0A84FF] cursor-pointer h-2 bg-slate-200 dark:bg-[#38383A] rounded-lg"
            />

            <button
              type="button"
              onClick={() => handleStep('vendaProjetadaPerc', 5, 10)}
              className="w-12 h-12 rounded-xl bg-surface dark:bg-[#1C1C1E] hover:bg-slate-200 dark:hover:bg-[#3A3A3C] flex items-center justify-center text-text-main dark:text-white font-bold active:scale-90 transition-all duration-200 shrink-0"
            >
              <Plus className="w-5 h-5 text-text-main dark:text-white" strokeWidth={2} />
            </button>
          </div>
          <p className="text-[11px] text-muted dark:text-[#8E8E93] font-light">Geralmente 80% a 90% para revenda rápida no mercado</p>
        </div>

        {/* 2. Taxa Administrativa / Pátio (R$) */}
        <div className="bg-surface-soft dark:bg-[#2C2C2E] p-4 rounded-2xl space-y-1.5 transition-colors duration-300">
          <label className="font-bold text-text-main dark:text-white text-xs uppercase tracking-[0.5px] flex items-center justify-between">
            <span className="flex items-center">
              <DollarSign className="w-3.5 h-3.5 text-primary dark:text-[#0A84FF] mr-1.5" strokeWidth={1.5} />
              Taxa Admin / Pátio
            </span>
          </label>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleStep('taxaAdministrativa', -100, 0)}
              className="w-12 h-12 rounded-xl bg-surface dark:bg-[#1C1C1E] hover:bg-slate-200 dark:hover:bg-[#3A3A3C] flex items-center justify-center text-text-main dark:text-white font-bold shrink-0 active:scale-90 transition-all duration-200"
            >
              <Minus className="w-5 h-5 text-text-main dark:text-white" strokeWidth={2} />
            </button>
            <div className="relative w-full">
              <span className="absolute left-3 top-3 text-xs text-muted dark:text-[#8E8E93] font-mono font-bold">R$</span>
              <input
                type="number"
                step="50"
                value={tacticalParams.taxaAdministrativa}
                onChange={(e) => handleChange('taxaAdministrativa', e.target.value)}
                placeholder="0,00"
                className="w-full h-12 bg-surface dark:bg-[#1C1C1E] rounded-xl pl-9 pr-3 text-base font-mono font-bold text-text-main dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0A84FF] tabular-nums"
              />
            </div>
            <button
              type="button"
              onClick={() => handleStep('taxaAdministrativa', 100, 0)}
              className="w-12 h-12 rounded-xl bg-surface dark:bg-[#1C1C1E] hover:bg-slate-200 dark:hover:bg-[#3A3A3C] flex items-center justify-center text-text-main dark:text-white font-bold shrink-0 active:scale-90 transition-all duration-200"
            >
              <Plus className="w-5 h-5 text-text-main dark:text-white" strokeWidth={2} />
            </button>
          </div>
          <p className="text-[11px] text-muted dark:text-[#8E8E93] font-light">Taxa de pátio prevista no edital</p>
        </div>

        {/* 3. Guincho / Deslocamento (R$) */}
        <div className="bg-surface-soft dark:bg-[#2C2C2E] p-4 rounded-2xl space-y-1.5 transition-colors duration-300">
          <label className="font-bold text-text-main dark:text-white text-xs uppercase tracking-[0.5px] flex items-center justify-between">
            <span className="flex items-center">
              <Truck className="w-3.5 h-3.5 text-primary dark:text-[#0A84FF] mr-1.5" strokeWidth={1.5} />
              Guincho / Transporte
            </span>
          </label>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleStep('guincho', -100, 0)}
              className="w-12 h-12 rounded-xl bg-surface dark:bg-[#1C1C1E] hover:bg-slate-200 dark:hover:bg-[#3A3A3C] flex items-center justify-center text-text-main dark:text-white font-bold shrink-0 active:scale-90 transition-all duration-200"
            >
              <Minus className="w-5 h-5 text-text-main dark:text-white" strokeWidth={2} />
            </button>
            <div className="relative w-full">
              <span className="absolute left-3 top-3 text-xs text-muted dark:text-[#8E8E93] font-mono font-bold">R$</span>
              <input
                type="number"
                step="50"
                value={tacticalParams.guincho}
                onChange={(e) => handleChange('guincho', e.target.value)}
                placeholder="0,00"
                className="w-full h-12 bg-surface dark:bg-[#1C1C1E] rounded-xl pl-9 pr-3 text-base font-mono font-bold text-text-main dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0A84FF] tabular-nums"
              />
            </div>
            <button
              type="button"
              onClick={() => handleStep('guincho', 100, 0)}
              className="w-12 h-12 rounded-xl bg-surface dark:bg-[#1C1C1E] hover:bg-slate-200 dark:hover:bg-[#3A3A3C] flex items-center justify-center text-text-main dark:text-white font-bold shrink-0 active:scale-90 transition-all duration-200"
            >
              <Plus className="w-5 h-5 text-text-main dark:text-white" strokeWidth={2} />
            </button>
          </div>
          <p className="text-[11px] text-muted dark:text-[#8E8E93] font-light">Custo de frete/reboque do pátio</p>
        </div>

        {/* 4. Mecânica / Funilaria (R$) */}
        <div className="bg-surface-soft dark:bg-[#2C2C2E] p-4 rounded-2xl space-y-1.5 transition-colors duration-300">
          <label className="font-bold text-text-main dark:text-white text-xs uppercase tracking-[0.5px] flex items-center justify-between">
            <span className="flex items-center">
              <Wrench className="w-3.5 h-3.5 text-primary dark:text-[#0A84FF] mr-1.5" strokeWidth={1.5} />
              Mecânica / Funilaria
            </span>
          </label>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleStep('mecanica', -500, 0)}
              className="w-12 h-12 rounded-xl bg-surface dark:bg-[#1C1C1E] hover:bg-slate-200 dark:hover:bg-[#3A3A3C] flex items-center justify-center text-text-main dark:text-white font-bold shrink-0 active:scale-90 transition-all duration-200"
            >
              <Minus className="w-5 h-5 text-text-main dark:text-white" strokeWidth={2} />
            </button>
            <div className="relative w-full">
              <span className="absolute left-3 top-3 text-xs text-muted dark:text-[#8E8E93] font-mono font-bold">R$</span>
              <input
                type="number"
                step="200"
                value={tacticalParams.mecanica}
                onChange={(e) => handleChange('mecanica', e.target.value)}
                placeholder="0,00"
                className="w-full h-12 bg-surface dark:bg-[#1C1C1E] rounded-xl pl-9 pr-3 text-base font-mono font-bold text-text-main dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0A84FF] tabular-nums"
              />
            </div>
            <button
              type="button"
              onClick={() => handleStep('mecanica', 500, 0)}
              className="w-12 h-12 rounded-xl bg-surface dark:bg-[#1C1C1E] hover:bg-slate-200 dark:hover:bg-[#3A3A3C] flex items-center justify-center text-text-main dark:text-white font-bold shrink-0 active:scale-90 transition-all duration-200"
            >
              <Plus className="w-5 h-5 text-text-main dark:text-white" strokeWidth={2} />
            </button>
          </div>
          <p className="text-[11px] text-muted dark:text-[#8E8E93] font-light">Estimativa para reparos e consertos</p>
        </div>

        {/* 5. Documentação / Débitos (R$) */}
        <div className="bg-surface-soft dark:bg-[#2C2C2E] p-4 rounded-2xl space-y-1.5 transition-colors duration-300">
          <label className="font-bold text-text-main dark:text-white text-xs uppercase tracking-[0.5px] flex items-center justify-between">
            <span className="flex items-center">
              <FileText className="w-3.5 h-3.5 text-primary dark:text-[#0A84FF] mr-1.5" strokeWidth={1.5} />
              Documentação / Débitos
            </span>
          </label>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleStep('documentacao', -200, 0)}
              className="w-12 h-12 rounded-xl bg-surface dark:bg-[#1C1C1E] hover:bg-slate-200 dark:hover:bg-[#3A3A3C] flex items-center justify-center text-text-main dark:text-white font-bold shrink-0 active:scale-90 transition-all duration-200"
            >
              <Minus className="w-5 h-5 text-text-main dark:text-white" strokeWidth={2} />
            </button>
            <div className="relative w-full">
              <span className="absolute left-3 top-3 text-xs text-muted dark:text-[#8E8E93] font-mono font-bold">R$</span>
              <input
                type="number"
                step="100"
                value={tacticalParams.documentacao}
                onChange={(e) => handleChange('documentacao', e.target.value)}
                placeholder="0,00"
                className="w-full h-12 bg-surface dark:bg-[#1C1C1E] rounded-xl pl-9 pr-3 text-base font-mono font-bold text-text-main dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0A84FF] tabular-nums"
              />
            </div>
            <button
              type="button"
              onClick={() => handleStep('documentacao', 200, 0)}
              className="w-12 h-12 rounded-xl bg-surface dark:bg-[#1C1C1E] hover:bg-slate-200 dark:hover:bg-[#3A3A3C] flex items-center justify-center text-text-main dark:text-white font-bold shrink-0 active:scale-90 transition-all duration-200"
            >
              <Plus className="w-5 h-5 text-text-main dark:text-white" strokeWidth={2} />
            </button>
          </div>
          <p className="text-[11px] leading-tight text-muted dark:text-[#8E8E93] font-light mt-1.5">
            Detran (R$ 430) • Laudo (R$ 150) • Placa (R$ 150) • Cartório (R$ 70). Some multas e IPVA do edital a este valor.
          </p>
        </div>

      </div>

      {/* 6. Lucro Líquido Desejado (Com Alternância R$ Fixo vs % FIPE) */}
      <div className="p-4 rounded-2xl bg-surface-soft dark:bg-[#2C2C2E] space-y-3 transition-colors duration-300">
        
        {/* Toggle Modalidade Tabs */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <label className="font-bold text-sm text-text-main dark:text-white uppercase tracking-[0.5px] flex items-center">
            <TrendingUp className="w-4 h-4 text-emerald-500 dark:text-[#30D158] mr-1.5" strokeWidth={1.5} />
            Lucro Líquido Desejado
          </label>

          <div className="flex items-center bg-surface dark:bg-[#1C1C1E] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setLucroTipo('absoluto')}
              className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-[0.5px] active:scale-95 transition-all duration-200 min-h-[36px] ${
                tacticalParams.lucroTipo === 'absoluto'
                  ? 'bg-slate-300 dark:bg-[#3A3A3C] text-text-main dark:text-white'
                  : 'text-muted dark:text-[#8E8E93] hover:text-text-main dark:hover:text-white'
              }`}
            >
              R$ Fixo
            </button>
            <button
              type="button"
              onClick={() => setLucroTipo('percentual')}
              className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-[0.5px] active:scale-95 transition-all duration-200 min-h-[36px] ${
                tacticalParams.lucroTipo === 'percentual'
                  ? 'bg-slate-300 dark:bg-[#3A3A3C] text-text-main dark:text-white'
                  : 'text-muted dark:text-[#8E8E93] hover:text-text-main dark:hover:text-white'
              }`}
            >
              % da FIPE
            </button>
          </div>
        </div>

        {/* Input Modalidade 1: R$ Fixo */}
        {tacticalParams.lucroTipo === 'absoluto' ? (
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => handleStep('lucroDesejado', -500, 0)}
                className="w-12 h-12 rounded-xl bg-surface dark:bg-[#1C1C1E] hover:bg-slate-200 dark:hover:bg-[#3A3A3C] flex items-center justify-center text-text-main dark:text-white font-bold shrink-0 active:scale-90 transition-all duration-200"
              >
                <Minus className="w-5 h-5 text-text-main dark:text-white" strokeWidth={2} />
              </button>
              <div className="relative w-full">
                <span className="absolute left-3 top-3 text-sm text-primary dark:text-[#0A84FF] font-mono font-bold">R$</span>
                <input
                  type="number"
                  step="500"
                  value={tacticalParams.lucroDesejado}
                  onChange={(e) => handleChange('lucroDesejado', e.target.value)}
                  placeholder="0,00"
                  className="w-full h-12 bg-surface dark:bg-[#1C1C1E] rounded-xl pl-10 pr-3 text-base font-mono font-bold text-text-main dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0A84FF] tabular-nums"
                />
              </div>
              <button
                type="button"
                onClick={() => handleStep('lucroDesejado', 500, 0)}
                className="w-12 h-12 rounded-xl bg-surface dark:bg-[#1C1C1E] hover:bg-slate-200 dark:hover:bg-[#3A3A3C] flex items-center justify-center text-text-main dark:text-white font-bold shrink-0 active:scale-90 transition-all duration-200"
              >
                <Plus className="w-5 h-5 text-text-main dark:text-white" strokeWidth={2} />
              </button>
            </div>
            <p className="text-[11px] text-muted dark:text-[#8E8E93] font-light">Margem fixa definida em Reais</p>
          </div>
        ) : (
          /* Input Modalidade 2: % da FIPE */
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => handleStep('lucroPercFipe', -1, 0)}
                className="w-12 h-12 rounded-xl bg-surface dark:bg-[#1C1C1E] hover:bg-slate-200 dark:hover:bg-[#3A3A3C] flex items-center justify-center text-text-main dark:text-white font-bold shrink-0 active:scale-90 transition-all duration-200"
              >
                <Minus className="w-5 h-5 text-text-main dark:text-white" strokeWidth={2} />
              </button>

              <div className="relative w-full">
                <input
                  type="number"
                  step="1"
                  min="0"
                  max="50"
                  value={tacticalParams.lucroPercFipe}
                  onChange={(e) => handleChange('lucroPercFipe', e.target.value)}
                  placeholder="10"
                  className="w-full h-12 bg-surface dark:bg-[#1C1C1E] rounded-xl pr-9 pl-4 text-base font-mono font-bold text-text-main dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0A84FF] text-right tabular-nums"
                />
                <span className="absolute right-3 top-3 text-sm text-primary dark:text-[#0A84FF] font-mono font-bold">%</span>
              </div>

              <button
                type="button"
                onClick={() => handleStep('lucroPercFipe', 1, 0)}
                className="w-12 h-12 rounded-xl bg-surface dark:bg-[#1C1C1E] hover:bg-slate-200 dark:hover:bg-[#3A3A3C] flex items-center justify-center text-text-main dark:text-white font-bold shrink-0 active:scale-90 transition-all duration-200"
              >
                <Plus className="w-5 h-5 text-text-main dark:text-white" strokeWidth={2} />
              </button>
            </div>

            {/* Conversão em Tempo Real do % da FIPE para R$ */}
            <div className="p-3 rounded-xl bg-surface dark:bg-[#1C1C1E] text-xs flex items-center justify-between">
              <span className="text-muted dark:text-[#8E8E93] font-light">
                <span className="tabular-nums">{tacticalParams.lucroPercFipe}%</span> de <span className="tabular-nums">{formatBRL(fipeValue)}</span>:
              </span>
              <span className="font-mono font-bold text-primary dark:text-[#0A84FF] text-sm tabular-nums">
                = {formatBRL(lucroCalculadoFipe)}
              </span>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}

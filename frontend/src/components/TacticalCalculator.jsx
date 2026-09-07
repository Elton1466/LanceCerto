import React from 'react';
import { 
  Calculator, Percent, DollarSign, Truck, Wrench, FileText, 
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
    <div className="bg-surface dark:bg-[#1a2129] text-text-main dark:text-[#f4f4f5] rounded-xl shadow-[0_16px_20px_0_rgba(0,0,0,0.04)] p-4 sm:p-5 space-y-5 border border-hairline dark:border-[#262e38] transition-colors duration-300">
      
      {/* Title, Fixed Commission Badge & Reset */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#262e38] pb-3">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-[#222832] dark:bg-[#2c3440] text-white">
            <Calculator className="w-5 h-5 text-white" strokeWidth={1.5} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-bold text-text-main dark:text-[#f4f4f5] uppercase tracking-[0.5px]">Calculadora Tática de Custos</h3>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-lg bg-surface-soft dark:bg-[#222832] text-text-main dark:text-[#f4f4f5] border border-slate-200 dark:border-[#262e38]">
                Comissão Fixa 5%
              </span>
            </div>
            <p className="text-xs text-muted dark:text-[#a1a1aa] font-light">Ajuste as premissas financeiras da arrematação</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onResetDefaults}
          title="Restaurar padrões"
          className="h-10 px-3 rounded-xl bg-surface-soft dark:bg-[#222832] hover:bg-[#ebebeb] dark:hover:bg-[#2c3440] text-text-main dark:text-[#f4f4f5] text-xs font-bold uppercase tracking-[0.5px] border border-slate-200 dark:border-[#262e38] active:scale-95 transition-all duration-200 flex items-center space-x-1 shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#222832] dark:text-[#f4f4f5]" strokeWidth={1.5} />
          <span className="hidden xs:inline">Padrões</span>
        </button>
      </div>

      {/* Grid of Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* 1. Venda Projetada (% FIPE) */}
        <div className="bg-surface-soft dark:bg-[#222832] p-3.5 rounded-xl space-y-2 col-span-1 md:col-span-2 transition-colors duration-300">
          <div className="flex justify-between items-center text-xs">
            <label className="font-bold text-text-main dark:text-[#f4f4f5] uppercase tracking-[0.5px] flex items-center">
              <Percent className="w-3.5 h-3.5 text-primary dark:text-[#60a5fa] mr-1.5" strokeWidth={1.5} />
              Venda Projetada (% FIPE)
            </label>
            <span className="font-mono font-bold text-primary dark:text-[#60a5fa] text-sm tabular-nums">
              {tacticalParams.vendaProjetadaPerc}%
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleStep('vendaProjetadaPerc', -5, 10)}
              className="w-12 h-12 rounded-xl bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-[#2c3440] flex items-center justify-center text-gray-900 dark:text-white font-bold active:scale-95 transition-all duration-200 shadow-xs"
            >
              <Minus className="w-5 h-5 text-gray-900 dark:text-white" strokeWidth={1.5} />
            </button>

            {/* Range Input Slider */}
            <input
              type="range"
              min="50"
              max="100"
              step="1"
              value={tacticalParams.vendaProjetadaPerc}
              onChange={(e) => handleChange('vendaProjetadaPerc', e.target.value)}
              className="w-full accent-[#1c69d4] cursor-pointer h-2 bg-slate-200 dark:bg-gray-700 rounded-lg"
            />

            <button
              type="button"
              onClick={() => handleStep('vendaProjetadaPerc', 5, 10)}
              className="w-12 h-12 rounded-xl bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-[#2c3440] flex items-center justify-center text-gray-900 dark:text-white font-bold active:scale-95 transition-all duration-200 shadow-xs"
            >
              <Plus className="w-5 h-5 text-gray-900 dark:text-white" strokeWidth={1.5} />
            </button>
          </div>
          <p className="text-[11px] text-muted dark:text-[#a1a1aa] font-light">Geralmente 80% a 90% para revenda rápida no mercado</p>
        </div>

        {/* 2. Taxa Administrativa / Pátio (R$) */}
        <div className="bg-surface-soft dark:bg-[#222832] p-3.5 rounded-xl space-y-1.5 transition-colors duration-300">
          <label className="font-bold text-text-main dark:text-[#f4f4f5] text-xs uppercase tracking-[0.5px] flex items-center justify-between">
            <span className="flex items-center">
              <DollarSign className="w-3.5 h-3.5 text-primary dark:text-[#60a5fa] mr-1.5" strokeWidth={1.5} />
              Taxa Admin / Pátio
            </span>
          </label>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleStep('taxaAdministrativa', -100, 0)}
              className="w-12 h-12 rounded-xl bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-[#2c3440] flex items-center justify-center text-gray-900 dark:text-white font-bold shrink-0 active:scale-95 transition-all duration-200 shadow-xs"
            >
              <Minus className="w-5 h-5 text-gray-900 dark:text-white" strokeWidth={1.5} />
            </button>
            <div className="relative w-full">
              <span className="absolute left-3 top-3 text-xs text-muted dark:text-[#a1a1aa] font-mono font-bold">R$</span>
              <input
                type="number"
                step="50"
                value={tacticalParams.taxaAdministrativa}
                onChange={(e) => handleChange('taxaAdministrativa', e.target.value)}
                placeholder="0,00"
                className="w-full h-12 bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 rounded-xl pl-9 pr-3 text-base font-mono font-bold text-gray-900 dark:text-white focus:outline-none focus:border-[#1c69d4] tabular-nums"
              />
            </div>
            <button
              type="button"
              onClick={() => handleStep('taxaAdministrativa', 100, 0)}
              className="w-12 h-12 rounded-xl bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-[#2c3440] flex items-center justify-center text-gray-900 dark:text-white font-bold shrink-0 active:scale-95 transition-all duration-200 shadow-xs"
            >
              <Plus className="w-5 h-5 text-gray-900 dark:text-white" strokeWidth={1.5} />
            </button>
          </div>
          <p className="text-[11px] text-muted dark:text-[#a1a1aa] font-light">Taxa de pátio prevista no edital</p>
        </div>

        {/* 3. Guincho / Deslocamento (R$) */}
        <div className="bg-surface-soft dark:bg-[#222832] p-3.5 rounded-xl space-y-1.5 transition-colors duration-300">
          <label className="font-bold text-text-main dark:text-[#f4f4f5] text-xs uppercase tracking-[0.5px] flex items-center justify-between">
            <span className="flex items-center">
              <Truck className="w-3.5 h-3.5 text-primary dark:text-[#60a5fa] mr-1.5" strokeWidth={1.5} />
              Guincho / Transporte
            </span>
          </label>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleStep('guincho', -100, 0)}
              className="w-12 h-12 rounded-xl bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-[#2c3440] flex items-center justify-center text-gray-900 dark:text-white font-bold shrink-0 active:scale-95 transition-all duration-200 shadow-xs"
            >
              <Minus className="w-5 h-5 text-gray-900 dark:text-white" strokeWidth={1.5} />
            </button>
            <div className="relative w-full">
              <span className="absolute left-3 top-3 text-xs text-muted dark:text-[#a1a1aa] font-mono font-bold">R$</span>
              <input
                type="number"
                step="50"
                value={tacticalParams.guincho}
                onChange={(e) => handleChange('guincho', e.target.value)}
                placeholder="0,00"
                className="w-full h-12 bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 rounded-xl pl-9 pr-3 text-base font-mono font-bold text-gray-900 dark:text-white focus:outline-none focus:border-[#1c69d4] tabular-nums"
              />
            </div>
            <button
              type="button"
              onClick={() => handleStep('guincho', 100, 0)}
              className="w-12 h-12 rounded-xl bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-[#2c3440] flex items-center justify-center text-gray-900 dark:text-white font-bold shrink-0 active:scale-95 transition-all duration-200 shadow-xs"
            >
              <Plus className="w-5 h-5 text-gray-900 dark:text-white" strokeWidth={1.5} />
            </button>
          </div>
          <p className="text-[11px] text-muted dark:text-[#a1a1aa] font-light">Custo de frete/reboque do pátio</p>
        </div>

        {/* 4. Mecânica / Funilaria (R$) */}
        <div className="bg-surface-soft dark:bg-[#222832] p-3.5 rounded-xl space-y-1.5 transition-colors duration-300">
          <label className="font-bold text-text-main dark:text-[#f4f4f5] text-xs uppercase tracking-[0.5px] flex items-center justify-between">
            <span className="flex items-center">
              <Wrench className="w-3.5 h-3.5 text-primary dark:text-[#60a5fa] mr-1.5" strokeWidth={1.5} />
              Mecânica / Funilaria
            </span>
          </label>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleStep('mecanica', -500, 0)}
              className="w-12 h-12 rounded-xl bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-[#2c3440] flex items-center justify-center text-gray-900 dark:text-white font-bold shrink-0 active:scale-95 transition-all duration-200 shadow-xs"
            >
              <Minus className="w-5 h-5 text-gray-900 dark:text-white" strokeWidth={1.5} />
            </button>
            <div className="relative w-full">
              <span className="absolute left-3 top-3 text-xs text-muted dark:text-[#a1a1aa] font-mono font-bold">R$</span>
              <input
                type="number"
                step="200"
                value={tacticalParams.mecanica}
                onChange={(e) => handleChange('mecanica', e.target.value)}
                placeholder="0,00"
                className="w-full h-12 bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 rounded-xl pl-9 pr-3 text-base font-mono font-bold text-gray-900 dark:text-white focus:outline-none focus:border-[#1c69d4] tabular-nums"
              />
            </div>
            <button
              type="button"
              onClick={() => handleStep('mecanica', 500, 0)}
              className="w-12 h-12 rounded-xl bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-[#2c3440] flex items-center justify-center text-gray-900 dark:text-white font-bold shrink-0 active:scale-95 transition-all duration-200 shadow-xs"
            >
              <Plus className="w-5 h-5 text-gray-900 dark:text-white" strokeWidth={1.5} />
            </button>
          </div>
          <p className="text-[11px] text-muted dark:text-[#a1a1aa] font-light">Estimativa para reparos e consertos</p>
        </div>

        {/* 5. Documentação / Débitos (R$) */}
        <div className="bg-surface-soft dark:bg-[#222832] p-3.5 rounded-xl space-y-1.5 transition-colors duration-300">
          <label className="font-bold text-text-main dark:text-[#f4f4f5] text-xs uppercase tracking-[0.5px] flex items-center justify-between">
            <span className="flex items-center">
              <FileText className="w-3.5 h-3.5 text-primary dark:text-[#60a5fa] mr-1.5" strokeWidth={1.5} />
              Documentação / Débitos
            </span>
          </label>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleStep('documentacao', -200, 0)}
              className="w-12 h-12 rounded-xl bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-[#2c3440] flex items-center justify-center text-gray-900 dark:text-white font-bold shrink-0 active:scale-95 transition-all duration-200 shadow-xs"
            >
              <Minus className="w-5 h-5 text-gray-900 dark:text-white" strokeWidth={1.5} />
            </button>
            <div className="relative w-full">
              <span className="absolute left-3 top-3 text-xs text-muted dark:text-[#a1a1aa] font-mono font-bold">R$</span>
              <input
                type="number"
                step="100"
                value={tacticalParams.documentacao}
                onChange={(e) => handleChange('documentacao', e.target.value)}
                placeholder="0,00"
                className="w-full h-12 bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 rounded-xl pl-9 pr-3 text-base font-mono font-bold text-gray-900 dark:text-white focus:outline-none focus:border-[#1c69d4] tabular-nums"
              />
            </div>
            <button
              type="button"
              onClick={() => handleStep('documentacao', 200, 0)}
              className="w-12 h-12 rounded-xl bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-[#2c3440] flex items-center justify-center text-gray-900 dark:text-white font-bold shrink-0 active:scale-95 transition-all duration-200 shadow-xs"
            >
              <Plus className="w-5 h-5 text-gray-900 dark:text-white" strokeWidth={1.5} />
            </button>
          </div>
          <p className="text-[11px] text-muted dark:text-[#a1a1aa] font-light">DETRAN, vistorias, multas e transferência</p>
        </div>

      </div>

      {/* 6. Lucro Líquido Desejado (Com Alternância R$ Fixo vs % FIPE) */}
      <div className="p-4 rounded-xl bg-surface-soft dark:bg-[#222832] border border-slate-200 dark:border-gray-700 space-y-3 transition-colors duration-300">
        
        {/* Toggle Modalidade Tabs */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <label className="font-bold text-sm text-text-main dark:text-[#f4f4f5] uppercase tracking-[0.5px] flex items-center">
            <TrendingUp className="w-4 h-4 text-[#22c55e] mr-1.5" strokeWidth={1.5} />
            Lucro Líquido Desejado
          </label>

          <div className="flex items-center bg-white dark:bg-[#1a1f26] p-1 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs">
            <button
              type="button"
              onClick={() => setLucroTipo('absoluto')}
              className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-[0.5px] active:scale-95 transition-all duration-200 min-h-[36px] ${
                tacticalParams.lucroTipo === 'absoluto'
                  ? 'bg-[#222832] dark:bg-[#2c3440] text-white shadow-xs'
                  : 'text-muted dark:text-[#a1a1aa] hover:text-text-main dark:hover:text-[#f4f4f5]'
              }`}
            >
              R$ Fixo
            </button>
            <button
              type="button"
              onClick={() => setLucroTipo('percentual')}
              className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-[0.5px] active:scale-95 transition-all duration-200 min-h-[36px] ${
                tacticalParams.lucroTipo === 'percentual'
                  ? 'bg-[#222832] dark:bg-[#2c3440] text-white shadow-xs'
                  : 'text-muted dark:text-[#a1a1aa] hover:text-text-main dark:hover:text-[#f4f4f5]'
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
                className="w-12 h-12 rounded-xl bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-[#2c3440] flex items-center justify-center text-gray-900 dark:text-white font-bold shrink-0 active:scale-95 transition-all duration-200 shadow-xs"
              >
                <Minus className="w-5 h-5 text-gray-900 dark:text-white" strokeWidth={1.5} />
              </button>
              <div className="relative w-full">
                <span className="absolute left-3 top-3 text-sm text-primary dark:text-[#60a5fa] font-mono font-bold">R$</span>
                <input
                  type="number"
                  step="500"
                  value={tacticalParams.lucroDesejado}
                  onChange={(e) => handleChange('lucroDesejado', e.target.value)}
                  placeholder="0,00"
                  className="w-full h-12 bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 rounded-xl pl-10 pr-3 text-base font-mono font-bold text-gray-900 dark:text-white focus:outline-none focus:border-[#1c69d4] tabular-nums"
                />
              </div>
              <button
                type="button"
                onClick={() => handleStep('lucroDesejado', 500, 0)}
                className="w-12 h-12 rounded-xl bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-[#2c3440] flex items-center justify-center text-gray-900 dark:text-white font-bold shrink-0 active:scale-95 transition-all duration-200 shadow-xs"
              >
                <Plus className="w-5 h-5 text-gray-900 dark:text-white" strokeWidth={1.5} />
              </button>
            </div>
            <p className="text-[11px] text-muted dark:text-[#a1a1aa] font-light">Margem fixa definida em Reais</p>
          </div>
        ) : (
          /* Input Modalidade 2: % da FIPE */
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => handleStep('lucroPercFipe', -1, 0)}
                className="w-12 h-12 rounded-xl bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-[#2c3440] flex items-center justify-center text-gray-900 dark:text-white font-bold shrink-0 active:scale-95 transition-all duration-200 shadow-xs"
              >
                <Minus className="w-5 h-5 text-gray-900 dark:text-white" strokeWidth={1.5} />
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
                  className="w-full h-12 bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 rounded-xl pr-9 pl-4 text-base font-mono font-bold text-gray-900 dark:text-white focus:outline-none focus:border-[#1c69d4] text-right tabular-nums"
                />
                <span className="absolute right-3 top-3 text-sm text-primary dark:text-[#60a5fa] font-mono font-bold">%</span>
              </div>

              <button
                type="button"
                onClick={() => handleStep('lucroPercFipe', 1, 0)}
                className="w-12 h-12 rounded-xl bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-[#2c3440] flex items-center justify-center text-gray-900 dark:text-white font-bold shrink-0 active:scale-95 transition-all duration-200 shadow-xs"
              >
                <Plus className="w-5 h-5 text-gray-900 dark:text-white" strokeWidth={1.5} />
              </button>
            </div>

            {/* Conversão em Tempo Real do % da FIPE para R$ */}
            <div className="p-2.5 rounded-lg bg-white dark:bg-[#1a1f26] border border-gray-200 dark:border-gray-700 text-xs flex items-center justify-between">
              <span className="text-muted dark:text-[#a1a1aa] font-light">
                <span className="tabular-nums">{tacticalParams.lucroPercFipe}%</span> de <span className="tabular-nums">{formatBRL(fipeValue)}</span>:
              </span>
              <span className="font-mono font-bold text-primary dark:text-[#60a5fa] text-sm tabular-nums">
                = {formatBRL(lucroCalculadoFipe)}
              </span>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}

import React from 'react';
import { 
  Calculator, Percent, DollarSign, Truck, Wrench, FileText, 
  TrendingUp, RefreshCw, Layers, Plus, Minus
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

  return (
    <div className="card-fintech rounded-2xl p-4 sm:p-5 space-y-5">
      
      {/* Title & Reset */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center space-x-2">
          <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-black text-slate-900">Calculadora Tática de Custos</h3>
            <p className="text-xs text-slate-500">Ajuste premissas financeiras com toques simples</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onResetDefaults}
          title="Restaurar padrões"
          className="h-10 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-300 transition-colors flex items-center space-x-1"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden xs:inline">Padrões</span>
        </button>
      </div>

      {/* Grid of Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* 1. Venda Projetada (% FIPE) */}
        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
          <div className="flex justify-between items-center text-xs">
            <label className="font-bold text-slate-800 flex items-center">
              <Percent className="w-3.5 h-3.5 text-emerald-600 mr-1" />
              Venda Projetada (% FIPE)
            </label>
            <span className="font-mono font-black text-emerald-700 text-sm">
              {tacticalParams.vendaProjetadaPerc}%
            </span>
          </div>

          {/* Stepper with Large Buttons */}
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleStep('vendaProjetadaPerc', -5, 10)}
              className="w-12 h-12 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-800 font-bold active:scale-95 transition-all shadow-xs"
            >
              <Minus className="w-5 h-5" />
            </button>

            <input
              type="range"
              min="50"
              max="100"
              step="1"
              value={tacticalParams.vendaProjetadaPerc}
              onChange={(e) => handleChange('vendaProjetadaPerc', e.target.value)}
              className="w-full accent-emerald-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
            />

            <button
              type="button"
              onClick={() => handleStep('vendaProjetadaPerc', 5, 10)}
              className="w-12 h-12 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-800 font-bold active:scale-95 transition-all shadow-xs"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <p className="text-[11px] text-slate-500">Geralmente 80% a 90% para revenda rápida</p>
        </div>

        {/* 2. Taxa do Leiloeiro (%) */}
        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
          <div className="flex justify-between items-center text-xs">
            <label className="font-bold text-slate-800 flex items-center">
              <Layers className="w-3.5 h-3.5 text-emerald-600 mr-1" />
              Comissão do Leiloeiro (%)
            </label>
            <span className="font-mono font-black text-emerald-700 text-sm">
              {tacticalParams.taxaLeiloeiroPerc}%
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleStep('taxaLeiloeiroPerc', -1, 0)}
              className="w-12 h-12 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-800 font-bold active:scale-95 transition-all shadow-xs"
            >
              <Minus className="w-5 h-5" />
            </button>

            <input
              type="range"
              min="0"
              max="15"
              step="0.5"
              value={tacticalParams.taxaLeiloeiroPerc}
              onChange={(e) => handleChange('taxaLeiloeiroPerc', e.target.value)}
              className="w-full accent-emerald-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
            />

            <button
              type="button"
              onClick={() => handleStep('taxaLeiloeiroPerc', 1, 0)}
              className="w-12 h-12 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-800 font-bold active:scale-95 transition-all shadow-xs"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <p className="text-[11px] text-slate-500">Comissão legal padrão de 5% no Brasil</p>
        </div>

        {/* 3. Taxa Administrativa / Pátio (R$) */}
        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
          <label className="font-bold text-slate-800 text-xs flex items-center justify-between">
            <span className="flex items-center">
              <DollarSign className="w-3.5 h-3.5 text-emerald-600 mr-1" />
              Taxa Administrativa / Pátio
            </span>
          </label>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleStep('taxaAdministrativa', -100, 0)}
              className="w-12 h-12 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-800 font-bold shrink-0 active:scale-95 transition-all shadow-xs"
            >
              <Minus className="w-5 h-5" />
            </button>
            <div className="relative w-full">
              <span className="absolute left-3 top-3 text-xs text-slate-400 font-mono font-bold">R$</span>
              <input
                type="number"
                step="50"
                value={tacticalParams.taxaAdministrativa}
                onChange={(e) => handleChange('taxaAdministrativa', e.target.value)}
                placeholder="0,00"
                className="w-full h-12 bg-white border border-slate-300 rounded-xl pl-9 pr-3 text-sm font-mono font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <button
              type="button"
              onClick={() => handleStep('taxaAdministrativa', 100, 0)}
              className="w-12 h-12 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-800 font-bold shrink-0 active:scale-95 transition-all shadow-xs"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <p className="text-[11px] text-slate-500">Taxa de pátio prevista no edital do leilão</p>
        </div>

        {/* 4. Guincho / Deslocamento (R$) */}
        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
          <label className="font-bold text-slate-800 text-xs flex items-center justify-between">
            <span className="flex items-center">
              <Truck className="w-3.5 h-3.5 text-emerald-600 mr-1" />
              Guincho / Transporte
            </span>
          </label>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleStep('guincho', -100, 0)}
              className="w-12 h-12 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-800 font-bold shrink-0 active:scale-95 transition-all shadow-xs"
            >
              <Minus className="w-5 h-5" />
            </button>
            <div className="relative w-full">
              <span className="absolute left-3 top-3 text-xs text-slate-400 font-mono font-bold">R$</span>
              <input
                type="number"
                step="50"
                value={tacticalParams.guincho}
                onChange={(e) => handleChange('guincho', e.target.value)}
                placeholder="0,00"
                className="w-full h-12 bg-white border border-slate-300 rounded-xl pl-9 pr-3 text-sm font-mono font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <button
              type="button"
              onClick={() => handleStep('guincho', 100, 0)}
              className="w-12 h-12 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-800 font-bold shrink-0 active:scale-95 transition-all shadow-xs"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <p className="text-[11px] text-slate-500">Custo de frete/reboque do pátio</p>
        </div>

        {/* 5. Mecânica / Funilaria (R$) */}
        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
          <label className="font-bold text-slate-800 text-xs flex items-center justify-between">
            <span className="flex items-center">
              <Wrench className="w-3.5 h-3.5 text-emerald-600 mr-1" />
              Mecânica / Funilaria / Pintura
            </span>
          </label>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleStep('mecanica', -500, 0)}
              className="w-12 h-12 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-800 font-bold shrink-0 active:scale-95 transition-all shadow-xs"
            >
              <Minus className="w-5 h-5" />
            </button>
            <div className="relative w-full">
              <span className="absolute left-3 top-3 text-xs text-slate-400 font-mono font-bold">R$</span>
              <input
                type="number"
                step="200"
                value={tacticalParams.mecanica}
                onChange={(e) => handleChange('mecanica', e.target.value)}
                placeholder="0,00"
                className="w-full h-12 bg-white border border-slate-300 rounded-xl pl-9 pr-3 text-sm font-mono font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <button
              type="button"
              onClick={() => handleStep('mecanica', 500, 0)}
              className="w-12 h-12 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-800 font-bold shrink-0 active:scale-95 transition-all shadow-xs"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <p className="text-[11px] text-slate-500">Estimativa para reparos e consertos</p>
        </div>

        {/* 6. Documentação / Débitos (R$) */}
        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
          <label className="font-bold text-slate-800 text-xs flex items-center justify-between">
            <span className="flex items-center">
              <FileText className="w-3.5 h-3.5 text-emerald-600 mr-1" />
              Documentação / Débitos
            </span>
          </label>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleStep('documentacao', -200, 0)}
              className="w-12 h-12 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-800 font-bold shrink-0 active:scale-95 transition-all shadow-xs"
            >
              <Minus className="w-5 h-5" />
            </button>
            <div className="relative w-full">
              <span className="absolute left-3 top-3 text-xs text-slate-400 font-mono font-bold">R$</span>
              <input
                type="number"
                step="100"
                value={tacticalParams.documentacao}
                onChange={(e) => handleChange('documentacao', e.target.value)}
                placeholder="0,00"
                className="w-full h-12 bg-white border border-slate-300 rounded-xl pl-9 pr-3 text-sm font-mono font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <button
              type="button"
              onClick={() => handleStep('documentacao', 200, 0)}
              className="w-12 h-12 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-800 font-bold shrink-0 active:scale-95 transition-all shadow-xs"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <p className="text-[11px] text-slate-500">DETRAN, vistorias, multas e transferência</p>
        </div>

      </div>

      {/* 7. Lucro Líquido Desejado (Grand Highlight Card) */}
      <div className="p-4 rounded-xl bg-emerald-50 border-2 border-emerald-500 space-y-2">
        <div className="flex justify-between items-center">
          <label className="font-black text-sm text-emerald-900 flex items-center">
            <TrendingUp className="w-4 h-4 text-emerald-700 mr-1.5" />
            Lucro Líquido Desejado (R$)
          </label>
          <span className="text-[11px] text-emerald-800 font-bold">Sua margem limpa</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => handleStep('lucroDesejado', -500, 0)}
            className="w-12 h-12 rounded-xl bg-white border border-emerald-300 hover:bg-emerald-100 flex items-center justify-center text-emerald-900 font-bold shrink-0 active:scale-95 transition-all shadow-xs"
          >
            <Minus className="w-5 h-5" />
          </button>
          <div className="relative w-full">
            <span className="absolute left-3 top-3 text-sm text-emerald-700 font-mono font-black">R$</span>
            <input
              type="number"
              step="500"
              value={tacticalParams.lucroDesejado}
              onChange={(e) => handleChange('lucroDesejado', e.target.value)}
              placeholder="0,00"
              className="w-full h-12 bg-white border border-emerald-400 rounded-xl pl-10 pr-3 text-base font-mono font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          <button
            type="button"
            onClick={() => handleStep('lucroDesejado', 500, 0)}
            className="w-12 h-12 rounded-xl bg-white border border-emerald-300 hover:bg-emerald-100 flex items-center justify-center text-emerald-900 font-bold shrink-0 active:scale-95 transition-all shadow-xs"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

    </div>
  );
}

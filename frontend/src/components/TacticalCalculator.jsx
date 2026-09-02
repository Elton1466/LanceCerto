import React from 'react';
import { 
  Calculator, Percent, DollarSign, Truck, Wrench, FileText, 
  TrendingUp, Shield, HelpCircle, RefreshCw, Layers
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

  return (
    <div className="glass-panel rounded-2xl p-5 sm:p-6 border border-slate-800 shadow-xl space-y-6">
      
      {/* Title & Reset Button */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight">Calculadora Tática de Custos</h3>
            <p className="text-xs text-slate-400">Defina suas premissas financeiras para apurar o Lance Teto</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onResetDefaults}
          title="Restaurar parâmetros padrão"
          className="text-xs text-slate-400 hover:text-emerald-300 hover:bg-slate-800/80 px-2.5 py-1.5 rounded-lg border border-slate-800 transition-colors flex items-center space-x-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Padrões</span>
        </button>
      </div>

      {/* Grid of Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        
        {/* 1. Venda Projetada (% da FIPE) */}
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800/80 focus-within:border-emerald-500/50 transition-all space-y-2">
          <div className="flex justify-between items-center text-xs">
            <label className="font-semibold text-slate-200 flex items-center">
              <Percent className="w-3.5 h-3.5 text-emerald-400 mr-1.5" />
              Venda Projetada (% FIPE)
            </label>
            <span className="font-mono font-bold text-emerald-400 text-sm">
              {tacticalParams.vendaProjetadaPerc}%
            </span>
          </div>

          <div className="flex items-center space-x-3">
            <input
              type="range"
              min="50"
              max="100"
              step="1"
              value={tacticalParams.vendaProjetadaPerc}
              onChange={(e) => handleChange('vendaProjetadaPerc', e.target.value)}
              className="w-full accent-emerald-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
            <input
              type="number"
              min="10"
              max="120"
              value={tacticalParams.vendaProjetadaPerc}
              onChange={(e) => handleChange('vendaProjetadaPerc', e.target.value)}
              className="w-16 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-right text-xs font-mono font-bold text-white focus:outline-none focus:border-emerald-400"
            />
          </div>
          <p className="text-[11px] text-slate-500">Normalmente 80% a 90% para venda rápida no mercado</p>
        </div>

        {/* 2. Taxa do Leiloeiro (%) */}
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800/80 focus-within:border-emerald-500/50 transition-all space-y-2">
          <div className="flex justify-between items-center text-xs">
            <label className="font-semibold text-slate-200 flex items-center">
              <Layers className="w-3.5 h-3.5 text-emerald-400 mr-1.5" />
              Comissão do Leiloeiro (%)
            </label>
            <span className="font-mono font-bold text-emerald-400 text-sm">
              {tacticalParams.taxaLeiloeiroPerc}%
            </span>
          </div>

          <div className="flex items-center space-x-3">
            <input
              type="range"
              min="0"
              max="15"
              step="0.5"
              value={tacticalParams.taxaLeiloeiroPerc}
              onChange={(e) => handleChange('taxaLeiloeiroPerc', e.target.value)}
              className="w-full accent-emerald-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
            <input
              type="number"
              step="0.5"
              value={tacticalParams.taxaLeiloeiroPerc}
              onChange={(e) => handleChange('taxaLeiloeiroPerc', e.target.value)}
              className="w-16 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-right text-xs font-mono font-bold text-white focus:outline-none focus:border-emerald-400"
            />
          </div>
          <p className="text-[11px] text-slate-500">Padrão legal de 5% no Brasil</p>
        </div>

        {/* 3. Taxa Administrativa / Pátio (R$) */}
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800/80 focus-within:border-emerald-500/50 transition-all space-y-1.5">
          <label className="font-semibold text-slate-200 text-xs flex items-center justify-between">
            <span className="flex items-center">
              <DollarSign className="w-3.5 h-3.5 text-emerald-400 mr-1" />
              Taxa Administrativa / Pátio
            </span>
          </label>
          <div className="relative">
            <span className="absolute left-3 top-2.5 text-xs text-slate-500 font-mono">R$</span>
            <input
              type="number"
              step="50"
              value={tacticalParams.taxaAdministrativa}
              onChange={(e) => handleChange('taxaAdministrativa', e.target.value)}
              placeholder="0,00"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-sm font-mono font-bold text-white focus:outline-none focus:border-emerald-400"
            />
          </div>
          <p className="text-[11px] text-slate-500">Despesas de pátio previstas no edital</p>
        </div>

        {/* 4. Guincho / Deslocamento (R$) */}
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800/80 focus-within:border-emerald-500/50 transition-all space-y-1.5">
          <label className="font-semibold text-slate-200 text-xs flex items-center justify-between">
            <span className="flex items-center">
              <Truck className="w-3.5 h-3.5 text-emerald-400 mr-1" />
              Guincho / Transporte
            </span>
          </label>
          <div className="relative">
            <span className="absolute left-3 top-2.5 text-xs text-slate-500 font-mono">R$</span>
            <input
              type="number"
              step="50"
              value={tacticalParams.guincho}
              onChange={(e) => handleChange('guincho', e.target.value)}
              placeholder="0,00"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-sm font-mono font-bold text-white focus:outline-none focus:border-emerald-400"
            />
          </div>
          <p className="text-[11px] text-slate-500">Custo de reboque do pátio até sua oficina</p>
        </div>

        {/* 5. Mecânica / Funilaria Estimada (R$) */}
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800/80 focus-within:border-emerald-500/50 transition-all space-y-1.5">
          <label className="font-semibold text-slate-200 text-xs flex items-center justify-between">
            <span className="flex items-center">
              <Wrench className="w-3.5 h-3.5 text-emerald-400 mr-1" />
              Mecânica / Funilaria / Pintura
            </span>
          </label>
          <div className="relative">
            <span className="absolute left-3 top-2.5 text-xs text-slate-500 font-mono">R$</span>
            <input
              type="number"
              step="100"
              value={tacticalParams.mecanica}
              onChange={(e) => handleChange('mecanica', e.target.value)}
              placeholder="0,00"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-sm font-mono font-bold text-white focus:outline-none focus:border-emerald-400"
            />
          </div>
          <p className="text-[11px] text-slate-500">Estimativa para reparos, peças, pneus e polimento</p>
        </div>

        {/* 6. Documentação / Débitos (R$) */}
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800/80 focus-within:border-emerald-500/50 transition-all space-y-1.5">
          <label className="font-semibold text-slate-200 text-xs flex items-center justify-between">
            <span className="flex items-center">
              <FileText className="w-3.5 h-3.5 text-emerald-400 mr-1" />
              Documentação / Transferência / Débitos
            </span>
          </label>
          <div className="relative">
            <span className="absolute left-3 top-2.5 text-xs text-slate-500 font-mono">R$</span>
            <input
              type="number"
              step="50"
              value={tacticalParams.documentacao}
              onChange={(e) => handleChange('documentacao', e.target.value)}
              placeholder="0,00"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-sm font-mono font-bold text-white focus:outline-none focus:border-emerald-400"
            />
          </div>
          <p className="text-[11px] text-slate-500">Taxas DETRAN, vistorias, multas e emplacamento</p>
        </div>

      </div>

      {/* 7. Lucro Líquido Desejado (Destaque) */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-emerald-500/30 space-y-2">
        <div className="flex justify-between items-center">
          <label className="font-bold text-sm text-emerald-300 flex items-center">
            <TrendingUp className="w-4 h-4 text-emerald-400 mr-2" />
            Lucro Líquido Desejado (R$)
          </label>
          <span className="text-xs text-slate-400">Sua margem de ganho limpo</span>
        </div>
        
        <div className="relative">
          <span className="absolute left-4 top-3 text-sm text-emerald-400 font-mono font-bold">R$</span>
          <input
            type="number"
            step="500"
            value={tacticalParams.lucroDesejado}
            onChange={(e) => handleChange('lucroDesejado', e.target.value)}
            placeholder="0,00"
            className="w-full bg-slate-950 border border-emerald-500/40 rounded-xl pl-12 pr-4 py-2.5 text-base font-mono font-extrabold text-white focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
          />
        </div>
      </div>

    </div>
  );
}

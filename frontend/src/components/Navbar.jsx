import React from 'react';
import { Gavel, ShieldCheck, Zap, Activity } from 'lucide-react';

export default function Navbar({ isBackendOnline }) {
  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logo */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Gavel className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-xl tracking-tight text-white">
                Lance<span className="text-emerald-400">Certo</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Tático
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">Calculadora Estratégica para Leilão de Veículos</p>
          </div>
        </div>

        {/* Right status & badges */}
        <div className="flex items-center space-x-4">
          <div className="hidden md:flex items-center space-x-2 text-xs text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>FIPE Oficial (Brasil API)</span>
          </div>

          <div className="flex items-center space-x-2 text-xs px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
            <span className={`w-2.5 h-2.5 rounded-full ${isBackendOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span>
            <span className="text-slate-300 hidden sm:inline">Backend:</span>
            <span className={isBackendOnline ? 'text-emerald-400 font-medium' : 'text-amber-400 font-medium'}>
              {isBackendOnline ? 'Online' : 'Conectando...'}
            </span>
          </div>
        </div>

      </div>
    </header>
  );
}

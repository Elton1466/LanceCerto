import React from 'react';
import { Gavel } from 'lucide-react';

export default function Navbar({ isBackendOnline }) {
  return (
    <header className="sticky top-0 z-40 bg-slate-900 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        
        {/* Brand / Logo (Limpo, sem tag Fintech) */}
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-slate-950 font-black shadow-sm">
            <Gavel className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-lg tracking-tight text-white">
            Lance<span className="text-emerald-400">Certo</span>
          </span>
        </div>

        {/* Backend Status Indicator */}
        <div className="flex items-center space-x-2 bg-slate-800/80 px-2.5 py-1 rounded-full border border-slate-700 text-xs">
          <span className={`w-2 h-2 rounded-full ${isBackendOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span>
          <span className="text-slate-300 font-medium text-[11px]">
            {isBackendOnline ? 'API Conectada' : 'Conectando...'}
          </span>
        </div>

      </div>
    </header>
  );
}

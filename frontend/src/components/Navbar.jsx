import React from 'react';
import { Gavel } from 'lucide-react';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 bg-[#1a2129] text-white border-b border-[#262e38]">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* Brand / Logo */}
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-[#222832] border border-[#262e38] flex items-center justify-center text-white font-bold">
            <Gavel className="w-5 h-5 text-white" strokeWidth={1.5} />
          </div>
          <div>
            <span className="font-bold text-lg tracking-[0.5px] uppercase text-white block leading-none">
              Lance<span className="text-[#1c69d4]">Certo</span>
            </span>
            <span className="text-[10px] uppercase font-bold text-[#bbbbbb] tracking-[1.5px] block mt-0.5">
              Calculadora Tática de Leilão
            </span>
          </div>
        </div>

      </div>
    </header>
  );
}

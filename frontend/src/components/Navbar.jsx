import React from 'react';
import { Gavel } from 'lucide-react';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 bg-[#222832] text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        
        {/* Brand / Logo */}
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-slate-950 font-black shadow-sm">
            <Gavel className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-lg tracking-tight text-white">
            Lance<span className="text-emerald-400">Certo</span>
          </span>
        </div>

      </div>
    </header>
  );
}

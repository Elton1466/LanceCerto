import React from 'react';
import { Gavel, Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from './ThemeProvider';

export default function Navbar() {
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    if (theme === 'light') {
      setTheme('dark');
    } else if (theme === 'dark') {
      setTheme('system');
    } else {
      setTheme('light');
    }
  };

  const renderThemeIcon = () => {
    if (theme === 'light') return <Sun className="w-4 h-4 text-amber-400" strokeWidth={1.5} />;
    if (theme === 'dark') return <Moon className="w-4 h-4 text-blue-400" strokeWidth={1.5} />;
    return <Monitor className="w-4 h-4 text-[#bbbbbb]" strokeWidth={1.5} />;
  };

  const getThemeTitle = () => {
    if (theme === 'light') return 'Modo Claro (clique para Escuro)';
    if (theme === 'dark') return 'Modo Escuro (clique para Sistema)';
    return 'Tema do Sistema (clique para Claro)';
  };

  return (
    <header className="sticky top-0 z-40 bg-[#1a2129] text-white border-b border-[#262e38] transition-colors duration-300">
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

        {/* Theme Toggle Button */}
        <button
          type="button"
          onClick={toggleTheme}
          title={getThemeTitle()}
          className="p-2.5 rounded-xl bg-[#222832] hover:bg-[#2c3440] border border-[#262e38] text-white transition-all flex items-center space-x-2 text-xs font-bold uppercase tracking-[0.5px] active:scale-95"
        >
          {renderThemeIcon()}
          <span className="hidden sm:inline text-[11px] text-[#bbbbbb] font-normal">
            {theme === 'light' ? 'Claro' : theme === 'dark' ? 'Escuro' : 'Auto'}
          </span>
        </button>

      </div>
    </header>
  );
}

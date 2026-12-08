import React from 'react';
import { Gavel, Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from './ThemeProvider';

export default function Navbar({ isBackendOnline = false }) {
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
    if (theme === 'dark') return <Moon className="w-4 h-4 text-[#0A84FF]" strokeWidth={1.5} />;
    return <Monitor className="w-4 h-4 text-[#8E8E93]" strokeWidth={1.5} />;
  };

  const getThemeTitle = () => {
    if (theme === 'light') return 'Modo Claro (clique para Escuro)';
    if (theme === 'dark') return 'Modo Escuro (clique para Sistema)';
    return 'Tema do Sistema (clique para Claro)';
  };

  return (
    <header className="sticky top-0 z-40 bg-surface/90 dark:bg-[#1C1C1E]/90 backdrop-blur-md text-text-main dark:text-white border-b border-hairline dark:border-[#38383A] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* Brand / Logo */}
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-full bg-[#0A84FF] flex items-center justify-center text-white font-bold shadow-xs">
            <Gavel className="w-5 h-5 text-white" strokeWidth={2} />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight uppercase text-text-main dark:text-white block leading-none">
              Lance<span className="text-[#0A84FF]">Certo</span>
            </span>
            <span className="text-[10px] uppercase font-semibold text-muted dark:text-[#8E8E93] tracking-wider block mt-0.5">
              Calculadora Tática de Leilão
            </span>
          </div>
        </div>

        {/* Right Controls: API Status & Theme Toggle */}
        <div className="flex items-center space-x-2.5 shrink-0">
          <div
            className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-surface-soft dark:bg-[#2C2C2E] text-[11px] font-semibold tracking-wide text-muted dark:text-[#8E8E93]"
            title={isBackendOnline ? 'API conectada e operacional' : 'Conectando à API...'}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isBackendOnline ? 'bg-[#30D158]' : 'bg-amber-400 animate-pulse'
              }`}
            />
            <span>{isBackendOnline ? 'API Online' : 'Conectando'}</span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            title={getThemeTitle()}
            className="p-2.5 rounded-full bg-surface-soft dark:bg-[#2C2C2E] hover:bg-slate-200 dark:hover:bg-[#3A3A3C] text-text-main dark:text-white transition-all flex items-center space-x-2 text-xs font-bold uppercase tracking-wide active:scale-90 shrink-0"
          >
            {renderThemeIcon()}
            <span className="hidden sm:inline text-[11px] text-muted dark:text-[#8E8E93] font-normal">
              {theme === 'light' ? 'Claro' : theme === 'dark' ? 'Escuro' : 'Auto'}
            </span>
          </button>
        </div>

      </div>
    </header>
  );
}

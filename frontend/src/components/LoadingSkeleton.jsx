import React from 'react';
import { Loader2, Sparkles, Shield, Calculator, Car } from 'lucide-react';

export default function LoadingSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
      
      {/* Loading Status Indicator */}
      <div className="flex items-center justify-center space-x-3 mb-8 p-4 rounded-xl bg-slate-900/60 border border-emerald-500/20 max-w-md mx-auto">
        <Loader2 className="w-5 h-5 text-emerald-400 animate-spin" />
        <span className="text-sm font-medium text-emerald-300">
          Raspando dados do Freitas & buscando FIPE...
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column Skeleton (Vehicle Card) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
            {/* Image Placeholder */}
            <div className="w-full h-64 bg-slate-800/60 rounded-xl flex items-center justify-center text-slate-700">
              <Car className="w-12 h-12 animate-pulse text-slate-600" />
            </div>
            {/* Title Placeholder */}
            <div className="h-7 bg-slate-800 rounded-md w-3/4"></div>
            <div className="h-4 bg-slate-800/70 rounded-md w-1/2"></div>
            
            {/* Specs Grid Placeholder */}
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-800/80">
              <div className="h-12 bg-slate-800/50 rounded-lg"></div>
              <div className="h-12 bg-slate-800/50 rounded-lg"></div>
              <div className="h-12 bg-slate-800/50 rounded-lg"></div>
              <div className="h-12 bg-slate-800/50 rounded-lg"></div>
            </div>
          </div>
        </div>

        {/* Right Column Skeleton (Calculator) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Fipe Card Skeleton */}
          <div className="glass-panel rounded-2xl p-6 border border-slate-800 flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-4 bg-slate-800 rounded w-24"></div>
              <div className="h-8 bg-slate-800 rounded w-48"></div>
            </div>
            <div className="h-10 bg-slate-800 rounded-xl w-32"></div>
          </div>

          {/* Calculator Inputs Skeleton */}
          <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-6">
            <div className="h-6 bg-slate-800 rounded w-1/3"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-16 bg-slate-800/50 rounded-xl"></div>
              ))}
            </div>
            <div className="h-28 bg-emerald-950/20 border border-emerald-900/30 rounded-2xl"></div>
          </div>
        </div>

      </div>
    </div>
  );
}

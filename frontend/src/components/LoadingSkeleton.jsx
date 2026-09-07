import React from 'react';
import { Loader2, Car } from 'lucide-react';

export default function LoadingSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse space-y-6">
      
      {/* Loading Status Indicator */}
      <div className="flex items-center justify-center space-x-3 p-4 rounded-xl bg-surface dark:bg-[#1a2129] border border-primary/30 dark:border-primary/40 shadow-[0_16px_20px_0_rgba(0,0,0,0.04)] max-w-md mx-auto">
        <Loader2 className="w-5 h-5 text-primary dark:text-[#60a5fa] animate-spin" strokeWidth={1.5} />
        <span className="text-xs font-bold uppercase tracking-[0.5px] text-text-main dark:text-[#f4f4f5]">
          Extraindo Lote & Consultando FIPE...
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column Skeleton (Vehicle Card) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-surface dark:bg-[#1a2129] border border-hairline dark:border-[#262e38] rounded-xl p-5 space-y-4 shadow-[0_16px_20px_0_rgba(0,0,0,0.04)]">
            {/* Header Badge Skeleton */}
            <div className="flex justify-between items-center">
              <div className="h-6 w-24 bg-slate-200 dark:bg-[#222832] rounded-lg"></div>
              <div className="h-4 w-16 bg-slate-200 dark:bg-[#222832] rounded-lg"></div>
            </div>
            <div className="h-7 w-3/4 bg-slate-200 dark:bg-[#222832] rounded-lg"></div>
            
            {/* Lance Banner Placeholder */}
            <div className="h-12 bg-slate-200 dark:bg-[#222832] rounded-xl"></div>

            {/* Image Placeholder */}
            <div className="w-full aspect-video bg-slate-200 dark:bg-[#222832] rounded-xl flex items-center justify-center">
              <Car className="w-12 h-12 text-slate-400 dark:text-[#6b6b6b] animate-pulse" strokeWidth={1.5} />
            </div>

            {/* Specs Grid Placeholder */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
              <div className="h-14 bg-slate-200 dark:bg-[#222832] rounded-xl"></div>
              <div className="h-14 bg-slate-200 dark:bg-[#222832] rounded-xl"></div>
              <div className="h-14 bg-slate-200 dark:bg-[#222832] rounded-xl"></div>
              <div className="h-14 bg-slate-200 dark:bg-[#222832] rounded-xl"></div>
            </div>
          </div>
        </div>

        {/* Right Column Skeleton (Calculator & FIPE) */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Fipe Card Skeleton */}
          <div className="bg-surface dark:bg-[#1a2129] border border-hairline dark:border-[#262e38] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_16px_20px_0_rgba(0,0,0,0.04)]">
            <div className="space-y-2">
              <div className="h-3 w-28 bg-slate-200 dark:bg-[#222832] rounded-md"></div>
              <div className="h-6 w-48 bg-slate-200 dark:bg-[#222832] rounded-lg"></div>
              <div className="h-3 w-20 bg-slate-200 dark:bg-[#222832] rounded-md"></div>
            </div>
            <div className="h-10 w-32 bg-slate-200 dark:bg-[#222832] rounded-xl"></div>
          </div>

          {/* Metrics Breakdown Grid Skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="h-20 bg-surface dark:bg-[#1a2129] border border-hairline dark:border-[#262e38] rounded-xl p-3.5 space-y-2">
              <div className="h-3 w-20 bg-slate-200 dark:bg-[#222832] rounded-md"></div>
              <div className="h-6 w-28 bg-slate-200 dark:bg-[#222832] rounded-lg"></div>
            </div>
            <div className="h-20 bg-surface dark:bg-[#1a2129] border border-hairline dark:border-[#262e38] rounded-xl p-3.5 space-y-2">
              <div className="h-3 w-20 bg-slate-200 dark:bg-[#222832] rounded-md"></div>
              <div className="h-6 w-28 bg-slate-200 dark:bg-[#222832] rounded-lg"></div>
            </div>
            <div className="h-20 bg-surface dark:bg-[#1a2129] border border-hairline dark:border-[#262e38] rounded-xl p-3.5 space-y-2">
              <div className="h-3 w-20 bg-slate-200 dark:bg-[#222832] rounded-md"></div>
              <div className="h-6 w-28 bg-slate-200 dark:bg-[#222832] rounded-lg"></div>
            </div>
          </div>

          {/* Tactical Calculator Inputs Skeleton */}
          <div className="bg-surface dark:bg-[#1a2129] border border-hairline dark:border-[#262e38] rounded-xl p-5 space-y-4 shadow-[0_16px_20px_0_rgba(0,0,0,0.04)]">
            <div className="h-5 w-48 bg-slate-200 dark:bg-[#222832] rounded-lg"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="h-24 bg-slate-200 dark:bg-[#222832] rounded-xl col-span-1 md:col-span-2"></div>
              <div className="h-20 bg-slate-200 dark:bg-[#222832] rounded-xl"></div>
              <div className="h-20 bg-slate-200 dark:bg-[#222832] rounded-xl"></div>
              <div className="h-20 bg-slate-200 dark:bg-[#222832] rounded-xl"></div>
              <div className="h-20 bg-slate-200 dark:bg-[#222832] rounded-xl"></div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

import React from 'react';
import { Loader2, Car } from 'lucide-react';

export default function LoadingSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
      
      {/* Loading Status Indicator */}
      <div className="flex items-center justify-center space-x-3 mb-8 p-4 rounded-none bg-[#1a2129] border border-[#1c69d4] max-w-md mx-auto">
        <Loader2 className="w-5 h-5 text-[#1c69d4] animate-spin" strokeWidth={1.5} />
        <span className="text-xs font-bold uppercase tracking-[0.5px] text-white">
          Extraindo Lote & Consultando FIPE...
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column Skeleton (Vehicle Card) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-none p-6 border border-[#e6e6e6] space-y-4">
            {/* Image Placeholder */}
            <div className="w-full h-64 bg-[#fafafa] border border-[#e6e6e6] rounded-none flex items-center justify-center text-[#9a9a9a]">
              <Car className="w-12 h-12 animate-pulse text-[#222832]" strokeWidth={1.5} />
            </div>
            {/* Title Placeholder */}
            <div className="h-7 bg-[#ebebeb] rounded-none w-3/4"></div>
            <div className="h-4 bg-[#ebebeb] rounded-none w-1/2"></div>
            
            {/* Specs Grid Placeholder */}
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#e6e6e6]">
              <div className="h-12 bg-[#fafafa] border border-[#e6e6e6] rounded-none"></div>
              <div className="h-12 bg-[#fafafa] border border-[#e6e6e6] rounded-none"></div>
              <div className="h-12 bg-[#fafafa] border border-[#e6e6e6] rounded-none"></div>
              <div className="h-12 bg-[#fafafa] border border-[#e6e6e6] rounded-none"></div>
            </div>
          </div>
        </div>

        {/* Right Column Skeleton (Calculator) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Fipe Card Skeleton */}
          <div className="bg-white rounded-none p-6 border border-[#e6e6e6] flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-4 bg-[#ebebeb] rounded-none w-24"></div>
              <div className="h-8 bg-[#ebebeb] rounded-none w-48"></div>
            </div>
            <div className="h-10 bg-[#ebebeb] rounded-none w-32"></div>
          </div>

          {/* Calculator Inputs Skeleton */}
          <div className="bg-white rounded-none p-6 border border-[#e6e6e6] space-y-6">
            <div className="h-6 bg-[#ebebeb] rounded-none w-1/3"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-16 bg-[#fafafa] border border-[#e6e6e6] rounded-none"></div>
              ))}
            </div>
            <div className="h-28 bg-[#1c69d4]/5 border border-[#1c69d4]/30 rounded-none"></div>
          </div>
        </div>

      </div>
    </div>
  );
}

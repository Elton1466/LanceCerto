import React, { useState } from 'react';
import { 
  Car, Calendar, Fuel, Palette, MapPin, 
  Building2, ChevronDown, ChevronUp, AlertTriangle, FileText, Gavel
} from 'lucide-react';

export default function VehicleCard({ veiculo }) {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [showObs, setShowObs] = useState(false);

  if (!veiculo) return null;

  const currentPhoto = veiculo.fotos && veiculo.fotos.length > 0
    ? veiculo.fotos[selectedPhotoIndex]
    : veiculo.imagem_principal;

  const hasTags = veiculo.tags_condicao && veiculo.tags_condicao.length > 0;
  const hasRealLance = Boolean(veiculo.lance_atual_formatado && veiculo.lance_atual_formatado !== 'A definir');

  return (
    <div className="bg-surface dark:bg-[#1a2129] text-text-main dark:text-[#f4f4f5] rounded-xl shadow-[0_16px_20px_0_rgba(0,0,0,0.04)] p-4 sm:p-5 space-y-4 border border-hairline dark:border-[#262e38] transition-colors duration-300">
      
      {/* Top Title & Lote Badge */}
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-[#262e38]">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2 py-0.5 rounded-lg bg-[#222832] dark:bg-[#2c3440] text-white font-mono text-xs font-bold uppercase tracking-[0.5px]">
              Lote {veiculo.lote_numero || 'N/A'}
            </span>
            {veiculo.leilao_id && (
              <span className="text-xs text-muted dark:text-[#a1a1aa] font-normal uppercase tracking-[0.5px]">
                Leilão #{veiculo.leilao_id}
              </span>
            )}
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-text-main dark:text-[#f4f4f5] uppercase tracking-tight mt-1.5 leading-snug">
            {veiculo.marca_extraida || ''} <span className="text-[#1c69d4] dark:text-[#60a5fa]">{veiculo.modelo_extraido || veiculo.titulo_bruto}</span>
          </h2>
        </div>
      </div>

      {/* Lance Atual Banner - justify-start gap-3 */}
      <div className={`p-3.5 rounded-xl flex items-center justify-start gap-3 transition-all ${
        hasRealLance
          ? 'bg-[#1c69d4]/10 dark:bg-[#1c69d4]/20 text-[#1c69d4] dark:text-[#60a5fa]'
          : 'bg-surface-soft dark:bg-[#222832] text-muted dark:text-[#a1a1aa]'
      }`}>
        <span className={`text-xs font-bold uppercase tracking-[0.5px] flex items-center shrink-0 ${
          hasRealLance ? 'text-[#1c69d4] dark:text-[#60a5fa]' : 'text-muted dark:text-[#a1a1aa]'
        }`}>
          <Gavel className={`w-4 h-4 mr-2 shrink-0 ${hasRealLance ? 'text-[#1c69d4] dark:text-[#60a5fa]' : 'text-muted dark:text-[#a1a1aa]'}`} strokeWidth={1.5} />
          Lance Atual no Leiloeiro:
        </span>
        <span className={`text-sm sm:text-base font-mono tabular-nums ${
          hasRealLance ? 'font-bold text-[#1c69d4] dark:text-[#60a5fa] text-base' : 'font-medium text-muted dark:text-[#a1a1aa]'
        }`}>
          {veiculo.lance_atual_formatado || 'A definir'}
        </span>
      </div>

      {/* Main Image 16:9 on Surface Card */}
      <div className="space-y-2">
        <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-surface-soft dark:bg-[#222832]">
          {currentPhoto ? (
            <img 
              src={currentPhoto} 
              alt={veiculo.titulo_bruto}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-muted dark:text-[#9a9a9a]">
              <Car className="w-12 h-12 mb-1 text-[#222832] dark:text-[#f4f4f5]" strokeWidth={1.5} />
              <span className="text-xs font-light">Sem foto disponível</span>
            </div>
          )}

          {veiculo.fotos && veiculo.fotos.length > 1 && (
            <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-lg bg-[#1a2129]/90 text-[11px] font-mono tabular-nums text-white">
              {selectedPhotoIndex + 1} / {veiculo.fotos.length}
            </div>
          )}
        </div>

        {/* Thumbnails */}
        {veiculo.fotos && veiculo.fotos.length > 1 && (
          <div className="flex space-x-2 overflow-x-auto pb-1">
            {veiculo.fotos.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedPhotoIndex(idx)}
                className={`relative w-14 h-10 rounded-lg overflow-hidden shrink-0 border transition-all min-h-[40px] active:scale-95 ${
                  selectedPhotoIndex === idx 
                    ? 'border-[#1c69d4] dark:border-[#60a5fa] border-2' 
                    : 'border-transparent opacity-60'
                }`}
              >
                <img src={img} alt={`Foto ${idx+1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Risk / Condition Tags */}
      {hasTags && (
        <div className="space-y-2">
          <span className="text-[11px] font-bold text-muted dark:text-[#a1a1aa] uppercase tracking-[1.5px] flex items-center">
            <AlertTriangle className="w-3.5 h-3.5 text-[#f59e0b] mr-1.5" strokeWidth={1.5} />
            Condição & Observações Táticas:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {veiculo.tags_condicao.map((tag, idx) => {
              const isDanger = tag.includes('Sinistrado') || tag.includes('Danos') || tag.includes('Air Bag') || tag.includes('Sucata') || tag.includes('Avarias');
              const isSuccess = tag.includes('IPVA') || tag.includes('Recuperável');
              return (
                <span
                  key={idx}
                  className={`text-xs px-2.5 py-1 rounded-lg font-bold uppercase tracking-[0.5px] ${
                    isDanger 
                      ? 'bg-[#dc2626]/10 text-[#dc2626] dark:bg-[#dc2626]/20 dark:text-[#ef4444]' 
                      : isSuccess
                      ? 'bg-[#22c55e]/10 text-[#15803d] dark:bg-[#22c55e]/20 dark:text-[#4ade80]'
                      : 'bg-[#f59e0b]/10 text-[#b45309] dark:bg-[#f59e0b]/20 dark:text-[#fbbf24]'
                  }`}
                >
                  {tag}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Specifications Spec-Cells */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
        <div className="bg-surface-soft dark:bg-[#222832] p-3 rounded-xl transition-colors duration-300">
          <span className="text-[10px] text-muted dark:text-[#a1a1aa] uppercase font-bold tracking-[1px] flex items-center">
            <Calendar className="w-3.5 h-3.5 text-[#222832] dark:text-[#f4f4f5] mr-1" strokeWidth={1.5} /> Fab / Mod
          </span>
          <span className="text-xs sm:text-sm font-bold text-text-main dark:text-[#f4f4f5] font-mono tabular-nums mt-0.5 block">
            {veiculo.ano_fabricacao || '-'}/{veiculo.ano_modelo || '-'}
          </span>
        </div>

        <div className="bg-surface-soft dark:bg-[#222832] p-3 rounded-xl transition-colors duration-300">
          <span className="text-[10px] text-muted dark:text-[#a1a1aa] uppercase font-bold tracking-[1px] flex items-center">
            <FileText className="w-3.5 h-3.5 text-[#222832] dark:text-[#f4f4f5] mr-1" strokeWidth={1.5} /> Placa
          </span>
          <span className="text-xs sm:text-sm font-bold text-text-main dark:text-[#f4f4f5] font-mono truncate block mt-0.5">
            {veiculo.placa || 'Sem placa'}
          </span>
        </div>

        <div className="bg-surface-soft dark:bg-[#222832] p-3 rounded-xl transition-colors duration-300">
          <span className="text-[10px] text-muted dark:text-[#a1a1aa] uppercase font-bold tracking-[1px] flex items-center">
            <Fuel className="w-3.5 h-3.5 text-[#222832] dark:text-[#f4f4f5] mr-1" strokeWidth={1.5} /> Combustível
          </span>
          <span className="text-xs sm:text-sm font-bold text-text-main dark:text-[#f4f4f5] truncate block mt-0.5">
            {veiculo.combustivel || 'Flex'}
          </span>
        </div>

        <div className="bg-surface-soft dark:bg-[#222832] p-3 rounded-xl transition-colors duration-300">
          <span className="text-[10px] text-muted dark:text-[#a1a1aa] uppercase font-bold tracking-[1px] flex items-center">
            <Palette className="w-3.5 h-3.5 text-[#222832] dark:text-[#f4f4f5] mr-1" strokeWidth={1.5} /> Cor
          </span>
          <span className="text-xs sm:text-sm font-bold text-text-main dark:text-[#f4f4f5] truncate block mt-0.5">
            {veiculo.cor || '-'}
          </span>
        </div>
      </div>

      {/* Additional details */}
      {(veiculo.local_leilao || veiculo.comitente) && (
        <div className="text-xs text-muted dark:text-[#a1a1aa] space-y-1.5 pt-3 border-t border-slate-100 dark:border-[#262e38] font-light">
          {veiculo.local_leilao && (
            <p className="flex items-center">
              <MapPin className="w-3.5 h-3.5 text-[#222832] dark:text-[#f4f4f5] mr-1.5 shrink-0" strokeWidth={1.5} />
              <span>{veiculo.local_leilao}</span>
            </p>
          )}
          {veiculo.comitente && (
            <p className="flex items-center">
              <Building2 className="w-3.5 h-3.5 text-[#222832] dark:text-[#f4f4f5] mr-1.5 shrink-0" strokeWidth={1.5} />
              <span>Comitente: <strong className="text-text-main dark:text-[#f4f4f5] font-bold">{veiculo.comitente}</strong></span>
            </p>
          )}
        </div>
      )}

      {/* Auctioneer Observations Accordion */}
      {veiculo.observacoes && (
        <div className="border-t border-slate-100 dark:border-[#262e38] pt-2">
          <button
            type="button"
            onClick={() => setShowObs(!showObs)}
            className="w-full min-h-[44px] flex items-center justify-between text-xs font-bold uppercase tracking-[0.5px] text-[#262626] dark:text-[#f4f4f5] hover:text-[#1c69d4] dark:hover:text-[#60a5fa] transition-colors"
          >
            <span>Observações e edital do leiloeiro</span>
            {showObs ? <ChevronUp className="w-4 h-4 text-[#222832] dark:text-[#f4f4f5]" strokeWidth={1.5} /> : <ChevronDown className="w-4 h-4 text-[#222832] dark:text-[#f4f4f5]" strokeWidth={1.5} />}
          </button>
          
          {showObs && (
            <div className="mt-2 p-3 rounded-xl bg-gray-50 dark:bg-[#1a1f26] border border-slate-200/50 dark:border-[#262e38] text-xs text-gray-700 dark:text-gray-300 font-light leading-relaxed max-h-40 overflow-y-auto">
              {veiculo.observacoes}
            </div>
          )}
        </div>
      )}

    </div>
  );
}

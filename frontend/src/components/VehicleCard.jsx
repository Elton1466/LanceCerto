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
    <div className="bg-surface dark:bg-[#1C1C1E] text-text-main dark:text-white rounded-3xl p-5 space-y-4 border border-hairline dark:border-[#38383A] transition-colors duration-300 shadow-sm">
      
      {/* Top Title & Lote Badge */}
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-[#38383A]">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-3 py-0.5 rounded-full bg-surface-soft dark:bg-[#2C2C2E] text-text-main dark:text-white font-mono text-xs font-bold uppercase tracking-wide">
              Lote {veiculo.lote_numero || 'N/A'}
            </span>
            {veiculo.leilao_id && (
              <span className="text-xs text-muted dark:text-[#8E8E93] font-normal uppercase tracking-wide">
                Leilão #{veiculo.leilao_id}
              </span>
            )}
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-text-main dark:text-white uppercase tracking-tight mt-1.5 leading-snug">
            {veiculo.marca_extraida || ''} <span className="text-primary dark:text-[#0A84FF]">{veiculo.modelo_extraido || veiculo.titulo_bruto}</span>
          </h2>
        </div>
      </div>

      {/* Lance Atual Banner */}
      <div className={`p-3.5 rounded-2xl flex items-center justify-start gap-3 transition-all ${
        hasRealLance
          ? 'bg-primary/10 dark:bg-[#0A84FF]/15 text-primary dark:text-[#0A84FF]'
          : 'bg-surface-soft dark:bg-[#2C2C2E] text-muted dark:text-[#8E8E93]'
      }`}>
        <span className={`text-xs font-bold uppercase tracking-wide flex items-center shrink-0 ${
          hasRealLance ? 'text-primary dark:text-[#0A84FF]' : 'text-muted dark:text-[#8E8E93]'
        }`}>
          <Gavel className={`w-4 h-4 mr-2 shrink-0 ${hasRealLance ? 'text-primary dark:text-[#0A84FF]' : 'text-muted dark:text-[#8E8E93]'}`} strokeWidth={1.5} />
          Lance Atual no Leiloeiro:
        </span>
        <span className={`text-sm sm:text-base font-mono tabular-nums ${
          hasRealLance ? 'font-bold text-primary dark:text-[#0A84FF] text-base' : 'font-medium text-muted dark:text-[#8E8E93]'
        }`}>
          {veiculo.lance_atual_formatado || 'A definir'}
        </span>
      </div>

      {/* Main Image 16:9 on Surface Card */}
      <div className="space-y-2">
        <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-surface-soft dark:bg-[#2C2C2E]">
          {currentPhoto ? (
            <img 
              src={currentPhoto} 
              alt={veiculo.titulo_bruto}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-muted dark:text-[#8E8E93]">
              <Car className="w-12 h-12 mb-1 text-muted dark:text-[#8E8E93]" strokeWidth={1.5} />
              <span className="text-xs font-light">Sem foto disponível</span>
            </div>
          )}

          {veiculo.fotos && veiculo.fotos.length > 1 && (
            <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-[#1C1C1E]/80 backdrop-blur-md text-[11px] font-mono tabular-nums text-white">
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
                className={`relative w-14 h-10 rounded-xl overflow-hidden shrink-0 border transition-all min-h-[40px] active:scale-95 ${
                  selectedPhotoIndex === idx 
                    ? 'border-primary dark:border-[#0A84FF] border-2' 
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
          <span className="text-[11px] font-bold text-muted dark:text-[#8E8E93] uppercase tracking-wider flex items-center">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500 mr-1.5" strokeWidth={1.5} />
            Condição & Observações Táticas:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {veiculo.tags_condicao.map((tag, idx) => {
              const isDanger = tag.includes('Sinistrado') || tag.includes('Danos') || tag.includes('Air Bag') || tag.includes('Sucata') || tag.includes('Avarias');
              const isSuccess = tag.includes('IPVA') || tag.includes('Recuperável');
              return (
                <span
                  key={idx}
                  className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wide ${
                    isDanger 
                      ? 'bg-red-500/10 text-red-600 dark:bg-red-500/20 dark:text-[#FF453A]' 
                      : isSuccess
                      ? 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-[#30D158]'
                      : 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-[#FF9F0A]'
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
        <div className="bg-surface-soft dark:bg-[#2C2C2E] p-3 rounded-2xl transition-colors duration-300">
          <span className="text-[10px] text-muted dark:text-[#8E8E93] uppercase font-bold tracking-wider flex items-center">
            <Calendar className="w-3.5 h-3.5 text-text-main dark:text-white mr-1" strokeWidth={1.5} /> Fab / Mod
          </span>
          <span className="text-xs sm:text-sm font-bold text-text-main dark:text-white font-mono tabular-nums mt-0.5 block">
            {veiculo.ano_fabricacao || '-'}/{veiculo.ano_modelo || '-'}
          </span>
        </div>

        <div className="bg-surface-soft dark:bg-[#2C2C2E] p-3 rounded-2xl transition-colors duration-300">
          <span className="text-[10px] text-muted dark:text-[#8E8E93] uppercase font-bold tracking-wider flex items-center">
            <FileText className="w-3.5 h-3.5 text-text-main dark:text-white mr-1" strokeWidth={1.5} /> Placa
          </span>
          <span className="text-xs sm:text-sm font-bold text-text-main dark:text-white font-mono truncate block mt-0.5">
            {veiculo.placa || 'Sem placa'}
          </span>
        </div>

        <div className="bg-surface-soft dark:bg-[#2C2C2E] p-3 rounded-2xl transition-colors duration-300">
          <span className="text-[10px] text-muted dark:text-[#8E8E93] uppercase font-bold tracking-wider flex items-center">
            <Fuel className="w-3.5 h-3.5 text-text-main dark:text-white mr-1" strokeWidth={1.5} /> Combustível
          </span>
          <span className="text-xs sm:text-sm font-bold text-text-main dark:text-white truncate block mt-0.5">
            {veiculo.combustivel || 'Flex'}
          </span>
        </div>

        <div className="bg-surface-soft dark:bg-[#2C2C2E] p-3 rounded-2xl transition-colors duration-300">
          <span className="text-[10px] text-muted dark:text-[#8E8E93] uppercase font-bold tracking-wider flex items-center">
            <Palette className="w-3.5 h-3.5 text-text-main dark:text-white mr-1" strokeWidth={1.5} /> Cor
          </span>
          <span className="text-xs sm:text-sm font-bold text-text-main dark:text-white truncate block mt-0.5">
            {veiculo.cor || '-'}
          </span>
        </div>
      </div>

      {/* Additional details */}
      {(veiculo.local_leilao || veiculo.comitente) && (
        <div className="text-xs text-muted dark:text-[#8E8E93] space-y-1.5 pt-3 border-t border-slate-100 dark:border-[#38383A] font-light">
          {veiculo.local_leilao && (
            <p className="flex items-center">
              <MapPin className="w-3.5 h-3.5 text-text-main dark:text-white mr-1.5 shrink-0" strokeWidth={1.5} />
              <span>{veiculo.local_leilao}</span>
            </p>
          )}
          {veiculo.comitente && (
            <p className="flex items-center">
              <Building2 className="w-3.5 h-3.5 text-text-main dark:text-white mr-1.5 shrink-0" strokeWidth={1.5} />
              <span>Comitente: <strong className="text-text-main dark:text-white font-bold">{veiculo.comitente}</strong></span>
            </p>
          )}
        </div>
      )}

      {/* Auctioneer Observations Accordion */}
      {veiculo.observacoes && (
        <div className="border-t border-slate-100 dark:border-[#38383A] pt-2">
          <button
            type="button"
            onClick={() => setShowObs(!showObs)}
            className="w-full min-h-[44px] flex items-center justify-between text-xs font-bold uppercase tracking-wide text-text-main dark:text-white hover:text-primary dark:hover:text-[#0A84FF] transition-colors"
          >
            <span>Observações e edital do leiloeiro</span>
            {showObs ? <ChevronUp className="w-4 h-4 text-text-main dark:text-white" strokeWidth={1.5} /> : <ChevronDown className="w-4 h-4 text-text-main dark:text-white" strokeWidth={1.5} />}
          </button>
          
          {showObs && (
            <div className="mt-2 p-3.5 rounded-2xl bg-surface-soft dark:bg-[#2C2C2E] text-xs text-text-main dark:text-gray-200 font-light leading-relaxed max-h-40 overflow-y-auto">
              {veiculo.observacoes}
            </div>
          )}
        </div>
      )}

    </div>
  );
}

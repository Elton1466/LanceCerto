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
    <div className="bg-surface rounded-xl shadow-card border border-slate-200/60 p-4 sm:p-5 space-y-4">
      
      {/* Top Title & Lote Badge */}
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2 py-0.5 rounded bg-[#222832] text-white font-mono text-xs font-bold">
              Lote {veiculo.lote_numero || 'N/A'}
            </span>
            {veiculo.leilao_id && (
              <span className="text-xs text-[#5f646c] font-medium">
                Leilão #{veiculo.leilao_id}
              </span>
            )}
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[#222832] tracking-tight mt-1.5 leading-snug">
            {veiculo.marca_extraida || ''} <span className="text-emerald-700">{veiculo.modelo_extraido || veiculo.titulo_bruto}</span>
          </h2>
        </div>
      </div>

      {/* Lance Atual Banner (Condicional) */}
      <div className={`p-3 rounded-xl flex items-center justify-between border transition-all ${
        hasRealLance
          ? 'bg-amber-50 border-amber-300 shadow-xs'
          : 'bg-slate-100/70 border-slate-200/80'
      }`}>
        <span className={`text-xs font-semibold flex items-center ${
          hasRealLance ? 'text-amber-900 font-bold' : 'text-[#5f646c]'
        }`}>
          <Gavel className={`w-4 h-4 mr-1.5 shrink-0 ${hasRealLance ? 'text-amber-600' : 'text-[#5f646c]'}`} />
          Lance Atual no Leiloeiro:
        </span>
        <span className={`text-sm sm:text-base font-mono ${
          hasRealLance ? 'font-black text-amber-950 text-base' : 'font-medium text-[#5f646c]'
        }`}>
          {veiculo.lance_atual_formatado || 'A definir'}
        </span>
      </div>

      {/* Main Image 16:9 aspect ratio */}
      <div className="space-y-2">
        <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
          {currentPhoto ? (
            <img 
              src={currentPhoto} 
              alt={veiculo.titulo_bruto}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
              <Car className="w-12 h-12 mb-1 text-slate-300" />
              <span className="text-xs font-medium">Sem foto disponível</span>
            </div>
          )}

          {veiculo.fotos && veiculo.fotos.length > 1 && (
            <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-[#222832]/80 backdrop-blur-xs text-[11px] font-mono text-white">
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
                className={`relative w-14 h-10 rounded-lg overflow-hidden shrink-0 border-2 transition-all min-h-[40px] ${
                  selectedPhotoIndex === idx 
                    ? 'border-emerald-600 ring-2 ring-emerald-500/30' 
                    : 'border-slate-200 opacity-60'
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
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-[#5f646c] uppercase tracking-wider flex items-center">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 mr-1" />
            Condição & Observações Táticas:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {veiculo.tags_condicao.map((tag, idx) => {
              const isDanger = tag.includes('Sinistrado') || tag.includes('Danos') || tag.includes('Air Bag') || tag.includes('Sucata') || tag.includes('Avarias');
              const isSuccess = tag.includes('IPVA') || tag.includes('Recuperável');
              return (
                <span
                  key={idx}
                  className={`text-xs px-2.5 py-1 rounded-pill font-bold border ${
                    isDanger 
                      ? 'bg-rose-50 border-rose-200 text-rose-800' 
                      : isSuccess
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  {tag}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Specifications Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
          <span className="text-[10px] text-[#5f646c] uppercase font-bold flex items-center">
            <Calendar className="w-3 h-3 text-slate-400 mr-1" /> Fab / Mod
          </span>
          <span className="text-xs sm:text-sm font-bold text-[#222832] font-mono">
            {veiculo.ano_fabricacao || '-'}/{veiculo.ano_modelo || '-'}
          </span>
        </div>

        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
          <span className="text-[10px] text-[#5f646c] uppercase font-bold flex items-center">
            <FileText className="w-3 h-3 text-slate-400 mr-1" /> Placa
          </span>
          <span className="text-xs sm:text-sm font-bold text-[#222832] font-mono truncate block">
            {veiculo.placa || 'Sem placa'}
          </span>
        </div>

        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
          <span className="text-[10px] text-[#5f646c] uppercase font-bold flex items-center">
            <Fuel className="w-3 h-3 text-slate-400 mr-1" /> Combustível
          </span>
          <span className="text-xs sm:text-sm font-bold text-[#222832] truncate block">
            {veiculo.combustivel || 'Flex'}
          </span>
        </div>

        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
          <span className="text-[10px] text-[#5f646c] uppercase font-bold flex items-center">
            <Palette className="w-3 h-3 text-slate-400 mr-1" /> Cor
          </span>
          <span className="text-xs sm:text-sm font-bold text-[#222832] truncate block">
            {veiculo.cor || '-'}
          </span>
        </div>
      </div>

      {/* Additional details */}
      {(veiculo.local_leilao || veiculo.comitente) && (
        <div className="text-xs text-[#5f646c] space-y-1 pt-2 border-t border-slate-200">
          {veiculo.local_leilao && (
            <p className="flex items-center">
              <MapPin className="w-3.5 h-3.5 text-slate-400 mr-1 shrink-0" />
              <span>{veiculo.local_leilao}</span>
            </p>
          )}
          {veiculo.comitente && (
            <p className="flex items-center">
              <Building2 className="w-3.5 h-3.5 text-slate-400 mr-1 shrink-0" />
              <span>Comitente: <strong className="text-[#222832]">{veiculo.comitente}</strong></span>
            </p>
          )}
        </div>
      )}

      {/* Auctioneer Observations Accordion */}
      {veiculo.observacoes && (
        <div className="border-t border-slate-200 pt-2">
          <button
            type="button"
            onClick={() => setShowObs(!showObs)}
            className="w-full min-h-[44px] flex items-center justify-between text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors"
          >
            <span>Observações e edital do leiloeiro</span>
            {showObs ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          
          {showObs && (
            <div className="mt-1 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed max-h-40 overflow-y-auto font-sans">
              {veiculo.observacoes}
            </div>
          )}
        </div>
      )}

    </div>
  );
}

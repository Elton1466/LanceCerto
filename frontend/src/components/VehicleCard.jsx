import React, { useState } from 'react';
import { 
  Car, Calendar, ShieldAlert, Fuel, Palette, MapPin, 
  Building2, ChevronDown, ChevronUp, Image as ImageIcon,
  CheckCircle, AlertTriangle, FileText, Sparkles
} from 'lucide-react';

export default function VehicleCard({ veiculo, onOpenFipeModal }) {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [showObs, setShowObs] = useState(false);

  if (!veiculo) return null;

  const currentPhoto = veiculo.fotos && veiculo.fotos.length > 0
    ? veiculo.fotos[selectedPhotoIndex]
    : veiculo.imagem_principal;

  const hasTags = veiculo.tags_condicao && veiculo.tags_condicao.length > 0;

  return (
    <div className="glass-panel rounded-2xl p-5 sm:p-6 border border-slate-800 shadow-xl space-y-6">
      
      {/* Header with Title & Lot badges */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 font-mono text-xs font-bold border border-emerald-500/20">
              Lote {veiculo.lote_numero || 'N/A'}
            </span>
            {veiculo.leilao_id && (
              <span className="text-xs text-slate-500">
                Leilão #{veiculo.leilao_id}
              </span>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1">
            {veiculo.marca_extraida || ''} <span className="text-emerald-400">{veiculo.modelo_extraido || veiculo.titulo_bruto}</span>
          </h2>
        </div>

        {veiculo.lance_atual_formatado && (
          <div className="text-left sm:text-right bg-slate-900/80 px-3 py-2 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
              Lance Atual / Inicial no Freitas
            </span>
            <span className="text-base font-extrabold text-amber-400">
              {veiculo.lance_atual_formatado}
            </span>
          </div>
        )}
      </div>

      {/* Main Image and Carousel Gallery */}
      <div className="space-y-3">
        <div className="relative w-full h-64 sm:h-80 rounded-xl overflow-hidden bg-slate-900 border border-slate-800 group">
          {currentPhoto ? (
            <img 
              src={currentPhoto} 
              alt={veiculo.titulo_bruto}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-600">
              <Car className="w-16 h-16 mb-2 text-slate-700" />
              <span className="text-xs text-slate-500">Sem foto disponível</span>
            </div>
          )}

          {veiculo.fotos && veiculo.fotos.length > 1 && (
            <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-slate-950/80 backdrop-blur-md text-xs font-mono text-slate-300 border border-slate-700">
              {selectedPhotoIndex + 1} / {veiculo.fotos.length} fotos
            </div>
          )}
        </div>

        {/* Thumbnails list */}
        {veiculo.fotos && veiculo.fotos.length > 1 && (
          <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-thin">
            {veiculo.fotos.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedPhotoIndex(idx)}
                className={`relative w-16 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                  selectedPhotoIndex === idx 
                    ? 'border-emerald-400 ring-2 ring-emerald-500/30 scale-105' 
                    : 'border-slate-800 opacity-60 hover:opacity-100'
                }`}
              >
                <img src={img} alt={`Foto ${idx+1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Condition & Tactical Tags */}
      {hasTags && (
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 mr-1.5" />
            Condição & Observações Táticas Detectadas:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {veiculo.tags_condicao.map((tag, idx) => {
              const isDanger = tag.includes('Sinistrado') || tag.includes('Danos') || tag.includes('Air Bag') || tag.includes('Sucata') || tag.includes('Avarias');
              const isSuccess = tag.includes('IPVA') || tag.includes('Recuperável');
              return (
                <span
                  key={idx}
                  className={`text-xs px-2.5 py-1 rounded-lg font-semibold border flex items-center space-x-1 ${
                    isDanger 
                      ? 'bg-rose-500/10 border-rose-500/30 text-rose-300' 
                      : isSuccess
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                  }`}
                >
                  <span>{tag}</span>
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Specifications Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
        
        <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
          <span className="text-[11px] text-slate-400 flex items-center mb-1">
            <Calendar className="w-3.5 h-3.5 text-emerald-400 mr-1" />
            Ano Fab / Mod
          </span>
          <span className="text-sm font-bold text-white font-mono">
            {veiculo.ano_fabricacao || '-'}/{veiculo.ano_modelo || '-'}
          </span>
        </div>

        <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
          <span className="text-[11px] text-slate-400 flex items-center mb-1">
            <FileText className="w-3.5 h-3.5 text-emerald-400 mr-1" />
            Placa
          </span>
          <span className="text-sm font-bold text-white font-mono">
            {veiculo.placa || 'Não informada'}
          </span>
        </div>

        <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
          <span className="text-[11px] text-slate-400 flex items-center mb-1">
            <Fuel className="w-3.5 h-3.5 text-emerald-400 mr-1" />
            Combustível
          </span>
          <span className="text-sm font-bold text-white">
            {veiculo.combustivel || 'Flex / Gasolina'}
          </span>
        </div>

        <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
          <span className="text-[11px] text-slate-400 flex items-center mb-1">
            <Palette className="w-3.5 h-3.5 text-emerald-400 mr-1" />
            Cor
          </span>
          <span className="text-sm font-bold text-white">
            {veiculo.cor || 'Não informada'}
          </span>
        </div>

      </div>

      {/* Additional details (Local / Comitente) */}
      {(veiculo.local_leilao || veiculo.comitente) && (
        <div className="text-xs text-slate-400 space-y-1.5 pt-2 border-t border-slate-800/60">
          {veiculo.local_leilao && (
            <p className="flex items-center text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-slate-400 mr-1.5 shrink-0" />
              <span>{veiculo.local_leilao}</span>
            </p>
          )}
          {veiculo.comitente && (
            <p className="flex items-center text-slate-300">
              <Building2 className="w-3.5 h-3.5 text-slate-400 mr-1.5 shrink-0" />
              <span>Comitente: <strong className="text-slate-200">{veiculo.comitente}</strong></span>
            </p>
          )}
        </div>
      )}

      {/* Accordion for Full Auctioneer Observations */}
      {veiculo.observacoes && (
        <div className="border-t border-slate-800/80 pt-3">
          <button
            type="button"
            onClick={() => setShowObs(!showObs)}
            className="w-full flex items-center justify-between text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors py-1"
          >
            <span>Ver edital e observações completas do leiloeiro</span>
            {showObs ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          
          {showObs && (
            <div className="mt-2 p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 leading-relaxed max-h-48 overflow-y-auto font-sans">
              {veiculo.observacoes}
            </div>
          )}
        </div>
      )}

    </div>
  );
}

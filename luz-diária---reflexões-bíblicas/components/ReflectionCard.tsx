import React, { useRef } from 'react';
import { ReflectionData, TimeOfDay } from '../types';
import { Share2, Download } from 'lucide-react';

interface ReflectionCardProps {
  imageSrc: string;
  data: ReflectionData;
  timeOfDay: TimeOfDay;
}

export const ReflectionCard: React.FC<ReflectionCardProps> = ({ imageSrc, data, timeOfDay }) => {
  const isMorning = timeOfDay === TimeOfDay.MORNING;
  const cardRef = useRef<HTMLDivElement>(null);

  // A real implementation might use html2canvas or similar to merge text onto image for download.
  // For this demo, we simply simulate the action.
  const handleAction = () => {
    alert("Funcionalidade de salvar/compartilhar seria implementada aqui, unindo o texto à imagem.");
  };

  return (
    <div className="w-full max-w-md mx-auto perspective-1000 animate-fade-in">
      <div 
        ref={cardRef}
        className="relative overflow-hidden rounded-3xl shadow-2xl aspect-[3/4] group"
      >
        {/* Background Image */}
        <img 
          src={imageSrc} 
          alt="Plano de fundo devocional" 
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* Gradient Overlay for readability */}
        <div className={`absolute inset-0 bg-gradient-to-b ${
          isMorning 
            ? 'from-black/30 via-transparent to-black/80' 
            : 'from-black/40 via-black/20 to-black/90'
        }`} />

        {/* Content Container */}
        <div className="absolute inset-0 flex flex-col justify-between p-8 text-white">
          
          {/* Header */}
          <div className="text-center pt-4">
            <h1 className="serif text-4xl font-bold tracking-wide opacity-90 drop-shadow-lg">
              {isMorning ? 'Bom Dia' : 'Boa Noite'}
            </h1>
            <div className="h-1 w-16 bg-white/60 mx-auto mt-4 rounded-full"></div>
          </div>

          {/* Devotional Text */}
          <div className="space-y-6 mb-4">
            <div className="bg-black/30 backdrop-blur-sm p-5 rounded-2xl border border-white/10 shadow-lg">
              <h2 className="text-lg font-semibold text-amber-200 mb-2">{data.title}</h2>
              <p className="serif italic text-lg leading-relaxed text-white/95">
                "{data.verse}"
              </p>
              <p className="text-xs text-right mt-2 text-white/70 uppercase tracking-wider font-bold">
                {data.reference}
              </p>
            </div>

            <div className="space-y-3 drop-shadow-md">
               <p className="text-sm leading-relaxed opacity-90">
                {data.devotional}
              </p>
              <div className={`text-xs font-medium px-3 py-2 rounded-lg border inline-block ${
                isMorning ? 'bg-orange-500/20 border-orange-400/30 text-orange-100' : 'bg-indigo-500/20 border-indigo-400/30 text-indigo-100'
              }`}>
                💡 {data.practicalApplication}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-center gap-4 mt-6">
        <button 
          onClick={handleAction}
          className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white font-medium transition-all border border-white/20"
        >
          <Share2 size={18} /> Compartilhar
        </button>
        <button 
          onClick={handleAction}
          className="flex items-center gap-2 px-6 py-3 bg-white text-slate-900 rounded-full font-bold hover:bg-gray-100 transition-all shadow-lg"
        >
          <Download size={18} /> Salvar
        </button>
      </div>
    </div>
  );
};

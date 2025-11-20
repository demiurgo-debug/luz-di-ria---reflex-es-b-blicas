import React, { useRef, useState, useEffect } from 'react';
import { ReflectionData, TimeOfDay } from '../types';
import { Share2, Download, Loader2, Check } from 'lucide-react';
import * as htmlToImage from 'html-to-image';

interface ReflectionCardProps {
  imageSrc: string;
  data: ReflectionData;
  timeOfDay: TimeOfDay;
}

export const ReflectionCard: React.FC<ReflectionCardProps> = ({ imageSrc, data, timeOfDay }) => {
  const isMorning = timeOfDay === TimeOfDay.MORNING;
  const cardRef = useRef<HTMLDivElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [fontCss, setFontCss] = useState<string>('');

  // Pre-fetch Google Fonts CSS to avoid CORS issues during image generation
  useEffect(() => {
    const loadFonts = async () => {
      try {
        const response = await fetch(
          'https://fonts.googleapis.com/css2?family=Merriweather:ital,wght@0,300;0,400;0,700;1,300&family=Inter:wght@300;400;500;600&display=swap'
        );
        const css = await response.text();
        setFontCss(css);
      } catch (e) {
        console.warn("Could not pre-fetch fonts for screenshot, falling back to system fonts", e);
      }
    };
    loadFonts();
  }, []);

  const generateImageBlob = async () => {
    if (!cardRef.current) return null;
    
    // We use a namespace import (* as htmlToImage) to be safe across different bundlers/CDNs
    return await htmlToImage.toBlob(cardRef.current, {
      quality: 0.95,
      pixelRatio: 2,
      cacheBust: true,
      // Inject the fetched font CSS directly
      fontEmbedCSS: fontCss,
      // Filter out <link> tags to stop the library from trying to fetch them again and failing with CORS
      filter: (node) => {
        return node.tagName !== 'LINK';
      }
    });
  };

  const handleDownload = async () => {
    try {
      setIsProcessing(true);
      const blob = await generateImageBlob();
      if (!blob) throw new Error("Failed to generate image");

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `luz-diaria-${isMorning ? 'bom-dia' : 'boa-noite'}-${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setMessage("Imagem salva!");
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error(error);
      alert("Não foi possível salvar a imagem. Tente novamente.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleShare = async () => {
    try {
      setIsProcessing(true);
      const blob = await generateImageBlob();
      if (!blob) throw new Error("Failed to generate image");

      const file = new File([blob], `luz-diaria.jpg`, { type: 'image/jpeg' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'Luz Diária - Reflexão',
          text: `${data.title}\n\n"${data.verse}"\n\nGerado pelo App Luz Diária`,
          files: [file],
        });
        setMessage("Compartilhado!");
      } else {
        handleDownload(); 
        setMessage("Compartilhamento não suportado, salvando imagem...");
      }
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Error sharing:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto perspective-1000 animate-fade-in pb-8">
      <div 
        ref={cardRef}
        className="relative overflow-hidden rounded-3xl shadow-2xl aspect-[3/4] group bg-black"
      >
        {/* Background Image */}
        <img 
          src={imageSrc} 
          alt="Plano de fundo devocional" 
          className="absolute inset-0 w-full h-full object-cover"
          crossOrigin="anonymous"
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
              <p className="serif italic text-lg leading-relaxed text-white/95 drop-shadow-md">
                "{data.verse}"
              </p>
              <p className="text-xs text-right mt-2 text-white/70 uppercase tracking-wider font-bold">
                {data.reference}
              </p>
            </div>

            <div className="space-y-3 drop-shadow-md">
               <p className="text-sm leading-relaxed opacity-90 font-medium text-white text-shadow-sm">
                {data.devotional}
              </p>
              <div className={`text-xs font-medium px-3 py-2 rounded-lg border inline-block backdrop-blur-md ${
                isMorning ? 'bg-orange-500/30 border-orange-400/40 text-orange-50' : 'bg-indigo-500/30 border-indigo-400/40 text-indigo-50'
              }`}>
                💡 {data.practicalApplication}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col items-center gap-3 mt-6">
        <div className="flex justify-center gap-4 w-full">
          <button 
            onClick={handleShare}
            disabled={isProcessing}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white font-medium transition-all border border-white/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? <Loader2 className="animate-spin" size={18} /> : <Share2 size={18} />} 
            Compartilhar
          </button>
          <button 
            onClick={handleDownload}
            disabled={isProcessing}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-white text-slate-900 rounded-full font-bold hover:bg-gray-100 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? <Loader2 className="animate-spin" size={18} /> : <Download size={18} />} 
            Salvar
          </button>
        </div>
        
        {message && (
          <div className="text-white/90 text-sm font-medium flex items-center gap-2 animate-fade-in bg-black/40 px-3 py-1 rounded-full">
             <Check size={14} /> {message}
          </div>
        )}
      </div>
    </div>
  );
};
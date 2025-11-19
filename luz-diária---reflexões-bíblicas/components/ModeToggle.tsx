import React from 'react';
import { TimeOfDay, AppMode } from '../types';
import { Sun, Moon, Sparkles, Calendar } from 'lucide-react';

interface ModeToggleProps {
  timeOfDay: TimeOfDay;
  setTimeOfDay: (t: TimeOfDay) => void;
  appMode: AppMode;
  setAppMode: (m: AppMode) => void;
  disabled: boolean;
}

export const ModeToggle: React.FC<ModeToggleProps> = ({
  timeOfDay,
  setTimeOfDay,
  appMode,
  setAppMode,
  disabled
}) => {
  const isMorning = timeOfDay === TimeOfDay.MORNING;

  return (
    <div className="flex flex-col gap-4 w-full max-w-md mx-auto z-10 relative">
      {/* Morning / Night Switch */}
      <div className="bg-white/10 backdrop-blur-md p-1 rounded-full flex shadow-lg border border-white/20">
        <button
          disabled={disabled}
          onClick={() => setTimeOfDay(TimeOfDay.MORNING)}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-full transition-all duration-300 ${
            isMorning ? 'bg-white text-orange-600 shadow-sm' : 'text-white hover:bg-white/10'
          }`}
        >
          <Sun size={18} />
          <span className="font-medium text-sm">Bom Dia</span>
        </button>
        <button
          disabled={disabled}
          onClick={() => setTimeOfDay(TimeOfDay.NIGHT)}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-full transition-all duration-300 ${
            !isMorning ? 'bg-slate-800 text-blue-300 shadow-sm' : 'text-white hover:bg-white/10'
          }`}
        >
          <Moon size={18} />
          <span className="font-medium text-sm">Boa Noite</span>
        </button>
      </div>

      {/* Free / Premium Toggle (Concept) */}
      <div className="flex gap-4 justify-center text-xs text-white/80">
        <button 
          disabled={disabled}
          onClick={() => setAppMode(AppMode.DAILY)}
          className={`flex items-center gap-1 px-3 py-1 rounded-full border transition-all ${appMode === AppMode.DAILY ? 'bg-white/20 border-white/40 font-bold text-white' : 'border-transparent hover:bg-white/5'}`}
        >
          <Calendar size={12} />
          <span>Diário (Grátis)</span>
        </button>
        <button 
          disabled={disabled}
          onClick={() => setAppMode(AppMode.CUSTOM)}
          className={`flex items-center gap-1 px-3 py-1 rounded-full border transition-all ${appMode === AppMode.CUSTOM ? 'bg-amber-500/30 border-amber-400 text-amber-200 font-bold' : 'border-transparent hover:bg-white/5'}`}
        >
          <Sparkles size={12} />
          <span>Personalizado (Premium)</span>
        </button>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { TimeOfDay, AppMode, GeneratedContent } from './types';
import { generateDevotionalText, generateDevotionalImage } from './services/geminiService';
import { ModeToggle } from './components/ModeToggle';
import { ReflectionCard } from './components/ReflectionCard';
import { Loader2, Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(TimeOfDay.MORNING);
  const [appMode, setAppMode] = useState<AppMode>(AppMode.DAILY);
  const [customTopic, setCustomTopic] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<GeneratedContent | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isMorning = timeOfDay === TimeOfDay.MORNING;

  const handleTimeChange = (newTime: TimeOfDay) => {
    if (timeOfDay !== newTime) {
      setTimeOfDay(newTime);
      // Clear content when changing time of day to prevent "Morning" text showing on "Night" screen
      setContent(null);
      setError(null);
    }
  };

  const handleGenerate = async () => {
    if (!process.env.API_KEY) {
      setError("Chave de API não configurada.");
      return;
    }

    setLoading(true);
    setError(null);
    setContent(null);

    try {
      // Determine topic based on mode
      const topic = appMode === AppMode.CUSTOM && customTopic.trim() 
        ? customTopic.trim() 
        : undefined;

      // Run prompts in parallel for better UX (speed)
      const [textData, imageBase64] = await Promise.all([
        generateDevotionalText(timeOfDay, topic),
        generateDevotionalImage(timeOfDay, topic)
      ]);

      setContent({ textData, imageBase64 });
    } catch (e) {
      setError("Ocorreu um erro ao gerar sua reflexão. Tente novamente.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Background styling based on time of day
  const bgClass = isMorning
    ? "bg-gradient-to-br from-orange-400 via-rose-400 to-blue-400"
    : "bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-800";

  return (
    <div className={`min-h-screen w-full transition-colors duration-1000 ease-in-out ${bgClass} flex flex-col items-center`}>
      
      {/* Header / Navigation */}
      <header className="w-full p-6 flex flex-col items-center gap-4">
        <h1 className="serif text-2xl md:text-3xl font-bold text-white drop-shadow-md text-center">
          Luz Diária
        </h1>
        <ModeToggle 
          timeOfDay={timeOfDay}
          setTimeOfDay={handleTimeChange}
          appMode={appMode}
          setAppMode={setAppMode}
          disabled={loading}
        />
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-2xl p-4 flex flex-col items-center justify-start pb-20">
        
        {/* Input Section (Only if no content generated yet OR user wants to regenerate) */}
        {!content && !loading && (
          <div className="w-full animate-fade-in mt-8 flex flex-col items-center gap-6">
            
            <div className="text-center text-white space-y-2 mb-4">
              <h2 className="text-xl font-semibold">
                {appMode === AppMode.DAILY ? "Reflexão do Dia" : "Reflexão Personalizada"}
              </h2>
              <p className="text-white/80 text-sm max-w-sm mx-auto">
                {appMode === AppMode.DAILY 
                  ? "Receba uma palavra de ânimo baseada na teologia bíblica para o seu momento."
                  : "Sobre o que você gostaria de ler hoje? (Ex: Ansiedade, Gratidão, Família)"}
              </p>
            </div>

            {appMode === AppMode.CUSTOM && (
              <input
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="Como você está se sentindo?"
                className="w-full max-w-sm px-4 py-3 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 shadow-inner text-center"
              />
            )}

            <button
              onClick={handleGenerate}
              className="group relative inline-flex items-center justify-center px-8 py-3 text-base font-semibold text-indigo-900 transition-all duration-200 bg-white rounded-full hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 shadow-xl hover:scale-105"
            >
              <Sparkles className="w-5 h-5 mr-2 text-indigo-600 group-hover:animate-pulse" />
              {appMode === AppMode.DAILY ? "Receber Palavra" : "Gerar Reflexão"}
            </button>

            {/* Explainer about the "Business Model" idea */}
            <div className="mt-8 p-4 bg-white/5 rounded-lg text-white/60 text-xs max-w-md text-center border border-white/10">
              <p>
                <strong>Modelo de Negócio:</strong> O modo "Diário" pode ser pré-gerado para todos (Free). 
                O modo "Personalizado" gera conteúdo exclusivo para cada usuário (Premium).
              </p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center mt-20 text-white gap-4 animate-pulse">
            <Loader2 className="animate-spin w-10 h-10" />
            <p className="font-medium tracking-wide">Consultando as Escrituras...</p>
            <p className="text-xs opacity-70">Interpretando o texto e criando imagem...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="mt-10 bg-red-500/20 border border-red-500/50 p-6 rounded-xl text-white text-center max-w-sm backdrop-blur-sm">
            <p>{error}</p>
            <button 
              onClick={() => setError(null)}
              className="mt-4 text-sm underline hover:text-red-200"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {/* Result Display */}
        {content && (
          <div className="w-full flex flex-col items-center gap-8 animate-fade-in">
            <ReflectionCard 
              imageSrc={content.imageBase64} 
              data={content.textData} 
              timeOfDay={timeOfDay} 
            />
            
            <button
              onClick={() => setContent(null)}
              className="text-white/70 text-sm hover:text-white underline transition-colors"
            >
              Gerar Nova Reflexão
            </button>
          </div>
        )}

      </main>
    </div>
  );
};

export default App;
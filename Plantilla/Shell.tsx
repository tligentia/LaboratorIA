
import React, { useState, useEffect, useCallback } from 'react';
import { Beaker, HelpCircle, Table2, Microscope, BrainCircuit, BookOpen, Zap } from 'lucide-react';
import { COLORS, validateKey } from './Parameters';
import { Footer } from './Footer';
import { Cookies } from './Cookies';
import { Ajustes } from './Ajustes';
import { Manual } from './Manual';
import { AppMenu } from './AppMenu';

interface ShellProps {
  children: React.ReactNode;
  onCrear?: () => void;
  onMicro?: () => void;
  onDesafio?: () => void;
  onGuia?: () => void;
  userIp?: string | null;
  apiKey: string;
  onApiKeySave: (key: string) => void;
}

export const Shell: React.FC<ShellProps> = ({ 
  children, 
  onCrear, 
  onMicro, 
  onDesafio,
  onGuia,
  userIp,
  apiKey,
  onApiKeySave
}) => {
  const [showAjustes, setShowAjustes] = useState(false);
  const [showCookies, setShowCookies] = useState(false);
  const [showManual, setShowManual] = useState(false);
  const [aiOnline, setAiOnline] = useState(false);

  const initializeSystem = useCallback(async () => {
    const ok = await validateKey(apiKey);
    setAiOnline(ok);
  }, [apiKey]);

  useEffect(() => {
    initializeSystem();
  }, [initializeSystem]);

  return (
    <div className={`min-h-screen ${COLORS.bg} font-sans flex flex-col p-4 md:p-8 animate-in fade-in duration-700`}>
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md mb-8 border-b border-gray-100 pb-6 pt-4 flex justify-between items-center px-2">
        <div className="flex items-center gap-4">
          <div className="bg-red-700 p-3 rounded-2xl text-white shadow-lg shadow-red-700/20 relative">
            <Beaker size={32} />
            <div className={`absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white shadow-sm ${aiOnline ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} title={aiOnline ? 'AI ONLINE' : 'AI OFFLINE'}></div>
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tighter text-gray-900 flex items-center gap-2 uppercase">
              LABORATOR <span className="text-red-700">IA</span>
            </h1>
            <p className="text-[9px] font-mono text-gray-400 uppercase tracking-[0.2em] font-black flex items-center gap-2">
              Simulador Experimental by Tligent
              {aiOnline && <span className="text-green-600 flex items-center gap-0.5"><Zap size={8} fill="currentColor"/> ONLINE</span>}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={onCrear}
            className="flex items-center gap-2 bg-white border border-green-200 text-green-700 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-green-50 transition-all active:scale-95"
          >
            <Table2 size={16} /> Crear
          </button>
          <button 
            onClick={onMicro}
            className="flex items-center gap-2 bg-white border border-teal-200 text-teal-700 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-teal-50 transition-all active:scale-95"
          >
            <Microscope size={16} /> Micro
          </button>
          <button 
            onClick={onDesafio}
            className="flex items-center gap-2 bg-white border border-purple-200 text-purple-700 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-purple-50 transition-all active:scale-95"
          >
            <BrainCircuit size={16} /> Desafío
          </button>
          <button 
            onClick={() => {
              if (onGuia) onGuia();
              else setShowManual(true);
            }}
            className="flex items-center gap-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-900 px-4 py-2 rounded-xl transition-all active:scale-95 group shadow-sm"
          >
            <BookOpen size={18} className="text-gray-400 group-hover:text-red-700 transition-colors" />
            <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">Guía</span>
          </button>
          <AppMenu />
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full flex flex-col items-center">
        {children}
      </main>

      <Footer userIp={userIp || null} onShowCookies={() => setShowCookies(true)} onShowAjustes={() => setShowAjustes(true)} />
      <Ajustes 
        isOpen={showAjustes} 
        onClose={() => setShowAjustes(false)} 
        userIp={userIp || null} 
        apiKey={apiKey}
        onApiKeySave={onApiKeySave}
      />
      <Cookies isOpen={showCookies} onClose={() => setShowCookies(false)} />
      <Manual isOpen={showManual} onClose={() => setShowManual(false)} />
    </div>
  );
};

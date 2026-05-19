import { motion } from 'motion/react';
import { Layers, Activity, Search } from 'lucide-react';
import { useState, useEffect } from 'react';

const PHRASES = [
  "Mapeando o que está viralizando...",
  "Injetando gatilhos de retenção...",
  "Formatando seu roteiro de alta conversão..."
];

export function LoadingScreen() {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % PHRASES.length);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.main 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className="relative z-[100] w-full max-w-md px-8 flex flex-col items-center text-center mx-auto pt-40 pb-40"
    >
      <div className="bg-white/90 backdrop-blur-2xl w-full aspect-square rounded-[3rem] border border-white shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] flex flex-col items-center justify-center p-12 mb-10 relative overflow-hidden">
        
        <div className="relative mb-8">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
            className="w-32 h-32 rounded-full p-[2px] bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888]"
          >
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center shadow-inner">
              <div className="w-20 h-20 rounded-full bg-neutral-900 flex items-center justify-center shadow-xl">
                <Layers size={36} color="white" fill="currentColor" opacity={0.9} />
              </div>
            </div>
          </motion.div>
          
          <div className="absolute -top-3 -right-3 w-12 h-12 bg-white rounded-2xl shadow-xl flex flex-col items-center justify-center border border-neutral-100">
            <Activity size={18} className="text-orange-500" />
            <span className="text-[7px] font-black text-neutral-900 uppercase tracking-widest mt-0.5">Viral</span>
          </div>
          
          <div className="absolute -bottom-2 -left-2 w-12 h-12 bg-white rounded-full shadow-xl flex items-center justify-center border border-neutral-100">
            <Search size={20} className="text-pink-600" strokeWidth={2.5} />
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-xl font-extrabold text-neutral-900 tracking-tight leading-tight min-h-[56px] flex items-center justify-center px-4">
            {PHRASES[phraseIndex]}
          </h1>
          <p className="text-neutral-400 uppercase tracking-[0.2em] text-[9px] font-black">
            IA Neural • Processando
          </p>
        </div>

        <div className="mt-8 w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden p-[1px]">
          <motion.div 
            initial={{ width: "0%" }}
            animate={{ width: "85%" }}
            transition={{ duration: 4.5, ease: "easeOut" }}
            className="h-full bg-gradient-to-r from-orange-400 via-pink-500 to-purple-600 rounded-full"
          />
        </div>
      </div>
    </motion.main>
  );
}

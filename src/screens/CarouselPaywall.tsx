import { useState } from 'react';
import { motion } from 'motion/react';
import { Lock, Zap, ShieldCheck, Sparkles, LayoutGrid } from 'lucide-react';

interface Props {
  key?: string;
  slideCount: number;
  onSlideCountChange: (n: number) => void;
  onUnlock: () => void;
  onCancel: () => void;
}

const SLIDE_OPTIONS = [
  { value: 5, label: '5 slides', desc: 'Rápido' },
  { value: 7, label: '7 slides', desc: 'Padrão' },
  { value: 10, label: '10 slides', desc: 'Completo' },
];

function CensoredBar({ widthClass = 'w-full' }: { widthClass?: string }) {
  return <div className={`h-3 bg-neutral-200 rounded-full ${widthClass} animate-pulse`} />;
}

export function CarouselPaywall({
  slideCount,
  onSlideCountChange,
  onUnlock,
  onCancel,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 backdrop-blur-md"
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="w-full max-w-xl bg-white rounded-t-[2.5rem] shadow-2xl border-t border-white/20 px-6 pb-10 pt-4 max-h-[95vh] overflow-y-auto"
      >
        <div className="w-14 h-1.5 bg-neutral-200 rounded-full mx-auto mb-8" />

        {/* Header */}
        <div className="text-center mb-8 mt-2">
          <div className="flex justify-center mb-5">
            <div className="w-20 h-20 rounded-[1.75rem] bg-black flex items-center justify-center shadow-[0_15px_35px_-10px_rgba(0,0,0,0.5)] relative">
              <LayoutGrid size={36} className="text-white" />
              <div className="absolute -top-3 -right-3 bg-gradient-to-r from-pink-500 to-orange-500 text-white text-[12px] font-black tracking-widest px-3 py-1 rounded-full border-[3px] border-white">
                NOVO
              </div>
            </div>
          </div>
          <h2 className="text-3xl font-black tracking-tight text-neutral-900 mb-2">
            Carrossel <span className="text-transparent bg-clip-text bg-gradient-to-r from-neutral-900 to-neutral-600">X Thread</span>
          </h2>
          <p className="text-neutral-500 text-[15px] font-medium leading-relaxed px-4">
            Transforme seu roteiro em posts prontos para o Instagram, estilo thread do Twitter/X.
          </p>
        </div>

        {/* Preview censurado */}
        <div className="mb-8 rounded-[1.25rem] border border-neutral-200 bg-neutral-50 overflow-hidden shadow-inner">
          {/* Slide 1 preview */}
          <div className="bg-white px-5 py-4 border-b border-neutral-200 relative">
            <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-2 flex items-center gap-1.5">
              <div className="w-6 h-6 rounded-full bg-neutral-200" />
              @seuhandle
            </span>
            <div className="space-y-2 mt-3">
              <CensoredBar />
              <CensoredBar widthClass="w-[75%]" />
            </div>
          </div>

          {/* Demais slides censurados */}
          <div className="relative">
            <div className="px-5 py-5 space-y-4 select-none pointer-events-none opacity-40">
              {['Slide 2', 'Slide 3'].map((label) => (
                <div key={label} className="space-y-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 block">{label}</span>
                  <div className="space-y-2">
                    <CensoredBar />
                    <CensoredBar widthClass="w-[85%]" />
                  </div>
                </div>
              ))}
            </div>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-neutral-50/80 to-neutral-50 pointer-events-none" />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="bg-black/90 rounded-full px-5 py-2.5 flex items-center gap-2 shadow-2xl border border-white/10 backdrop-blur-md">
                <Lock size={15} className="text-white" />
                <span className="text-xs font-bold text-white tracking-wide">Conteudo Bloqueado</span>
              </div>
            </div>
          </div>
        </div>

        {/* Slide count selector */}
        <div className="mb-6">
          <span className="text-[11px] font-black uppercase tracking-widest text-neutral-400 mb-3 block">Quantidade de slides</span>
          <div className="grid grid-cols-3 gap-2">
            {SLIDE_OPTIONS.map((opt) => {
              const isActive = slideCount === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => onSlideCountChange(opt.value)}
                  className={`p-3 rounded-xl text-center transition-all duration-300 border-2 ${
                    isActive
                      ? 'border-neutral-900 bg-neutral-50 shadow-md scale-[1.02]'
                      : 'bg-white border-transparent shadow-sm hover:border-neutral-200'
                  }`}
                >
                  <span className={`font-black text-sm tracking-tight block ${isActive ? 'text-neutral-900' : 'text-neutral-600'}`}>{opt.label}</span>
                  <span className="text-[10px] font-medium text-neutral-400">{opt.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <div className="space-y-4">
          <div className="flex flex-col items-center justify-center gap-0.5 mb-2">
            <span className="text-neutral-400 line-through text-xs font-medium">De R$ 19,90</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-neutral-700 font-semibold text-sm">Por</span>
              <span className="text-4xl font-black text-neutral-900 tracking-tighter">R$4,90</span>
            </div>
          </div>

          <button
            onClick={onUnlock}
            className="w-full bg-black text-white rounded-[1.25rem] py-4.5 px-8 font-extrabold text-[17px] flex items-center justify-center gap-2 shadow-[0_8px_20px_-6px_rgba(0,0,0,0.5)] active:scale-[0.98] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
          >
            <Sparkles size={20} fill="currentColor" className="text-yellow-400" />
            Gerar Carrossel Agora
          </button>

          <button
            onClick={onCancel}
            className="w-full py-2.5 text-neutral-400 hover:text-neutral-900 font-bold text-[13px] active:scale-95 transition-all text-center"
          >
            Voltar ao roteiro
          </button>

          <div className="pt-5 border-t border-neutral-100 mt-2">
            <div className="flex items-center justify-center gap-6">
              <div className="flex items-center gap-1.5 text-neutral-400">
                <ShieldCheck size={16} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Pagamento Seguro</span>
              </div>
              <div className="w-[1px] h-3 bg-neutral-200" />
              <div className="flex items-center gap-1.5 text-neutral-400">
                <Zap size={16} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Acesso Imediato</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

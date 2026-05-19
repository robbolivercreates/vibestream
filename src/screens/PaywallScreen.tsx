import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Zap, Clock, ShieldCheck, Sparkles } from 'lucide-react';
import { Hook } from '../types';

const DEV_PASSWORD = 'vibedev';

interface Props {
  key?: string;
  selectedHook: Hook | null;
  selectedDuration: number;
  onDurationChange: (d: number) => void;
  onUnlock: () => void;
  onCancel: () => void;
}

const DURATIONS = [
  { value: 15, label: '15s', desc: 'Curto & Rápido' },
  { value: 30, label: '30s', desc: 'Padrão Viral' },
  { value: 45, label: '45s', desc: 'Reels Máximo' },
  { value: 60, label: '60s', desc: 'Storytelling' },
  { value: 90, label: '90s', desc: 'Aprofundado' },
];

function CensoredBar({ widthClass = 'w-full' }: { widthClass?: string }) {
  return <div className={`h-3 bg-neutral-200 rounded-full ${widthClass} animate-pulse`} />;
}

export function PaywallScreen({
  selectedHook,
  selectedDuration,
  onDurationChange,
  onUnlock,
  onCancel,
}: Props) {
  const [unlockTaps, setUnlockTaps] = useState(0);
  const [devPassword, setDevPassword] = useState('');
  const [devError, setDevError] = useState(false);
  const tapTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showDevInput = unlockTaps >= 7;

  const handleUnlockTap = () => {
    if (showDevInput) return;
    setUnlockTaps((n) => {
      const next = n + 1;
      if (tapTimeout.current) clearTimeout(tapTimeout.current);
      tapTimeout.current = setTimeout(() => setUnlockTaps(0), 3000);
      return next;
    });
    if (unlockTaps + 1 < 7) onUnlock();
  };

  const handleDevSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (devPassword === DEV_PASSWORD) {
      onUnlock();
    } else {
      setDevError(true);
      setDevPassword('');
      setTimeout(() => setDevError(false), 1500);
    }
  };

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
        <div className="text-center mb-10 mt-2">
          <div className="flex justify-center mb-5">
            <div className="w-20 h-20 rounded-[1.75rem] bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] flex items-center justify-center shadow-[0_15px_35px_-10px_rgba(220,39,67,0.5)] relative">
              <Sparkles size={36} className="text-white" fill="currentColor" />
              <div className="absolute -top-3 -right-3 bg-black text-white text-[12px] font-black tracking-widest px-3 py-1 rounded-full border-[3px] border-white">PRO</div>
            </div>
          </div>
          <h2 className="text-3xl font-black tracking-tight text-neutral-900 mb-2">
            Roteiro <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-orange-500">Viral {selectedDuration}s</span>
          </h2>
          <p className="text-neutral-500 text-[15px] font-medium leading-relaxed px-4">
            Sua super-estrutura de retenção e vendas está pronta para ser desbloqueada.
          </p>
        </div>

        {/* Preview censurado do roteiro */}
        <div className="mb-8 rounded-[1.25rem] border border-neutral-200 bg-neutral-50 overflow-hidden shadow-inner">
          {/* Gancho — visível */}
          <div className="bg-white px-5 py-4 border-b border-neutral-200 relative">
            <span className="text-[10px] font-black uppercase tracking-widest text-green-600 mb-2 flex items-center gap-1">
               HOOK (Aberto)
            </span>
            {selectedHook ? (
              <p className="text-[15px] font-bold text-neutral-900 leading-snug">
                "{selectedHook.content}"
              </p>
            ) : (
              <div className="space-y-2 mt-2">
                <CensoredBar />
                <CensoredBar widthClass="w-[85%]" />
              </div>
            )}
            <div className="absolute top-0 left-0 w-1 h-full bg-green-500" />
          </div>

          {/* Demais blocos — censurados */}
          <div className="relative border-l-4 border-l-transparent">
            <div className="px-5 py-5 space-y-4 select-none pointer-events-none opacity-40">
              {['CORPO (História / Retenção)', 'CALL TO ACTION (Venda)'].map((label) => (
                <div key={label} className="space-y-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 block">{label}</span>
                  <div className="space-y-2">
                    <CensoredBar />
                    <CensoredBar widthClass="w-[90%]" />
                    <CensoredBar widthClass="w-[70%]" />
                  </div>
                </div>
              ))}
            </div>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-neutral-50/80 to-neutral-50 pointer-events-none" />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="bg-black/90 rounded-full px-5 py-2.5 flex items-center gap-2 shadow-2xl border border-white/10 backdrop-blur-md">
                <Lock size={15} className="text-white" />
                <span className="text-xs font-bold text-white tracking-wide">Conteúdo Bloqueado</span>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="space-y-4">
          <div className="flex flex-col items-center justify-center gap-0.5 mb-2">
            <span className="text-neutral-400 line-through text-xs font-medium">De R$ 29,90</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-neutral-700 font-semibold text-sm">Por</span>
              <span className="text-4xl font-black text-neutral-900 tracking-tighter">R$4,90</span>
            </div>
          </div>

          <button
            onClick={handleUnlockTap}
            className="w-full bg-black text-white rounded-[1.25rem] py-4.5 px-8 font-extrabold text-[17px] flex items-center justify-center gap-2 shadow-[0_8px_20px_-6px_rgba(0,0,0,0.5)] active:scale-[0.98] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
          >
            <Zap size={20} fill="currentColor" className="text-yellow-400" />
            Liberar Roteiro Agora
          </button>

          <AnimatePresence>
            {showDevInput && (
              <motion.form
                key="dev-input"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                onSubmit={handleDevSubmit}
                className="flex gap-2"
              >
                <input
                  autoFocus
                  type="password"
                  value={devPassword}
                  onChange={(e) => setDevPassword(e.target.value)}
                  placeholder="senha dev"
                  className={`flex-1 bg-neutral-100 border rounded-xl px-4 py-3 text-sm text-neutral-900 outline-none transition-all ${
                    devError ? 'border-red-500 bg-red-50 text-red-900' : 'border-neutral-200 focus:border-black'
                  }`}
                />
                <button
                  type="submit"
                  className="px-5 py-3 bg-neutral-400 text-white rounded-xl text-sm font-bold active:scale-95 transition-transform"
                >
                  OK
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          <button
            onClick={onCancel}
            className="w-full py-2.5 text-neutral-400 hover:text-neutral-900 font-bold text-[13px] active:scale-95 transition-all text-center"
          >
            Pular e perder essa chance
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

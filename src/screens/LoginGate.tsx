import { motion } from 'motion/react';
import { ArrowRight, Lock } from 'lucide-react';
import { signInWithGoogle } from '../firebase';

interface Props {
  key?: string;
  onLogin: () => void;
  onDismiss: () => void;
}

export function LoginGate({ onLogin, onDismiss }: Props) {
  const handleLogin = async () => {
    try {
      await signInWithGoogle();
      onLogin();
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') return;
      console.error('Login failed', error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 backdrop-blur-md"
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 220 }}
        className="w-full max-w-xl bg-white rounded-t-[2.5rem] shadow-2xl px-6 pb-12 pt-4 border-t border-white/20"
      >
        <div className="w-12 h-1.5 bg-neutral-200 rounded-full mx-auto mb-10" />

        <div className="text-center mb-10">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-[1.25rem] bg-neutral-900 flex items-center justify-center shadow-xl">
              <Lock size={26} className="text-white" strokeWidth={2} />
            </div>
          </div>
          <h2 className="text-3xl font-black tracking-tight text-neutral-900 mb-3">
            Garanta seu lugar
          </h2>
          <p className="text-neutral-500 text-[15px] font-medium px-4 leading-relaxed">
            Crie sua conta gratuitamente em <span className="text-neutral-900 font-bold">menos de 5 segundos</span> e crie roteiros virais irresistíveis.
          </p>
        </div>

        <div className="space-y-4 px-1">
          <button
            onClick={handleLogin}
            className="w-full flex items-center justify-center gap-3 py-4.5 px-6 rounded-2xl border border-neutral-200 bg-white shadow-sm hover:border-neutral-300 hover:shadow-md active:scale-95 transition-all font-extrabold text-[#4a2135]"
          >
            <svg width="22" height="22" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span className="text-[17px] text-neutral-900 tracking-tight">Continuar com Google</span>
            <ArrowRight size={18} className="text-neutral-400 ml-1" />
          </button>

          <button
            onClick={onDismiss}
            className="w-full py-4 text-neutral-400 font-bold text-sm hover:text-neutral-900 active:scale-95 transition-all text-center"
          >
            Apenas dar uma olhadinha
          </button>
        </div>

        <p className="text-[10px] uppercase font-bold tracking-widest text-neutral-300 text-center mt-6 px-8 leading-relaxed">
          Sem spam. Privacidade total.
        </p>
      </motion.div>
    </motion.div>
  );
}

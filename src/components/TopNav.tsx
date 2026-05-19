import { Heart, Send, User, Settings } from 'lucide-react';

interface Props {
  user?: any;
  onProfileClick?: () => void;
  onSettingsClick?: () => void;
}

export function TopNav({ user, onProfileClick, onSettingsClick }: Props) {
  return (
    <header className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-xl border-b border-neutral-200 flex justify-between items-center px-4 h-14">
      <div className="flex items-center gap-2">
        <span className="text-xl font-black tracking-tighter text-neutral-900">VibeStream.</span>
      </div>
      <div className="flex items-center gap-4">
        <button
          onClick={onSettingsClick}
          className="text-neutral-900 hover:opacity-70 transition-opacity active:scale-95"
          aria-label="Configurações"
        >
          <Settings size={22} strokeWidth={2} />
        </button>
        <button className="text-neutral-900 hover:opacity-70 transition-opacity active:scale-95" aria-label="Notificações">
          <Heart size={24} strokeWidth={2} />
        </button>
        <button className="text-neutral-900 hover:opacity-70 transition-opacity active:scale-95 md:hidden" aria-label="Mensagens">
          <Send size={24} strokeWidth={2} />
        </button>
        <button
          onClick={onProfileClick}
          aria-label={user ? `Perfil de ${user.displayName || 'usuário'}` : 'Entrar'}
          className="w-8 h-8 rounded-full border border-neutral-200 flex items-center justify-center overflow-hidden active:scale-95 transition-transform cursor-pointer bg-neutral-100 ml-1"
        >
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || 'Perfil'}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              width={32}
              height={32}
            />
          ) : (
            <User size={18} className="text-neutral-400" aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
}

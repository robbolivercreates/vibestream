import { PlusSquare, Layers, TrendingUp } from 'lucide-react';

export function BottomNav() {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-8 pt-3 bg-white/95 backdrop-blur-xl border-t border-neutral-200 md:hidden"
      style={{ touchAction: 'manipulation' }}
    >
      <button
        aria-label="Minha biblioteca"
        className="flex flex-col items-center gap-1 text-neutral-400 hover:text-neutral-900 focus-visible:outline-none rounded-lg p-2 transition-colors"
      >
        <Layers size={24} strokeWidth={2} aria-hidden="true" />
        <span className="text-[10px] font-semibold tracking-tight">Projetos</span>
      </button>

      <button
        aria-label="Criar novo gancho"
        className="flex flex-col items-center gap-1 text-neutral-900 focus-visible:outline-none transition-transform active:scale-90"
      >
        <PlusSquare size={28} strokeWidth={2} aria-hidden="true" />
        <span className="text-[10px] font-bold tracking-tight">Criar</span>
      </button>

      <button
        aria-label="Trending"
        className="flex flex-col items-center gap-1 text-neutral-400 hover:text-neutral-900 focus-visible:outline-none rounded-lg p-2 transition-colors"
      >
        <TrendingUp size={24} strokeWidth={2} aria-hidden="true" />
        <span className="text-[10px] font-semibold tracking-tight">Em Alta</span>
      </button>
    </nav>
  );
}

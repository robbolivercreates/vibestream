import { useState } from 'react';
import { motion } from 'motion/react';
import { Copy, Check, RefreshCw, Zap } from 'lucide-react';
import { Hook } from '../types';

interface Props {
  key?: string;
  hooks: Hook[];
  onSelectHook: (hook: Hook) => void;
  onRegenerate: () => void;
  onBackToHome: () => void;
}

function HookContent({ content }: { content: string }) {
  const match = content.match(/^(.+?[.!?])(\s+.+)$/s);
  if (match) {
    return (
      <div>
        <span className="text-[1.1rem] font-extrabold text-neutral-900 leading-snug">
          "{match[1]}{' '}
        </span>
        <span className="text-[0.95rem] font-medium text-neutral-400 leading-snug">
          {match[2].trim()}"
        </span>
      </div>
    );
  }
  return (
    <p className="text-[1.1rem] font-extrabold text-neutral-900 leading-snug">
      "{content}"
    </p>
  );
}

export function HooksScreen({ hooks, onSelectHook, onRegenerate, onBackToHome }: Props) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);

  const handleCopy = (content: string, index: number) => {
    navigator.clipboard.writeText(content);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleSelect = (hook: Hook, index: number) => {
    setSelected(index);
    onSelectHook(hook);
  };

  return (
    <motion.main
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="container mx-auto px-5 pt-12 pb-36 max-w-lg"
    >
      <div className="mb-8 space-y-4">
        <button
          onClick={onBackToHome}
          className="flex items-center gap-1.5 text-neutral-400 hover:text-neutral-900 text-sm font-bold transition-all w-max bg-neutral-100 hover:bg-neutral-200 px-3 py-1.5 rounded-full"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          Voltar e Editar
        </button>
        <div className="space-y-2.5 mt-2">
          <div className="inline-flex items-center px-3 py-1.5 rounded-full bg-neutral-100 border border-neutral-200">
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-800 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> {hooks.length} Ganchos Gerados
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight leading-tight">Mestre da Retenção 🏆</h1>
          <p className="text-neutral-500 font-medium text-sm">Toque no seu favorito para criar o roteiro completo.</p>
        </div>
      </div>

      <div className="space-y-4">
        {hooks.map((hook, index) => (
          <motion.article
            key={index}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08, type: 'spring', stiffness: 200, damping: 20 }}
            className={`bg-white border rounded-[1.25rem] overflow-hidden transition-all duration-300 cursor-pointer
              ${selected === index
                ? 'border-neutral-900 ring-1 ring-neutral-900 shadow-md scale-[1.01]'
                : 'border-neutral-200 shadow-sm hover:border-neutral-400 hover:shadow-md'
              }`}
            onClick={() => handleSelect(hook, index)}
          >
            <div className="px-5 pt-5 pb-2 flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-white bg-neutral-900 px-2.5 py-1 rounded-full">
                Opção {index + 1}
              </span>
              <span className="text-[11px] font-medium text-neutral-400 truncate max-w-[150px]">{hook.type}</span>
            </div>

            <div className="px-5 py-3">
              <HookContent content={hook.content} />
            </div>

            <div className="px-5 pb-5 pt-2 flex items-center justify-between">
              <button
                onClick={(e) => { e.stopPropagation(); handleSelect(hook, index); }}
                aria-label={`Gerar roteiro para o gancho ${index + 1}`}
                className="text-xs font-extrabold text-pink-600 hover:text-pink-700 transition-colors focus-visible:outline-none flex items-center gap-1"
              >
                Gerar Roteiro <Zap size={14} fill="currentColor" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleCopy(hook.content, index); }}
                aria-label={copiedIndex === index ? 'Copiado' : `Copiar gancho ${index + 1}`}
                className="flex items-center gap-1.5 text-neutral-400 hover:text-neutral-900 text-xs font-semibold transition-colors focus-visible:outline-none rounded py-1 px-2 border border-transparent hover:border-neutral-200 hover:bg-neutral-50"
              >
                {copiedIndex === index
                  ? <><Check size={14} className="text-green-500" aria-hidden="true" /> Copiado!</>
                  : <><Copy size={14} aria-hidden="true" /> Copiar</>
                }
              </button>
            </div>
          </motion.article>
        ))}
      </div>

      <div className="mt-10">
        <button
          onClick={onRegenerate}
          className="w-full py-4 rounded-2xl bg-white border border-neutral-200 text-neutral-900 font-bold text-sm tracking-tight hover:bg-neutral-50 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-sm"
        >
          <RefreshCw size={16} /> <span>As opções não fisgaram? <span className="underline decoration-neutral-300">Gerar novamente</span></span>
        </button>
      </div>
    </motion.main>
  );
}

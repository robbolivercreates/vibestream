import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Copy, Check, FileText, LayoutGrid, ChevronLeft, ChevronRight, Pencil, RefreshCw, Sparkles } from 'lucide-react';
import { Script, ScriptPart, ScriptStyle, SCRIPT_STYLE_OPTIONS } from '../types';

const MAX_REGENS = Infinity; // sem limite por enquanto — voltar pra 3 (ou outro) ao reativar o paywall

interface Props {
  key?: string;
  script: Script;
  onStartOver: () => void;
  onBack?: () => void;
  onRegenerate?: () => void;
  onRequestCarousel?: () => void;
  onScriptChange?: (parts: ScriptPart[]) => void;
  regenCount?: number;
  scriptStyle?: ScriptStyle;
  onStyleChange?: (style: ScriptStyle) => void;
  instructions?: string;
  onInstructionsChange?: (value: string) => void;
}

const SECTION_CONFIG: Record<string, { label: string; color: string; bg: string; border: string; dot: string; darkBg: string }> = {
  HOOK:    { label: 'Gancho',     color: 'text-rose-600',    bg: 'bg-rose-50',    border: 'border-rose-200',    dot: 'bg-rose-500',    darkBg: 'bg-rose-600'  },
  STORY:   { label: 'Retenção',   color: 'text-blue-600',    bg: 'bg-blue-50',    border: 'border-blue-200',    dot: 'bg-blue-500',    darkBg: 'bg-blue-600'  },
  DELIVER: { label: 'Entrega',    color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200', dot: 'bg-emerald-500', darkBg: 'bg-emerald-600'  },
  CTA:     { label: 'Conversão',  color: 'text-violet-600',  bg: 'bg-violet-50',  border: 'border-violet-200',  dot: 'bg-violet-500',  darkBg: 'bg-violet-600'  },
};

function getSectionKey(part: ScriptPart, index: number): string {
  if (part.section) return part.section;
  if (index === 0) return 'HOOK';
  return 'STORY';
}

// ─── Modo Documento ───────────────────────────────────────────────────────────
function DocumentMode({ parts, duration, onPartsChange }: { parts: ScriptPart[]; duration: number; onPartsChange?: (parts: ScriptPart[]) => void }) {
  const [editedParts, setEditedParts] = useState<ScriptPart[]>(parts);
  const [copied, setCopied] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const updateAudio = (index: number, value: string) => {
    const updated = editedParts.map((p, i) => i === index ? { ...p, audio: value } : p);
    setEditedParts(updated);
    onPartsChange?.(updated);
  };

  const handleCopy = (cleanOnly = false) => {
    const text = cleanOnly
      ? editedParts.map(p => p.audio).join('\n\n')
      : editedParts.map(p => {
          const key = p.section ?? 'BLOCO';
          const cfg = SECTION_CONFIG[key] ?? SECTION_CONFIG.STORY;
          return `[${cfg.label.toUpperCase()}]\n📹 ${p.video}\n🎙 ${p.audio}`;
        }).join('\n\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-5 gap-3">
        <p className="text-[11px] text-neutral-500 font-medium flex items-center gap-1.5">
          <Pencil size={11} /> Toque no lápis para editar e testar
        </p>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Salvar só falas (limpo) */}
          <button
            onClick={async () => {
              const cleanText = editedParts.map(p => p.audio).join('\n\n');

              if (navigator.share) {
                try { await navigator.share({ title: 'Roteiro — Só Falas', text: cleanText }); return; }
                catch (e) { if ((e as Error).name === 'AbortError') return; }
              }
              const blob = new Blob([cleanText], { type: 'text/plain;charset=utf-8' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url; a.download = `falas-${Date.now()}.txt`;
              a.click(); URL.revokeObjectURL(url);
            }}
            className="flex-1 sm:flex-none flex justify-center items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-extrabold uppercase tracking-wide bg-neutral-900 text-white hover:bg-black transition-all shadow-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/></svg>
            Só Falas
          </button>
          {/* Salvar completo */}
          <button
            onClick={async () => {
              const text = editedParts.map(p => {
                const cfg = SECTION_CONFIG[p.section ?? 'STORY'] ?? SECTION_CONFIG.STORY;
                return `[${cfg.label.toUpperCase()}]\n📹 ${p.video}\n🎙 ${p.audio}`;
              }).join('\n\n');
              const fullText = `Roteiro Viral VibeStream (${duration}s)\n\n${text}`;

              if (navigator.share) {
                try { await navigator.share({ title: 'Roteiro Completo', text: fullText }); return; }
                catch (e) { if ((e as Error).name === 'AbortError') return; }
              }
              const blob = new Blob([fullText], { type: 'text/plain;charset=utf-8' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url; a.download = `roteiro-${Date.now()}.txt`;
              a.click(); URL.revokeObjectURL(url);
            }}
            className="flex-1 sm:flex-none flex justify-center items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-extrabold uppercase tracking-wide bg-neutral-100 text-neutral-700 hover:bg-neutral-200 transition-all shadow-sm"
          >
            <FileText size={14} />
            Completo
          </button>
          <button
            onClick={() => handleCopy(true)}
            className={`flex-1 sm:flex-none flex justify-center items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-extrabold uppercase tracking-wide transition-all ${
              copied
                ? 'bg-green-100 text-green-700'
                : 'bg-neutral-100 text-neutral-900 hover:bg-neutral-200'
            }`}
          >
            {copied ? <><Check size={14} fill="currentColor" /> Copiado</> : <><Copy size={14} /> Copiar Falas</>}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-neutral-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-widest text-neutral-900">Roteiro · {duration} Segundos</span>
          <div className="flex gap-1.5">
            {['HOOK','STORY','DELIVER','CTA'].map(s => (
              <div key={s} className={`w-2 h-2 rounded-full ${SECTION_CONFIG[s].dot}`} />
            ))}
          </div>
        </div>

        {editedParts.map((part, index) => {
          const sectionKey = getSectionKey(part, index);
          const cfg = SECTION_CONFIG[sectionKey] ?? SECTION_CONFIG.STORY;
          const isEditing = editingIndex === index;

          return (
            <div key={index} className={`px-5 py-5 ${index < editedParts.length - 1 ? 'border-b border-neutral-100' : ''}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-sm ${cfg.color} ${cfg.bg}`}>
                    {cfg.label}
                  </span>
                  {part.seconds ? (
                    <span className="text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-sm text-neutral-400 bg-neutral-100">~{part.seconds}s</span>
                  ) : null}
                </div>
                <button
                  onClick={() => setEditingIndex(isEditing ? null : index)}
                  className="text-neutral-400 hover:text-neutral-900 transition-colors p-1 rounded-full hover:bg-neutral-100"
                >
                  {isEditing ? <Check size={14} className="text-green-500" /> : <Pencil size={14} />}
                </button>
              </div>

              <div className="bg-neutral-50 rounded-xl px-3 py-2 mb-3 border border-neutral-100 flex items-start gap-2">
                <span className="text-sm mt-0.5 flex-shrink-0">📹</span>
                <p className="text-[11px] text-neutral-500 font-medium leading-relaxed italic">
                  {part.video}
                </p>
              </div>

              {isEditing ? (
                <textarea
                  autoFocus
                  className="w-full text-neutral-900 text-[15px] font-semibold leading-relaxed bg-white rounded-xl px-3 py-3 border border-neutral-900 outline-none resize-none shadow-sm"
                  rows={4}
                  value={editedParts[index].audio}
                  onChange={(e) => updateAudio(index, e.target.value)}
                  onBlur={() => setEditingIndex(null)}
                />
              ) : (
                <p className="text-neutral-900 text-[15px] font-semibold leading-relaxed flex items-start gap-2 px-1">
                  <span className="mt-0.5 flex-shrink-0">🎙</span>
                  <span className="leading-snug">"{editedParts[index].audio}"</span>
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Modo Cards ───────────────────────────────────────────────────────────────
function CardMode({ parts, duration }: { parts: ScriptPart[]; duration: number }) {
  const [current, setCurrent] = useState(0);
  const total = parts.length;
  const part = parts[current];
  const sectionKey = getSectionKey(part, current);
  const cfg = SECTION_CONFIG[sectionKey] ?? SECTION_CONFIG.STORY;

  return (
    <div className="space-y-4">
      {/* Progress dots */}
      <div className="flex items-center justify-center gap-2 mb-2">
        {parts.map((_, i) => {
          const sk = getSectionKey(parts[i], i);
          const c = SECTION_CONFIG[sk] ?? SECTION_CONFIG.STORY;
          return (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`rounded-full transition-all duration-300 ${i === current ? `w-8 h-2.5 ${c.dot} shadow-sm` : 'w-2 h-2.5 bg-neutral-200 hover:bg-neutral-300'}`}
            />
          );
        })}
      </div>

      {/* Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.2, type: 'spring' }}
          className="bg-white rounded-3xl border border-neutral-200 shadow-xl overflow-hidden aspect-[4/5] flex flex-col"
        >
          <div className={`${cfg.darkBg} px-6 py-4 flex items-center justify-between`}>
            <span className="text-white text-[11px] font-black uppercase tracking-widest">{cfg.label}{part.seconds ? ` · ~${part.seconds}s` : ''}</span>
            <span className="text-white/80 text-[11px] font-bold">{current + 1} / {total} · {duration}s</span>
          </div>

          <div className="px-6 pt-10 pb-6 flex-1 flex flex-col justify-center">
            <p className="text-neutral-900 text-2xl font-extrabold leading-snug mb-8 text-center px-2">
              "{part.audio}"
            </p>
            <div className="mt-auto bg-neutral-50 rounded-2xl px-5 py-4 flex items-start gap-3 border border-neutral-100">
              <span className="text-xl mt-0.5 flex-shrink-0">🔥</span>
              <div className="space-y-1">
                <span className="text-[9px] font-bold uppercase tracking-widest text-neutral-400">Sugestão de Gravação</span>
                <p className="text-neutral-600 text-xs font-semibold leading-relaxed">{part.video}</p>
              </div>
            </div>
          </div>

          <div className="px-6 pb-6 flex items-center justify-between gap-3 mt-auto">
            <button
              onClick={() => setCurrent(c => Math.max(0, c - 1))}
              disabled={current === 0}
              className="flex items-center justify-center w-14 h-14 rounded-full border border-neutral-200 text-neutral-900 disabled:opacity-30 disabled:border-transparent hover:bg-neutral-50 transition-colors active:scale-95 shadow-sm"
              aria-label="Anterior"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              onClick={() => setCurrent(c => Math.min(total - 1, c + 1))}
              disabled={current === total - 1}
              className={`flex-1 flex items-center justify-center gap-1.5 h-14 rounded-full font-extrabold text-[15px] disabled:opacity-30 transition-all active:scale-95 shadow-md ${
                current === total - 1
                  ? 'bg-neutral-900 text-white'
                  : `${cfg.darkBg} text-white`
              }`}
            >
              {current === total - 1 ? 'Pronto para Gravar!' : 'Avançar Cena'} <ChevronRight size={18} />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ─── ScriptScreen principal ───────────────────────────────────────────────────
export function ScriptScreen({ script, onStartOver, onBack, onRegenerate, onRequestCarousel, onScriptChange, regenCount = 0, scriptStyle, onStyleChange, instructions = '', onInstructionsChange }: Props) {
  const [viewMode, setViewMode] = useState<'doc' | 'cards'>('doc');
  const attemptsLeft = MAX_REGENS - regenCount;
  const canRegen = attemptsLeft > 0 && !!onRegenerate;
  const hasInstr = !!(instructions && instructions.trim());
  const showCount = isFinite(MAX_REGENS); // esconde o contador quando ilimitado

  return (
    <motion.main
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      className="container mx-auto px-5 pt-12 pb-32 max-w-lg"
    >
      <div className="flex justify-between items-start mb-6">
        <button
          onClick={onBack ?? onStartOver}
          className="flex items-center gap-1.5 text-neutral-400 hover:text-neutral-900 text-sm font-bold transition-all bg-neutral-100 hover:bg-neutral-200 px-3 py-1.5 rounded-full"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          Voltar
        </button>
        <span className="inline-flex py-1 px-3 bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] rounded-full text-white font-black tracking-widest text-[9px] uppercase shadow-sm">
          Seu Roteiro Viral
        </span>
      </div>

      <section className="mb-8 text-center mt-2">
        <h2 className="text-3xl font-extrabold text-neutral-900 tracking-tight leading-tight mb-2 px-6">
          Gancho → Retenção → Chamada
        </h2>
        <p className="text-neutral-500 font-medium text-sm">Design otimizado para gravação fluída. {script.duration}s</p>
      </section>

      {/* Mode toggle */}
      <div className="flex items-center justify-center mb-8">
        <div className="flex bg-neutral-100/80 p-1.5 rounded-[1rem] shadow-sm">
          <button
            onClick={() => setViewMode('doc')}
            className={`flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
              viewMode === 'doc'
                ? 'bg-white text-neutral-900 shadow-sm border border-neutral-200/60'
                : 'text-neutral-400 hover:text-neutral-900'
            }`}
          >
            <FileText size={16} /> Ver Lista
          </button>
          <button
            onClick={() => setViewMode('cards')}
            className={`flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
              viewMode === 'cards'
                ? 'bg-white text-neutral-900 shadow-sm border border-neutral-200/60'
                : 'text-neutral-400 hover:text-neutral-900'
            }`}
          >
            <LayoutGrid size={16} /> Modo Apresentação
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {viewMode === 'doc' ? (
          <motion.div key="doc" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <DocumentMode parts={script.scriptParts} duration={script.duration} onPartsChange={onScriptChange} />
          </motion.div>
        ) : (
          <motion.div key="cards" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <CardMode parts={script.scriptParts} duration={script.duration} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Actions */}
      <div className="mt-12 space-y-3">
        {/* Estilo + instrução livre */}
        {(onStyleChange || onInstructionsChange) && (
          <div className="bg-white border border-neutral-200 rounded-2xl p-4 shadow-sm space-y-3">
            {onStyleChange && scriptStyle && (
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-2 block">Estilo do roteiro</span>
                <div className="flex flex-wrap gap-2">
                  {SCRIPT_STYLE_OPTIONS.map(opt => {
                    const active = scriptStyle === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => onStyleChange(opt.id)}
                        title={opt.desc}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all border ${
                          active
                            ? 'border-neutral-900 bg-neutral-900 text-white'
                            : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400'
                        }`}
                      >
                        <span>{opt.emoji}</span> {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {onInstructionsChange && (
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-2 block">Instrução pra IA (opcional)</span>
                <textarea
                  value={instructions}
                  onChange={(e) => onInstructionsChange(e.target.value)}
                  placeholder="Ex: foca no lançamento do meu curso X, deixa mais pessoal, encurta, usa uma analogia..."
                  rows={2}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-sm text-neutral-900 outline-none focus:border-neutral-400 focus:ring-4 focus:ring-neutral-500/10 transition-all resize-none"
                />
                <p className="text-[11px] text-neutral-400 font-medium mt-1.5">Troque o estilo ou escreva uma instrução e toque em "Gerar Novamente".</p>
              </div>
            )}
          </div>
        )}

        {/* Regenerate / Recreate button */}
        <button
          onClick={onRegenerate}
          disabled={!canRegen}
          className={`w-full py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.99] border ${
            !canRegen
              ? 'bg-neutral-100 border-neutral-200 text-neutral-400 cursor-not-allowed'
              : hasInstr
              ? 'bg-gradient-to-r from-violet-500 to-pink-500 border-transparent text-white shadow-sm hover:opacity-90'
              : 'bg-white border-neutral-200 text-neutral-900 hover:bg-neutral-50 hover:border-neutral-300 shadow-sm hover:shadow-md'
          }`}
        >
          {hasInstr && canRegen ? <Sparkles size={16} /> : <RefreshCw size={16} className={canRegen ? '' : 'opacity-40'} />}
          {!canRegen
            ? 'Limite de regenerações atingido'
            : hasInstr
            ? <>Recriar com a minha instrução{showCount && <span className="ml-1 text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full bg-white/20">{attemptsLeft}</span>}</>
            : <>Gerar Novamente{showCount && <span className="ml-1 text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-500">{attemptsLeft} restante{attemptsLeft !== 1 ? 's' : ''}</span>}</>
          }
        </button>

        {/* Carousel CTA */}
        {onRequestCarousel && (
          <button
            onClick={onRequestCarousel}
            className="w-full relative overflow-hidden flex items-center justify-center gap-2 bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 text-white font-black tracking-wide text-[15px] py-4 rounded-xl active:scale-[0.99] transition-all shadow-[0_10px_25px_-5px_rgba(0,0,0,0.3)] hover:shadow-[0_15px_30px_-5px_rgba(0,0,0,0.4)] group"
          >
            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full transition-transform duration-1000 group-hover:translate-x-full" />
            <Sparkles size={18} fill="currentColor" className="text-yellow-400" />
            Transformar em Carrossel X Thread
            <span className="ml-1 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-white/20">NOVO</span>
          </button>
        )}

        {/* Start Over */}
        <button
          onClick={onStartOver}
          className="w-full bg-neutral-900 text-white font-black tracking-wide text-sm py-4 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.99] shadow-md hover:shadow-lg"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
          Criar Novo Vídeo
        </button>
      </div>
    </motion.main>
  );
}

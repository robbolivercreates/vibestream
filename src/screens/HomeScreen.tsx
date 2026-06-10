import { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, CornerRightDown, Zap, TrendingUp, Brain, FastForward, Check, LayoutTemplate, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { HookParams, ContentLanguage, STYLES, YapType, YAP_TYPES } from '../types';
import { getWriteProvider, hasGeminiKey } from '../services/apiKey';

interface Props {
  key?: string;
  onGenerate: (params: HookParams, duration: number) => void;
  onGenerateCarousel: (params: HookParams, slideCount: number) => void;
}

const DURATIONS = [
  { value: 15, label: '15 Segs', desc: 'Rápido' },
  { value: 30, label: '30 Segs', desc: 'Viral' },
  { value: 45, label: '45 Segs', desc: 'Padrão' },
  { value: 60, label: '60 Segs', desc: 'Telling' },
];

const SLIDE_OPTIONS = [
  { value: 5, label: '5 slides', desc: 'Rápido' },
  { value: 7, label: '7 slides', desc: 'Padrão' },
  { value: 10, label: '10 slides', desc: 'Completo' },
];

const AUDIENCE_SUGGESTIONS = [
  'Empreendedores',
  'Profissionais Autônomos',
  'Criadores de Conteúdo',
  'Mães Empreendedoras',
];

export function HomeScreen({ onGenerate, onGenerateCarousel }: Props) {
  const [mode, setMode] = useState<'hooks' | 'carousel'>('hooks');
  const [step, setStep] = useState(1);
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('');
  const [styleId, setStyleId] = useState('narrativa');
  const [yapType, setYapType] = useState<YapType>('storytime');
  const [yapLived, setYapLived] = useState(true);
  const [grounding, setGrounding] = useState(false);
  const [duration, setDuration] = useState<number>(30);
  const [slideCount, setSlideCount] = useState<number>(7);
  const [customText, setCustomText] = useState('');
  const [inputMode, setInputMode] = useState<'topic' | 'text'>('topic');
  const [audienceFocused, setAudienceFocused] = useState(false);
  const [language, setLanguage] = useState<ContentLanguage>(() => {
    return (localStorage.getItem('content_language') as ContentLanguage) || 'pt-BR';
  });

  useEffect(() => {
    const savedStyle = localStorage.getItem('user_style');
    if (savedStyle && STYLES.some(s => s.id === savedStyle)) setStyleId(savedStyle);
    const savedAudience = localStorage.getItem('user_audience');
    if (savedAudience) setAudience(savedAudience);
    const savedDuration = localStorage.getItem('user_duration');
    if (savedDuration) setDuration(Number(savedDuration));
    const savedTopic = localStorage.getItem('user_topic');
    if (savedTopic) setTopic(savedTopic);
    const savedYapType = localStorage.getItem('user_yaptype') as YapType | null;
    if (savedYapType) setYapType(savedYapType);
    const savedYapLived = localStorage.getItem('user_yaplived');
    if (savedYapLived !== null) setYapLived(savedYapLived === '1');
  }, []);

  useEffect(() => {
    if (styleId) localStorage.setItem('user_style', styleId);
    if (audience) localStorage.setItem('user_audience', audience);
    if (duration) localStorage.setItem('user_duration', String(duration));
    localStorage.setItem('content_language', language);
    localStorage.setItem('user_topic', topic);
    localStorage.setItem('user_yaptype', yapType);
    localStorage.setItem('user_yaplived', yapLived ? '1' : '0');
  }, [styleId, audience, duration, language, topic, yapType, yapLived]);

  // Liga o grounding automaticamente quando o tema vira um link (a pessoa pode desligar depois)
  useEffect(() => {
    if (topic.startsWith('http')) setGrounding(true);
  }, [topic]);

  const getParams = (): HookParams => {
    const selected = STYLES.find(s => s.id === styleId) ?? STYLES[0];
    return {
      tone: selected.tone,
      topic: inputMode === 'text' && mode === 'carousel' ? (customText.slice(0, 100) || topic) : topic,
      audience: audience.trim(),
      language,
      scriptStyle: selected.structure,
      ...(selected.id === 'yap' ? { yapType, yapLived } : {}),
      grounding,
      ...(inputMode === 'text' && mode === 'carousel' && customText.trim() ? { customText: customText.trim() } : {}),
    };
  };

  // Grounding indisponível se escrever com Claude e não houver chave Gemini (grounding usa o Gemini)
  const groundingDisabled = getWriteProvider() === 'claude' && !hasGeminiKey();

  const handleGenerate = () => {
    if (topic.trim()) onGenerate(getParams(), duration);
  };

  const handleGenerateCarousel = () => {
    const hasInput = inputMode === 'text' ? customText.trim() : topic.trim();
    if (hasInput) onGenerateCarousel(getParams(), slideCount);
  };

  const slideVariants = {
    enter: (direction: number) => ({ x: direction > 0 ? 30 : -30, opacity: 0 }),
    center: { zIndex: 1, x: 0, opacity: 1 },
    exit: (direction: number) => ({ zIndex: 0, x: direction < 0 ? 30 : -30, opacity: 0 })
  };

  const [direction, setDirection] = useState(1);
  const goToStep = (newStep: number) => {
    setDirection(newStep > step ? 1 : -1);
    setStep(newStep);
  };

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-full min-h-screen bg-[#FFFDFD] relative overflow-hidden font-sans selection:bg-pink-100"
    >
      {/* Ambient Glows (Responsive) */}
      <div className="absolute top-[-10%] left-[50%] -translate-x-1/2 w-[60%] h-[40%] bg-pink-400/10 blur-[120px] rounded-full pointer-events-none mix-blend-multiply" />
      <div className="hidden md:block absolute top-[20%] right-[-10%] w-[40%] h-[40%] bg-orange-400/10 blur-[100px] rounded-full pointer-events-none mix-blend-multiply" />
      <div className="absolute bottom-[-10%] left-[20%] w-[60%] h-[50%] bg-violet-400/5 blur-[120px] rounded-full pointer-events-none mix-blend-multiply" />

      <div className="container mx-auto px-4 md:px-6 py-12 md:py-24 relative z-10 max-w-5xl">
        
        {/* HERO SECTION - Responsive Desktop Centered */}
        <div className="flex flex-col items-center text-center mb-10 md:mb-16">
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex items-center gap-2 bg-pink-50 text-pink-600 font-bold px-4 py-1.5 rounded-full text-xs tracking-widest uppercase mb-6 shadow-sm border border-pink-100">
             <Sparkles size={14} /> AI-Powered Viral Hooks
          </motion.div>
          
          <motion.h1 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="text-4xl md:text-5xl lg:text-[3.5rem] font-black text-neutral-900 tracking-tighter leading-tight mb-5 max-w-3xl py-1">
            Crie o Gancho <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-rose-500 to-orange-500 pb-1 pr-2 inline-block">Perfeito</span> <br className="hidden md:block" /> em Segundos
          </motion.h1>
          
          <motion.p initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="text-neutral-500 font-medium text-[16px] md:text-lg max-w-xl leading-relaxed tracking-tight">
            Diga sobre o que quer falar e nossa IA estrutura o modelo exato para prender a atenção do seu público logo no primeiro segundo.
          </motion.p>
        </div>

        {/* WIZARD CARD - Premium Glassmorphic Container */}
        <motion.div 
          initial={{ y: 30, opacity: 0 }} 
          animate={{ y: 0, opacity: 1 }} 
          transition={{ delay: 0.3 }}
          className="max-w-2xl mx-auto bg-white/60 backdrop-blur-2xl border border-white rounded-[2rem] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] overflow-visible relative flex flex-col mb-16"
        >
          {/* Mode Toggle */}
          <div className="px-6 md:px-10 pt-6 pb-0 relative z-20">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex-1 flex items-center bg-neutral-100 rounded-xl p-1 gap-1">
                <button
                  onClick={() => setMode('hooks')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-black tracking-tight transition-all duration-200 ${
                    mode === 'hooks'
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'text-neutral-400 hover:text-neutral-600'
                  }`}
                >
                  <Sparkles size={14} className={mode === 'hooks' ? 'text-pink-500' : ''} />
                  Hooks + Roteiro
                </button>
                <button
                  onClick={() => setMode('carousel')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-black tracking-tight transition-all duration-200 ${
                    mode === 'carousel'
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'text-neutral-400 hover:text-neutral-600'
                  }`}
                >
                  <LayoutTemplate size={14} className={mode === 'carousel' ? 'text-violet-500' : ''} />
                  Carrossel Direto
                </button>
              </div>
              {/* Language Toggle */}
              <button
                onClick={() => setLanguage(l => l === 'pt-BR' ? 'en' : 'pt-BR')}
                className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 transition-all duration-200 border border-transparent hover:border-neutral-300 flex-shrink-0 group"
                title={language === 'pt-BR' ? 'Conteúdo em Português — clique para English' : 'Content in English — click for Português'}
              >
                <Globe size={14} className="text-neutral-500 group-hover:text-neutral-700 transition-colors" />
                <span className="text-sm font-black tracking-tight text-neutral-700">
                  {language === 'pt-BR' ? '🇧🇷' : '🇺🇸'}
                </span>
              </button>
            </div>
          </div>

          {/* Progress Indicator */}
          <div className="px-6 md:px-10 pt-5 pb-4 flex justify-between items-center border-b border-white/50 relative z-20">
             <div className="flex items-center gap-2">
                <span className="text-[11px] font-black tracking-widest text-neutral-400 uppercase">Passo {step} <span className="opacity-40">de 4</span></span>
             </div>
             <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4].map(i => (
                <button 
                  key={i} 
                  onClick={() => i < step ? goToStep(i) : null}
                  className={`h-2 transition-all duration-500 rounded-full ${
                    i === step ? 'w-8 bg-gradient-to-r from-pink-500 to-orange-500 shadow-sm' : i < step ? 'w-3 bg-neutral-300 hover:bg-neutral-400 cursor-pointer' : 'w-2 bg-neutral-200'
                  }`}
                  aria-label={`Passo ${i}`}
                />
              ))}
            </div>
          </div>

          <div className="px-6 md:px-10 py-8 min-h-[340px] relative z-10 flex flex-col">
            <AnimatePresence mode="wait" custom={direction}>
              
              {/* STEP 1: TOPIC or PASTE TEXT */}
              {step === 1 && (
                <motion.div key="step1" custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 300, damping: 30 }} className="flex flex-col flex-1 h-full">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-[12px] font-black tracking-widest text-neutral-400 uppercase">
                      {mode === 'carousel' && inputMode === 'text' ? '1. Cole seu texto ou ideia' : '1. Sobre o que é o conteúdo?'}
                    </h2>
                    {mode === 'carousel' && (
                      <div className="flex bg-neutral-100 rounded-lg p-0.5 gap-0.5">
                        <button onClick={() => setInputMode('topic')} className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${inputMode === 'topic' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-400'}`}>
                          Tema
                        </button>
                        <button onClick={() => setInputMode('text')} className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${inputMode === 'text' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-400'}`}>
                          Colar Texto
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="relative group flex-1 flex flex-col">
                    {mode === 'carousel' && inputMode === 'text' ? (
                      <textarea
                        autoFocus
                        className="w-full flex-1 bg-white/90 border border-neutral-200 rounded-2xl p-5 text-neutral-900 placeholder:text-neutral-300 text-sm font-medium outline-none focus-visible:ring-4 focus-visible:ring-violet-500/10 focus-visible:border-violet-300 resize-none shadow-sm transition-all"
                        placeholder={"Cole aqui seu texto, roteiro, ideia, artigo ou qualquer conteúdo que queira transformar em carrossel...\n\nA IA vai quebrar em slides automaticamente."}
                        value={customText}
                        onChange={(e) => setCustomText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey && customText.trim()) {
                            e.preventDefault();
                            goToStep(2);
                          }
                        }}
                      />
                    ) : (
                      <textarea
                        autoFocus
                        className="w-full flex-1 bg-white/90 border border-neutral-200 rounded-2xl p-5 text-neutral-900 placeholder:text-neutral-300 text-lg md:text-xl font-medium outline-none focus-visible:ring-4 focus-visible:ring-pink-500/10 focus-visible:border-pink-300 resize-none shadow-sm transition-all"
                        placeholder="Ex: Como economizar dinheiro no supermercado..."
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey && topic.trim()) {
                            e.preventDefault();
                            goToStep(2);
                          }
                        }}
                      />
                    )}
                    <div className="absolute bottom-5 right-5 flex items-center gap-3">
                      <AnimatePresence>
                        {topic.startsWith('http') && (
                          <motion.span initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="text-[11px] font-bold text-blue-600 bg-blue-50 shadow-sm px-2.5 py-1.5 rounded-md flex items-center gap-1 border border-blue-100">
                            <Zap size={12} fill="currentColor" /> Processando Link Importado
                          </motion.span>
                        )}
                      </AnimatePresence>
                      <div className="hidden sm:flex items-center gap-1.5 text-neutral-400 text-[10px] font-bold tracking-widest uppercase bg-neutral-50 px-2 py-1 rounded border border-neutral-100 shadow-sm">
                        <CornerRightDown size={12} /> ENTER
                      </div>
                    </div>
                  </div>

                  {/* Toggle de grounding */}
                  <button
                    type="button"
                    disabled={groundingDisabled}
                    onClick={() => setGrounding(g => !g)}
                    className={`mt-4 w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border transition-all text-left ${
                      groundingDisabled
                        ? 'border-neutral-200 bg-neutral-50 opacity-60 cursor-not-allowed'
                        : grounding
                        ? 'border-blue-300 bg-blue-50/60 shadow-sm'
                        : 'border-neutral-200 bg-white/70 hover:border-neutral-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Globe size={16} className={grounding && !groundingDisabled ? 'text-blue-600' : 'text-neutral-400'} />
                      <div className="flex flex-col">
                        <span className={`text-[13px] font-black tracking-tight ${grounding && !groundingDisabled ? 'text-blue-700' : 'text-neutral-700'}`}>Validar e buscar online</span>
                        <span className="text-[10px] font-medium text-neutral-400">
                          {groundingDisabled
                            ? 'Precisa da chave Gemini (o grounding usa o Gemini)'
                            : topic.startsWith('http') ? 'Lê o link e checa informações atuais' : 'Faz uma busca pra trazer dados atuais'}
                        </span>
                      </div>
                    </div>
                    <div className={`relative w-10 h-6 rounded-full transition-all flex-shrink-0 ${grounding && !groundingDisabled ? 'bg-blue-600' : 'bg-neutral-300'}`}>
                      <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${grounding && !groundingDisabled ? 'left-[18px]' : 'left-0.5'}`} />
                    </div>
                  </button>
                </motion.div>
              )}

              {/* STEP 2: AUDIENCE */}
              {step === 2 && (
                <motion.div key="step2" custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 300, damping: 30 }} className="flex flex-col flex-1 h-full">
                  <h2 className="text-[12px] font-black tracking-widest text-neutral-400 uppercase mb-3">2. Quem deve assistir? (Opcional)</h2>
                  <div className="relative flex-1">
                    <input
                      autoFocus
                      type="text"
                      spellCheck={false}
                      className="w-full bg-white/90 border border-neutral-200 rounded-2xl px-5 py-5 text-neutral-900 placeholder:text-neutral-300 text-lg font-medium outline-none focus-visible:ring-4 focus-visible:ring-pink-500/10 focus-visible:border-pink-300 shadow-sm transition-all"
                      placeholder="Ex: Universitários, Empreendedores..."
                      value={audience}
                      onChange={(e) => setAudience(e.target.value)}
                      onFocus={() => setAudienceFocused(true)}
                      onBlur={() => setTimeout(() => setAudienceFocused(false), 200)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          goToStep(3);
                        }
                      }}
                    />
                    <AnimatePresence>
                      {audienceFocused && !audience && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute top-[80px] left-0 right-0 bg-white shadow-xl rounded-xl border border-neutral-100 p-1.5 z-20">
                          {AUDIENCE_SUGGESTIONS.map((s) => (
                            <button key={s} onMouseDown={() => setAudience(s)} className="w-full text-left px-4 py-3 text-sm font-bold text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50 rounded-lg transition-all">
                              {s}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}

              {/* STEP 3: TONE */}
              {step === 3 && (
                <motion.div key="step3" custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 300, damping: 30 }} className="flex flex-col flex-1 h-full">
                  <h2 className="text-[12px] font-black tracking-widest text-neutral-400 uppercase mb-3">3. Qual o estilo do roteiro?</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {STYLES.map((s) => {
                      const isActive = styleId === s.id;
                      return (
                        <button
                          key={s.id}
                          onClick={() => {
                            setStyleId(s.id);
                            // Yap revela subtipos antes de avançar; demais avançam direto
                            if (s.id !== 'yap') setTimeout(() => goToStep(4), 300);
                          }}
                          className={`relative p-4 rounded-2xl text-left transition-all duration-300 outline-none flex flex-col gap-1 border-2 ${
                            isActive
                              ? 'border-pink-500 bg-pink-50/50 shadow-md ring-4 ring-pink-500/10 scale-[1.02]'
                              : 'bg-white border-transparent shadow-sm hover:border-neutral-200 text-neutral-900'
                          }`}
                        >
                          <span className="text-xl mb-1">{s.emoji}</span>
                          <span className={`font-black text-sm tracking-tight ${isActive ? 'text-pink-600' : 'text-neutral-800'}`}>{s.label}</span>
                          <span className="text-[10px] font-medium text-neutral-400">{s.desc}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Subtipos do Yap */}
                  {styleId === 'yap' && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
                      <h3 className="text-[11px] font-black tracking-widest text-neutral-400 uppercase mb-2.5">Que tipo de Yap?</h3>
                      <div className="grid grid-cols-2 gap-2.5">
                        {YAP_TYPES.map((y) => {
                          const isActive = yapType === y.id;
                          return (
                            <button
                              key={y.id}
                              onClick={() => { setYapType(y.id); setYapLived(y.id === 'storytime'); }}
                              className={`p-3 rounded-xl text-left transition-all duration-300 outline-none flex flex-col gap-0.5 border-2 ${
                                isActive
                                  ? 'border-pink-500 bg-pink-50/50 shadow-sm ring-4 ring-pink-500/10'
                                  : 'bg-white border-transparent shadow-sm hover:border-neutral-200'
                              }`}
                            >
                              <span className="text-base">{y.emoji}</span>
                              <span className={`font-black text-[13px] tracking-tight ${isActive ? 'text-pink-600' : 'text-neutral-800'}`}>{y.label}</span>
                              <span className="text-[10px] font-medium text-neutral-400 leading-tight">{y.desc}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Você viveu isso? */}
                      <div className="mt-4">
                        <h3 className="text-[11px] font-black tracking-widest text-neutral-400 uppercase mb-2.5">Você viveu isso?</h3>
                        <div className="flex gap-2.5">
                          {([[true, 'Sim, é pessoal', 'Conta como sua vivência'], [false, 'Não, tô comentando', 'Reage/anuncia sem inventar']] as [boolean, string, string][]).map(([val, label, desc]) => {
                            const isActive = yapLived === val;
                            return (
                              <button
                                key={String(val)}
                                onClick={() => setYapLived(val)}
                                className={`flex-1 p-3 rounded-xl text-left transition-all duration-300 outline-none border-2 ${
                                  isActive
                                    ? 'border-pink-500 bg-pink-50/50 shadow-sm ring-4 ring-pink-500/10'
                                    : 'bg-white border-transparent shadow-sm hover:border-neutral-200'
                                }`}
                              >
                                <span className={`font-black text-[13px] tracking-tight block ${isActive ? 'text-pink-600' : 'text-neutral-800'}`}>{label}</span>
                                <span className="text-[10px] font-medium text-neutral-400 leading-tight">{desc}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              )}

              {/* STEP 4: DURATION (hooks) or SLIDE COUNT (carousel) */}
              {step === 4 && (
                <motion.div key="step4" custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 300, damping: 30 }} className="flex flex-col flex-1 h-full">
                  {mode === 'hooks' ? (
                    <>
                      <h2 className="text-[12px] font-black tracking-widest text-neutral-400 uppercase mb-3">4. Qual será o tempo de tela?</h2>
                      <div className="grid grid-cols-2 gap-3">
                        {DURATIONS.map((d) => {
                          const isActive = duration === d.value;
                          return (
                            <button
                              key={d.value}
                              onClick={() => setDuration(d.value)}
                              className={`p-4 rounded-2xl text-left transition-all duration-300 border-2 flex items-center justify-between outline-none ${
                                isActive
                                  ? 'border-pink-500 bg-pink-50/50 shadow-md transform scale-[1.02] ring-4 ring-pink-500/10'
                                  : 'bg-white border-transparent shadow-sm hover:border-neutral-200'
                              }`}
                            >
                              <div className="flex flex-col">
                                 <span className={`font-black text-base tracking-tight ${isActive ? 'text-pink-600' : 'text-neutral-800'}`}>{d.label}</span>
                                 <span className="text-[10px] font-medium text-neutral-400 mt-0.5">{d.desc}</span>
                              </div>
                              <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-all duration-500 ${isActive ? 'bg-pink-500 scale-100' : 'bg-neutral-100 scale-50 opacity-0'}`}>
                                 <Check size={12} strokeWidth={3} className="text-white" />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <>
                      <h2 className="text-[12px] font-black tracking-widest text-neutral-400 uppercase mb-3">4. Quantos slides no carrossel?</h2>
                      <p className="text-neutral-400 text-xs font-medium mb-4">Além dos slides selecionados, será gerada uma capa + slide final com CTA.</p>
                      <div className="grid grid-cols-3 gap-3">
                        {SLIDE_OPTIONS.map((opt) => {
                          const isActive = slideCount === opt.value;
                          return (
                            <button
                              key={opt.value}
                              onClick={() => setSlideCount(opt.value)}
                              className={`p-4 rounded-2xl text-center transition-all duration-300 border-2 outline-none ${
                                isActive
                                  ? 'border-violet-500 bg-violet-50/50 shadow-md transform scale-[1.02] ring-4 ring-violet-500/10'
                                  : 'bg-white border-transparent shadow-sm hover:border-neutral-200'
                              }`}
                            >
                              <span className={`font-black text-base tracking-tight block ${isActive ? 'text-violet-600' : 'text-neutral-800'}`}>{opt.label}</span>
                              <span className="text-[10px] font-medium text-neutral-400">{opt.desc}</span>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Action Footer Button */}
          <div className="px-6 md:px-10 pb-8 pt-2">
            {step < 4 ? (
              <div className="flex items-center gap-3">
                {step > 1 && (
                  <button
                    onClick={() => goToStep(step - 1)}
                    className="flex-shrink-0 bg-white border border-neutral-200 text-neutral-600 font-bold py-4 px-6 rounded-xl flex items-center justify-center transition-all hover:bg-neutral-50 active:scale-[0.99] shadow-sm"
                    aria-label="Voltar Etapa"
                  >
                    Voltar
                  </button>
                )}
                <button
                  onClick={() => goToStep(step + 1)}
                  disabled={step === 1 && !(mode === 'carousel' && inputMode === 'text' ? customText.trim() : topic.trim())}
                  className="flex-1 bg-neutral-900 text-white font-black tracking-wide text-sm py-4 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-20 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                >
                  <span>Avançar Etapa</span>
                  <ArrowRight size={16} strokeWidth={2.5} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => goToStep(step - 1)}
                  className="flex-shrink-0 bg-white border border-neutral-200 text-neutral-600 font-bold py-4 px-6 rounded-xl flex items-center justify-center transition-all hover:bg-neutral-50 active:scale-[0.99] shadow-sm"
                >
                  Voltar
                </button>
                {mode === 'hooks' ? (
                  <button
                    onClick={handleGenerate}
                    className="flex-1 relative overflow-hidden flex items-center justify-center gap-2 bg-gradient-to-r from-pink-500 via-rose-500 to-orange-500 text-white font-black tracking-wide text-sm py-4 rounded-xl active:scale-[0.99] transition-all shadow-[0_10px_25px_-5px_rgba(236,72,153,0.4)] hover:shadow-[0_15px_30px_-5px_rgba(236,72,153,0.5)] group"
                  >
                    <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full transition-transform duration-1000 group-hover:translate-x-full" />
                    <Sparkles size={16} fill="currentColor" strokeWidth={0} />
                    Gerar Ganchos Agora
                  </button>
                ) : (
                  <button
                    onClick={handleGenerateCarousel}
                    className="flex-1 relative overflow-hidden flex items-center justify-center gap-2 bg-gradient-to-r from-violet-500 to-purple-600 text-white font-black tracking-wide text-sm py-4 rounded-xl active:scale-[0.99] transition-all shadow-[0_10px_25px_-5px_rgba(139,92,246,0.4)] hover:shadow-[0_15px_30px_-5px_rgba(139,92,246,0.5)] group"
                  >
                    <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full transition-transform duration-1000 group-hover:translate-x-full" />
                    <LayoutTemplate size={16} />
                    Gerar Carrossel Agora
                  </button>
                )}
              </div>
            )}
          </div>
        </motion.div>

        {/* FEATURE CARDS (Desktop Grid / Mobile Stack) */}
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5">
           <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }} className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-100 flex flex-col items-start hover:shadow-md transition-shadow">
             <div className="w-10 h-10 rounded-xl bg-pink-50 text-pink-500 flex items-center justify-center mb-4">
                <TrendingUp size={20} />
             </div>
             <h3 className="font-extrabold text-neutral-900 mb-2">Foco em Algoritmo</h3>
             <p className="text-xs text-neutral-500 leading-relaxed font-medium">Ganchos treinados nos padrões de retenção mais atuais do TikTok e Instagram Reels.</p>
           </motion.div>
           
           <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }} className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-100 flex flex-col items-start hover:shadow-md transition-shadow">
             <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-500 flex items-center justify-center mb-4">
                <Brain size={20} />
             </div>
             <h3 className="font-extrabold text-neutral-900 mb-2">Neuro-Gatilhos</h3>
             <p className="text-xs text-neutral-500 leading-relaxed font-medium">Utilizamos psicologia aplicada para despertar curiosidade imediata no espectador.</p>
           </motion.div>

           <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }} className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-100 flex flex-col items-start hover:shadow-md transition-shadow">
             <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center mb-4">
                <FastForward size={20} />
             </div>
             <h3 className="font-extrabold text-neutral-900 mb-2">Engenharia Rápida</h3>
             <p className="text-xs text-neutral-500 leading-relaxed font-medium">Gere e edite dezenas de variações contextuais completas em tempo real. Sem atraso.</p>
           </motion.div>
        </div>

      </div>
    </motion.main>
  );
}

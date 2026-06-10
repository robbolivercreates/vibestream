export type Screen = 'home' | 'loading' | 'hooks' | 'script' | 'carousel';

export type ContentLanguage = 'pt-BR' | 'en';

export type ScriptStyle = 'narrativa' | 'yap' | 'lancamento' | 'tutorial' | 'contrarian';

export type YapType = 'storytime' | 'hottake' | 'ensinar' | 'lancamento';

export const YAP_TYPES: { id: YapType; emoji: string; label: string; desc: string }[] = [
  { id: 'storytime',  emoji: '🎞️', label: 'Storytime',         desc: 'História pessoal com punchline' },
  { id: 'hottake',    emoji: '🔥',  label: 'Opinião / Hot-take', desc: 'Posicionamento que gera debate' },
  { id: 'ensinar',    emoji: '💡',  label: 'Ensinar / Dica',     desc: 'Ensina algo de forma casual' },
  { id: 'lancamento', emoji: '🚀',  label: 'Lançamento / Produto', desc: 'Oferta de um jeito pessoal' },
];

export const SCRIPT_STYLE_OPTIONS: { id: ScriptStyle; label: string; emoji: string; desc: string }[] = [
  { id: 'narrativa',  label: 'Narrativa',  emoji: '🎬', desc: 'História com conflito e virada' },
  { id: 'yap',        label: 'Yap',        emoji: '🗣️', desc: 'Monólogo direto, 1ª pessoa, papo reto' },
  { id: 'lancamento', label: 'Lançamento', emoji: '🚀', desc: 'Dor → revelação → urgência' },
  { id: 'tutorial',   label: 'Tutorial',   emoji: '📝', desc: 'Passo a passo prático' },
  { id: 'contrarian', label: 'Polêmico',   emoji: '🔥', desc: 'Opinião forte que gera debate' },
];

export interface HookParams {
  tone: string;
  topic: string;
  audience: string;
  customText?: string;
  language: ContentLanguage;
  scriptStyle?: ScriptStyle;
  yapType?: YapType;
  yapLived?: boolean; // true = experiência vivida; false = comentário/anúncio (não inventar vivência)
  grounding?: boolean;
}

// Estilo unificado escolhido na Home (Step 3). Cada item carrega o `tone`
// (usado na geração de ganchos) e a `structure` (uma das 5 estruturas base
// de roteiro definidas em aiService.ts:SCRIPT_STYLES).
export interface StyleOption {
  id: string;
  emoji: string;
  label: string;
  desc: string;
  tone: string;
  structure: ScriptStyle;
}

export const STYLES: StyleOption[] = [
  { id: 'narrativa',     emoji: '🎬',  label: 'Narrativa',     desc: 'História com conflito e virada',     tone: 'Educativo',        structure: 'narrativa'  },
  { id: 'yap',           emoji: '🗣️', label: 'Yap',           desc: 'Papo reto, 1ª pessoa, direto',       tone: 'Direto ao Ponto',  structure: 'yap'        },
  { id: 'educativo',     emoji: '🧠',  label: 'Educativo',     desc: 'Ensina com autoridade',              tone: 'Educativo',        structure: 'narrativa'  },
  { id: 'polemico',      emoji: '🔥',  label: 'Polêmico',      desc: 'Opinião forte que gera debate',      tone: 'Polêmico',         structure: 'contrarian' },
  { id: 'lancamento',    emoji: '🚀',  label: 'Lançamento',    desc: 'Dor → revelação → urgência',         tone: 'Lançamento',       structure: 'lancamento' },
  { id: 'tutorial',      emoji: '📝',  label: 'Tutorial',      desc: 'Passo a passo prático',              tone: 'Direto ao Ponto',  structure: 'tutorial'   },
  { id: 'inspiracional', emoji: '✨',  label: 'Inspiracional', desc: 'Motiva e emociona',                  tone: 'Inspiracional',    structure: 'narrativa'  },
  { id: 'vendas',        emoji: '💸',  label: 'Vendas',        desc: 'Foco em conversão',                  tone: 'Vendas',           structure: 'lancamento' },
  { id: 'curiosidade',   emoji: '🤔',  label: 'Curiosidade',   desc: 'Mistério e retenção',                tone: 'Curiosidade',      structure: 'narrativa'  },
];

export interface Hook {
  title: string;
  type: string;
  content: string;
}

export interface ScriptPart {
  video: string;
  audio: string;
  section: 'HOOK' | 'STORY' | 'DELIVER' | 'CTA';
  seconds?: number;
}

export interface Script {
  hookContent: string;
  scriptParts: ScriptPart[];
  duration: number;
}

export interface CarouselContentSlide {
  num: string;
  title: string;
  desc: string;
  pill: string;
}

export interface CarouselContent {
  cover: {
    eyebrow: string;
    title: string;
    sub: string;
    cta: string;
  };
  slides: CarouselContentSlide[];
  close: {
    q: string;
    qHighlight: string;
    sub: string;
    cta: string;
  };
}

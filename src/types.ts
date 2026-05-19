export type Screen = 'home' | 'loading' | 'hooks' | 'script' | 'carousel';

export type ContentLanguage = 'pt-BR' | 'en';

export interface HookParams {
  tone: string;
  topic: string;
  audience: string;
  customText?: string;
  language: ContentLanguage;
}

export interface Hook {
  title: string;
  type: string;
  content: string;
}

export interface ScriptPart {
  video: string;
  audio: string;
  section: 'HOOK' | 'STORY' | 'DELIVER' | 'CTA';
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

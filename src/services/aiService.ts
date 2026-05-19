import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { HookParams, CarouselContent, ContentLanguage } from "../types";
import { COPYWRITING_RULES } from "./copywritingRules";
import { getGeminiKey } from "./apiKey";

function getAi(): GoogleGenAI {
  const key = getGeminiKey();
  if (!key) {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({ apiKey: key });
}

// ─── Language-aware prompt helpers ────────────────────────────────────────────

function langLabel(lang: ContentLanguage) {
  return lang === 'en' ? 'English' : 'Portuguese (Brazilian)';
}

function hooksPrompt(params: HookParams): string {
  const lang = params.language ?? 'pt-BR';
  const isEn = lang === 'en';
  const isUrl = params.topic.startsWith('http');
  const isDetailed = !isUrl && params.topic.trim().length > 80;

  const audienceContext = params.audience
    ? (isEn ? `Target audience: ${params.audience}.` : `Público-alvo: ${params.audience}.`)
    : (isEn ? 'Target audience: general.' : 'Público-alvo: geral (Brasil).');

  const detailInstruction = isDetailed
    ? (isEn
        ? `IMPORTANT: The user described exactly what they want in the video. Use the context, tone and language of their description. Don't invent anything that isn't there. The hooks must faithfully reflect what they described.`
        : `IMPORTANTE: A pessoa descreveu exatamente o que quer no vídeo. Use o contexto, o tom e a linguagem da descrição dela. Não invente nada que não esteja ali. Os ganchos devem refletir fielmente o que ela descreveu.`)
    : (isEn
        ? `Use Google Search to find what is trending RIGHT NOW on TikTok, Instagram Reels and YouTube Shorts about this topic. Base hooks on real trends.`
        : `Use o Google Search para encontrar o que está bombando AGORA no Brasil no TikTok, Instagram Reels e YouTube Shorts sobre esse tema. Base os ganchos em tendências reais de março de 2026.`);

  const langInstruction = isEn
    ? `ALL output text must be in ENGLISH. Write casual American English — conversational, punchy, like talking to a friend. No formal or academic language.`
    : `Todo texto de saída deve ser em PORTUGUÊS BRASILEIRO. Escreva exatamente como uma pessoa fala. Se não diria isso pra um amigo no bar, reescreva.`;

  const voiceRule = isEn
    ? `ABSOLUTE RULE — VOICE & PERSPECTIVE:
NEVER write as if the video creator lived through something ("I did", "when I went through", "my story was"). This sounds fake and pushes viewers away.
Hooks must create IDENTIFICATION with the AUDIENCE — the viewer should think "this is about me", not "what an interesting story from this creator".
Talk about universal situations, real-world contradictions, or speak directly to the audience with "you", "we", "who hasn't".
FORBIDDEN: "I lost everything when...", "When I tried X, I...", "My biggest failure was..."
ALLOWED: "You wake up tired even after 8 hours of sleep?", "We spend years doing it right and nobody tells us what was wrong.", "Who hasn't done this — be honest."`
    : `REGRA ABSOLUTA — VOZ E PERSPECTIVA:
NUNCA escreva como se o criador do vídeo tivesse vivido algo ("eu fiz", "quando eu passei por", "minha história foi"). Isso soa falso e afasta quem assiste.
Os ganchos devem criar identificação na AUDIÊNCIA — a pessoa que assiste deve pensar "isso é sobre mim", não "que história interessante desse criador".
Fale sobre situações universais, contradições do mundo real, ou dirija-se diretamente à audiência com "você", "a gente", "quem nunca".
PROIBIDO: "Eu perdi tudo quando...", "Quando eu tentei X, eu...", "Minha maior falha foi..."
PERMITIDO: "Você acorda cansado mesmo dormindo 8 horas?", "A gente passa anos fazendo certo e ninguém fala o que estava errado.", "Quem nunca fez isso que atire a primeira pedra."`;

  const writingRules = isEn
    ? `WRITING RULES:
- MANDATORY STRUCTURE: 2 sentences. The FIRST is the punch — short, direct, stops the scroll. The SECOND develops or creates tension. Never reversed.
- Write exactly how people talk. If you wouldn't say it to a friend at a bar, rewrite it.
- No difficult words, no jargon, no ad-speak like "discover the secret" or "you won't believe".
- Casual, everyday, human language. Maximum 20 words per sentence.
- ${params.audience ? `Speak directly to: ${params.audience}` : 'General audience'}`
    : `REGRAS DE ESCRITA:
- ESTRUTURA OBRIGATÓRIA: 2 frases. A PRIMEIRA é o golpe de impacto — curta, direta, para o scroll na hora. A SEGUNDA desenvolve ou cria tensão. Nunca ao contrário.
- Escreva exatamente como uma pessoa fala. Se não diria isso pra um amigo no bar, reescreva.
- Sem palavras difíceis, sem jargão, sem frases de anúncio como "descubra o segredo" ou "você não vai acreditar".
- Linguagem do dia a dia, direta, humana. Máximo 20 palavras por frase.
- ${params.audience ? `Falar diretamente com: ${params.audience}` : 'Público geral brasileiro'}`;

  const triggers = isEn
    ? `Each hook uses a different trigger:

1. AHA — Show something familiar from an unexpected angle. Knock down a common belief.
   ✅ "Every diet works. The problem was never the diet."
   ❌ "I tried 10 diets and discovered the mistake was mine."

2. EMOTIONAL CONTRAST — Start with the opposite emotion of what you'll deliver. Tension → relief, fear → clarity.
   ✅ "You're doing everything right and it's still not working. And that's okay."
   ❌ "I was at rock bottom when I decided to change everything."

3. CURIOSITY GAP — Create a question in the viewer's mind without answering it yet.
   ✅ "There's one thing that separates people who grow from people who stay stuck. Almost nobody talks about it."
   ❌ "I discovered a secret that changed my life."

4. MENTAL IMAGE — Describe a scene, situation or dialogue the viewer can visualize.
   ✅ "You're on your phone at 11pm watching motivation reels while the thing you need to do stays untouched."
   ❌ "I remember one night I was on my phone and realized I was wasting time."

5. IDENTIFICATION — Make the audience think "that's me" or "I've been there". Straight to the pain or real situation.
   ✅ "Who hasn't put off the most important thing of the day to do literally anything else first."
   ❌ "I was the king of procrastination until I learned this."

6. COMPARISON — Put 2 options side by side and show which works better. The audience becomes the judge.
   ✅ "Some people spend $200/month on X, others spend $50 on Y — see which actually works."
   ❌ "I tested two methods and one is better than the other."

7. MYTH BUSTER — Take a popular belief and throw cold water on it. Generates anger/relief.
   ✅ "Everyone says you can only do this at 25. Lie. At 40 it's even better."
   ❌ "I discovered that what everyone says is wrong."

8. SPECIFIC NUMBER — Use concrete numbers. Remove the abstract.
   ✅ "94% of people make this mistake. Are you one of them?"
   ❌ "There are many things you should know."

9. COST OF INACTION — Show how much you lose by doing nothing. Create genuine urgency.
   ✅ "Every week you delay this, you're losing $500 in potential."
   ❌ "It's important to start now."`
    : `Cada gancho usa um gatilho diferente:

1. AHA — Mostra algo familiar de um ângulo inesperado. Derruba uma crença comum.
   ✅ "Toda dieta funciona. O problema nunca foi a dieta."
   ❌ "Eu tentei 10 dietas e descobri que o erro era meu."

2. CONTRASTE EMOCIONAL — Começa com a emoção oposta ao que vai entregar. Tensão → alívio, medo → clareza.
   ✅ "Você está fazendo tudo certo e mesmo assim não está funcionando. E tudo bem."
   ❌ "Eu estava no fundo do poço quando decidi mudar tudo."

3. LACUNA DE CURIOSIDADE — Cria uma pergunta na cabeça da pessoa sem responder ainda.
   ✅ "Existe uma coisa que separa quem progride de quem fica no lugar. Quase ninguém fala sobre isso."
   ❌ "Eu descobri um segredo que mudou minha vida."

4. IMAGEM MENTAL — Descreve uma cena, situação ou diálogo que a pessoa consegue visualizar.
   ✅ "Você está no celular às 23h reels de motivação enquanto o que precisa fazer continua parado."
   ❌ "Eu lembro de uma noite que fiquei no celular e percebi que estava desperdiçando tempo."

5. IDENTIFICAÇÃO — Faz a audiência pensar "isso sou eu" ou "já passei por isso". Direto pra dor ou situação real.
   ✅ "Quem nunca adiou a coisa mais importante do dia pra fazer qualquer outra coisa primeiro."
   ❌ "Eu era o rei da procrastinação até aprender isso aqui."

6. COMPARAÇÃO — Coloca 2 opções lado a lado e mostra qual é melhor. A audiência vira juíza.
   ✅ "Tem gente que gasta 200 conto por mês com X, e tem gente que gasta 50 com Y — vê qual funciona melhor."
   ❌ "Eu testei dois métodos e um é melhor que o outro."

7. DERRUBADOR DE MITO — Pega uma crença popular e joga água fria nela. Gera raiva/alívio.
   ✅ "Todo mundo diz que cê só consegue isso aos 25. Mentira. Aos 40 é melhor ainda."
   ❌ "Eu descobri que o que todo mundo diz tá errado."

8. ESPECÍFICO NUMÉRICO — Coloca números concretos. Tira o abstrato.
   ✅ "94% das pessoas cometem esse erro aqui. Cê é um desses?"
   ❌ "Há muitas coisas que você deveria saber."

9. CUSTO DE INAÇÃO — Mostra quanto você perde por ficar parado. Cria urgência genuína.
   ✅ "Cada semana que cê adia isso, você tá perdendo R$500 de potencial."
   ❌ "É importante começar agora."`;

  const jsonInstruction = isEn
    ? `Return ONLY valid JSON, array with:
- title: trigger name (e.g. 'Aha', 'Emotional Contrast', 'Curiosity Gap', 'Mental Image', 'Identification', 'Comparison', 'Myth Buster', 'Specific Number', 'Cost of Inaction')
- type: style in one phrase (e.g. 'Unexpected reframe', 'Starts at rock bottom', 'Side-by-side options', 'Breaking beliefs')
- content: the hook text in English. No quotes. Use casual, punchy, American English.`
    : `Retorne SOMENTE JSON válido, array com:
- title: nome do gatilho (ex: 'Aha', 'Contraste Emocional', 'Lacuna de Curiosidade', 'Imagem Mental', 'Identificação', 'Comparação', 'Derrubador de Mito', 'Específico Numérico', 'Custo de Inação')
- type: estilo em uma frase (ex: 'Reframe inesperado', 'Começa no fundo do poço', 'Opções lado a lado', 'Quebrando crenças')
- content: o texto do gancho em português. Sem aspas. Usa linguagem de bar, informal, brasileira de verdade.`;

  return `Hoje é março de 2026. ${detailInstruction}

${isEn ? 'Create 9 viral hooks for short-form video (TikTok/Reels), one for each trigger type listed below.' : 'Crie 9 ganchos virais para vídeo curto (TikTok/Reels), um para cada tipo de gatilho listado abaixo.'}

${langInstruction}

Tom: ${params.tone}
${isUrl ? (isEn ? 'Content URL' : 'URL do conteúdo') : (isEn ? 'What the user wants to talk about' : 'O que a pessoa quer falar')}: ${params.topic}
${audienceContext}

${voiceRule}

${writingRules}

${triggers}

${jsonInstruction}`;
}

// ─── Generate Hooks ──────────────────────────────────────────────────────────

export async function generateHooks(params: HookParams): Promise<any[]> {
  const isUrl = params.topic.startsWith('http');
  const tools: any[] = [{ googleSearch: {} }];
  if (isUrl) {
    tools.push({ urlContext: {} });
  }

  const response = await getAi().models.generateContent({
    model: "gemini-3.1-flash-lite-preview",
    contents: hooksPrompt(params),
    config: {
      tools,
      toolConfig: { includeServerSideToolInvocations: true },
      thinkingConfig: {
        thinkingLevel: ThinkingLevel.MEDIUM,
      },
    }
  });

  try {
    let text = response.text || "[]";
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(text);
  } catch (e) {
    console.error("Failed to parse hooks", e);
    return [];
  }
}

// ─── Generate Script ─────────────────────────────────────────────────────────

export async function generateScript(
  hookContent: string,
  duration: number = 30,
  params?: HookParams
): Promise<any[]> {
  const lang: ContentLanguage = params?.language ?? 'pt-BR';
  const isEn = lang === 'en';
  const isUrl = params?.topic.startsWith('http');
  const hasDetail = params?.topic && !isUrl && params.topic.trim().length > 80;

  let contextBlock = '';
  if (isUrl) {
    contextBlock = isEn
      ? `The video is based on content from this link: ${params!.topic}. Use only real facts and information from the link. Don't make anything up.`
      : `O vídeo é baseado no conteúdo deste link: ${params!.topic}. Use apenas fatos e informações reais do link. Não invente nada.`;
  } else if (hasDetail) {
    contextBlock = isEn
      ? `The user described exactly what they want in the video:\n"${params!.topic}"\n\nThe script MUST be faithful to this description. Use the words, tone and context they provided. Don't substitute with a generic made-up story.`
      : `A pessoa descreveu exatamente o que quer no vídeo:\n"${params!.topic}"\n\nO roteiro DEVE ser fiel a essa descrição. Use as palavras, o tom e o contexto que ela forneceu. Não substitua por uma história genérica inventada.`;
  } else if (params?.topic) {
    contextBlock = isEn
      ? `Video topic: ${params.topic}.`
      : `Tema do vídeo: ${params.topic}.`;
  }

  const audienceBlock = params?.audience
    ? (isEn ? `Audience: ${params.audience}.` : `Público: ${params.audience}.`)
    : '';

  const prompt = isEn
    ? `Create a video script of EXACTLY ${duration} seconds. ${contextBlock} ${audienceBlock}

ABSOLUTE RULE — VOICE & PERSPECTIVE:
NEVER write the STORY as if the video creator lived the situation ("I used to", "I decided", "my routine was", "when I tried").
This sounds fake, because most of the time the person didn't live through that — and the audience can tell.
Instead, use the AUDIENCE's perspective ("you used to", "we do this", "anyone who's been through") or describe the scenario universally and impersonally.
FORBIDDEN in STORY: "I used to do X...", "When I decided Y...", "My routine was Z..."
ALLOWED in STORY: "You've probably done this...", "We spend months doing X without realizing that...", "Everyone who's tried Y knows that..."

MANDATORY STRUCTURE in this order:
1. HOOK — Opening hook. Use EXACTLY this text: "${hookContent}"
2. STORY — Real conflict, turning point and positive consequence. Write from the audience's perspective ("you", "we") or universally — never as a personal confession from the creator. Talk like a real person.
3. DELIVER — The main lesson, tip or idea. Flows naturally from the story. Only appears here.
4. CTA — Direct call to action. E.g.: "Follow for more", "Drop a comment", "Save this video".

RULES:
- Stay faithful to the context: use what the user described. Don't invent situations they didn't mention.
- Simple language. Like a real conversation, not a textbook.
- Conflict is mandatory in STORY. No conflict, no interest.
- Adjust the number of blocks to fit ${duration} seconds.
- ALL output must be in ENGLISH.`
    : `Crie um roteiro de vídeo de EXATAMENTE ${duration} segundos. ${contextBlock} ${audienceBlock}

REGRA ABSOLUTA — VOZ E PERSPECTIVA:
NUNCA escreva a STORY como se o criador do vídeo tivesse vivido a situação ("eu vivia", "eu decidi", "minha rotina era", "quando eu tentei").
Isso soa falso, porque na maioria das vezes a pessoa não viveu aquilo — e o público percebe.
Em vez disso, use a perspectiva da AUDIÊNCIA ("você vivia", "a gente faz isso", "quem já passou por") ou descreva o cenário de forma universal e impessoal.
PROIBIDO na STORY: "Eu vivia fazendo X...", "Quando eu decidi Y...", "Minha rotina era Z..."
PERMITIDO na STORY: "Você provavelmente já fez isso...", "A gente passa meses fazendo X sem perceber que...", "Todo mundo que já tentou Y sabe que..."

ESTRUTURA OBRIGATÓRIA nessa ordem:
1. HOOK — Gancho de abertura. Use EXATAMENTE este texto: "${hookContent}"
2. STORY — Conflito real, virada e consequência positiva. Escreva na perspectiva da audiência ("você", "a gente") ou de forma universal — nunca como confissão pessoal do criador. Fala como alguém fala no dia a dia.
3. DELIVER — A lição, dica ou ideia principal. Flui naturalmente da história. Só aparece aqui.
4. CTA — Chamada pra ação direta. Ex: "Segue pra mais", "Comenta o que achou", "Salva esse vídeo".

REGRAS:
- Fiel ao contexto: use o que a pessoa descreveu. Não invente situações que ela não mencionou.
- Linguagem simples. Como uma conversa real, não texto de livro.
- Conflito obrigatório na STORY. Sem conflito, sem interesse.
- Ajuste o número de blocos para caber em ${duration} segundos.`;

  const sectionDesc = isEn
    ? "Part of the script: HOOK, STORY, DELIVER or CTA"
    : "Parte do roteiro: HOOK, STORY, DELIVER ou CTA";
  const videoDesc = isEn
    ? "What to show on screen (visual direction)"
    : "O que mostrar na tela (direção visual)";
  const audioDesc = isEn
    ? "What to say (spoken text)"
    : "O que falar (texto falado)";

  const response = await getAi().models.generateContent({
    model: "gemini-3.1-flash-lite-preview",
    contents: prompt,
    config: {
      systemInstruction: COPYWRITING_RULES,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            section: {
              type: Type.STRING,
              description: sectionDesc,
              enum: ["HOOK", "STORY", "DELIVER", "CTA"]
            },
            video: { type: Type.STRING, description: videoDesc },
            audio: { type: Type.STRING, description: audioDesc }
          },
          required: ["section", "video", "audio"]
        }
      }
    }
  });

  try {
    const text = response.text || "[]";
    return JSON.parse(text);
  } catch (e) {
    console.error("Failed to parse script", e);
    return [];
  }
}

// ─── Generate Carousel ───────────────────────────────────────────────────────

export async function generateCarousel(
  scriptParts: { section: string; audio: string }[],
  slideCount: number = 5,
  params?: HookParams
): Promise<CarouselContent | null> {
  const lang: ContentLanguage = params?.language ?? 'pt-BR';
  const isEn = lang === 'en';
  const hasScript = scriptParts.length > 0;
  const hasCustomText = !!params?.customText;
  const scriptText = hasScript ? scriptParts.map(p => `[${p.section}] ${p.audio}`).join('\n') : '';
  const audienceBlock = params?.audience
    ? (isEn ? `Audience: ${params.audience}.` : `Público: ${params.audience}.`)
    : '';
  const topicBlock = params?.topic
    ? (isEn ? `Topic: ${params.topic}.` : `Tema: ${params.topic}.`)
    : '';
  const toneBlock = params?.tone
    ? (isEn ? `Tone: ${params.tone}.` : `Tom: ${params.tone}.`)
    : (isEn ? 'Tone: educational — practical and clear.' : 'Tom: educativo — prático e claro.');

  const isLaunch = params?.tone?.toLowerCase().includes('lançamento') || params?.tone?.toLowerCase().includes('lancamento') || params?.tone?.toLowerCase().includes('launch');

  const launchInstructions = isLaunch
    ? (isEn
      ? `

LAUNCH MODE — STRUCTURE (MANDATORY):
This carousel announces a launch and showcases what's new. Apply this structure:
- COVER: hook that announces the launch without giving everything away. Promises what the carousel reveals.
- SLIDE 01 (context): What is being launched, in a simple explanation. Who it's for.
- SLIDE 02 (motive): Why this is being launched NOW. What problem it solves or opportunity it opens.
- MIDDLE SLIDES (novelties): ONE novelty per slide. Each one needs: clear name + what it does + concrete example of how it changes the user's life.
- LAST CONTENT SLIDE (impact): What all of this together delivers in practice. The result for whoever takes advantage.
- CLOSE: Specific action invitation (comment a keyword to receive a link, join the waitlist, check link in bio).

GOLDEN RULE: If a slide can be summarized as "there's something new" or "this changes everything" without saying WHAT EXACTLY changes, it's empty. Rewrite.
Each novelty must answer: what + how it works + what the person gains.

TONE: discovery and genuine excitement, never forced commercial. Sound like showing a friend something cool, not selling.`
      : `

MODO LANÇAMENTO — ESTRUTURA (OBRIGATÓRIA):
Este carrossel anuncia um lançamento e mostra as novidades. Aplique esta estrutura:
- CAPA: hook que anuncia o lançamento sem entregar tudo. Promete o que o carrossel vai revelar.
- SLIDE 01 (contexto): O que está sendo lançado, em uma explicação simples. Pra quem é.
- SLIDE 02 (motivo): Por que está sendo lançado AGORA. Que problema resolve ou que oportunidade abre.
- SLIDES DO MEIO (novidades): UMA novidade por slide. Cada uma com: nome claro + o que faz + exemplo concreto de como muda a vida de quem usa.
- ÚLTIMO SLIDE DE CONTEÚDO (impacto): O que tudo isso junto entrega na prática. O resultado pra quem aproveitar.
- FECHAMENTO: Convite pra ação específica (comentar palavra-chave pra receber link, entrar na lista de espera, ver link na bio).

REGRA DE OURO: Se o slide pode ser resumido em "tem novidade" ou "vai mudar tudo" sem dizer O QUE EXATAMENTE muda, ele tá vazio. Reescreve.
Cada novidade precisa responder: o quê + como funciona + o que a pessoa ganha.

TOM: descoberta e entusiasmo verdadeiro, nunca comercial forçado. Soa como mostrar pra um amigo algo legal, não vender.`)
    : '';

  const sourceBlock = hasCustomText
    ? (isEn ? `USER TEXT (transform into carousel):\n${params!.customText}` : `TEXTO DO USUÁRIO (transforme em carrossel):\n${params!.customText}`)
    : hasScript
    ? (isEn ? `BASE SCRIPT:\n${scriptText}` : `ROTEIRO BASE:\n${scriptText}`)
    : (isEn ? `Create a viral educational carousel about the given topic.` : `Crie um carrossel educativo e viral sobre o tema fornecido.`);

  const prompt = isEn
    ? `Expert in viral social media carousels.
${hasCustomText ? 'Transform the text below into a viral carousel, breaking ideas into clear and concise slides.' : 'Transform this content into a viral carousel.'}

${topicBlock} ${audienceBlock} ${toneBlock}

${sourceBlock}
${launchInstructions}

Direct, casual language in ENGLISH.
Content slides: ${slideCount}

Rules: short sentences, no em-dashes (—), no formal words, direct language. ALL output in English.

Return ONLY valid JSON:
{
  "cover": {
    "eyebrow": "hook 2-4 words UPPERCASE",
    "title": "impactful title max 8 words",
    "sub": "subtitle 1-2 direct sentences",
    "cta": "button text e.g.: Swipe to see →"
  },
  "slides": [
    {"num": "01", "title": "title max 5 words", "desc": "description 2-3 sentences", "pill": "concrete data or result"}
  ],
  "close": {
    "q": "engagement question without the last word",
    "qHighlight": "last word",
    "sub": "complement 1-2 sentences",
    "cta": "call to comment or share"
  }
}
Generate exactly ${slideCount} slides numbered "01" to "${String(slideCount).padStart(2, '0')}".`
    : `Especialista em carrosséis virais para redes sociais.
${hasCustomText ? 'Transforme o texto abaixo em um carrossel viral, quebrando as ideias em slides claros e concisos.' : 'Transforme este conteúdo em um carrossel viral.'}

${topicBlock} ${audienceBlock} ${toneBlock}

${sourceBlock}
${launchInstructions}

Linguagem direta, informal, brasileira.
Slides de conteúdo: ${slideCount}

Regras: frases curtas, sem travessão (—), sem palavras formais, linguagem direta.

Retorne SOMENTE JSON válido:
{
  "cover": {
    "eyebrow": "gancho 2-4 palavras em maiúsculas",
    "title": "título impactante máx 8 palavras",
    "sub": "subtítulo 1-2 frases diretas",
    "cta": "texto do botão ex: Arrasta para ver →"
  },
  "slides": [
    {"num": "01", "title": "título máx 5 palavras", "desc": "descrição 2-3 frases", "pill": "dado ou resultado concreto"}
  ],
  "close": {
    "q": "pergunta de engajamento sem a última palavra",
    "qHighlight": "última palavra",
    "sub": "complemento 1-2 frases",
    "cta": "chamada para comentar ou compartilhar"
  }
}
Gere exatamente ${slideCount} slides numerados de "01" a "${String(slideCount).padStart(2, '0')}".`;

  const response = await getAi().models.generateContent({
    model: "gemini-3.1-flash-lite-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      thinkingConfig: {
        thinkingLevel: ThinkingLevel.MEDIUM,
      },
    }
  });

  try {
    let text = response.text || "{}";
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(text);
  } catch (e) {
    console.error("Failed to parse carousel", e);
    return null;
  }
}

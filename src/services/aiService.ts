import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { HookParams, CarouselContent, ContentLanguage, ScriptStyle, YapType } from "../types";
import { COPYWRITING_RULES } from "./copywritingRules";
import { getGeminiKey, getWriteProvider, hasAnthropicKey } from "./apiKey";
import { claudeGenerateText } from "./claudeService";

function getAi(): GoogleGenAI {
  const key = getGeminiKey();
  if (!key) {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({ apiKey: key });
}

// true quando a pessoa escolheu escrever com o Claude e tem chave Anthropic
function useClaude(): boolean {
  return getWriteProvider() === 'claude' && hasAnthropicKey();
}

// Extrai JSON de um texto (Claude às vezes embrulha em ```json ... ```)
function parseJsonLoose(text: string): any {
  let t = (text || '').replace(/```json/gi, '').replace(/```/g, '').trim();
  const first = Math.min(...['[', '{'].map(c => { const i = t.indexOf(c); return i === -1 ? Infinity : i; }));
  if (first !== Infinity) t = t.slice(first);
  return JSON.parse(t);
}

// ─── Language-aware prompt helpers ────────────────────────────────────────────

function langLabel(lang: ContentLanguage) {
  return lang === 'en' ? 'English' : 'Portuguese (Brazilian)';
}

function hooksPrompt(params: HookParams, sourceBrief?: string): string {
  const lang = params.language ?? 'pt-BR';
  const isEn = lang === 'en';
  const isUrl = params.topic.startsWith('http');
  const isDetailed = !isUrl && params.topic.trim().length > 80;
  const isYap = params.scriptStyle === 'yap';
  const yapCommentary = isYap && params.yapLived === false;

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

  const voiceRule = isYap
    ? (yapCommentary
        ? (isEn
            ? `VOICE RULE — YAP / COMMENTARY:
First-person conversational voice (bar-talk, spontaneous), BUT you are COMMENTING/REACTING/ANNOUNCING — NOT telling a lived personal story. Don't claim you tested/felt/did it.
Open with a reaction or a strong honest take ("ok this is wild", "they just dropped this and...", "nobody's talking about this but...").
Never invent facts/numbers/dangers — only what's real/in context. No alarmist fear-bait. Short sentences.
GOOD: "Ok, they just launched something kind of insane.", "Nobody's talking about this but it changes everything."`
            : `REGRA DE VOZ — YAP / COMENTÁRIO:
Voz conversacional em 1ª pessoa (papo reto, espontâneo), MAS você está COMENTANDO/REAGINDO/ANUNCIANDO — NÃO contando uma vivência pessoal. Não diga que testou/sentiu/fez.
Abra com uma reação ou opinião sincera forte ("cara, isso é meio surreal", "acabaram de lançar e olha...", "ninguém tá falando disso, mas...").
Nunca invente fatos/números/perigos — só o que é real/está no contexto. Sem fear-bait alarmista. Frases curtas.
BOM: "Acabaram de lançar uma parada meio surreal.", "Ninguém tá comentando isso, mas muda tudo."`)
        : (isEn
        ? `VOICE RULE — YAP STYLE:
These hooks open a conversational monologue, so they CAN be first person ("I", "me") — like the start of a rant/venting straight to camera, bar-talk, spontaneous.
Open a loop or drop a strong personal take that makes the viewer stay ("the craziest part is...", "nobody told me that...").
Still aim for IDENTIFICATION — the viewer thinks "same" — but the voice is personal and raw. Short sentences.
GOOD: "I wasted 3 years doing this wrong and nobody warned me.", "Ok I need to talk about something that's driving me crazy."`
        : `REGRA DE VOZ — ESTILO YAP:
Esses ganchos abrem um monólogo conversacional, então PODEM ser em 1ª pessoa ("eu", "comigo") — como o começo de um desabafo/papo reto direto pra câmera, tom de bar, espontâneo.
Abra um loop ou solte uma opinião pessoal forte que segura a pessoa ("a parte mais louca é que...", "ninguém me falou que...").
Mesmo assim mire IDENTIFICAÇÃO — a pessoa pensa "é exatamente isso" — mas a voz é pessoal e crua. Frases curtas.
BOM: "Eu perdi 3 anos fazendo isso errado e ninguém me avisou.", "Preciso falar de uma coisa que tá me deixando louco."`))
    : (isEn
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
PERMITIDO: "Você acorda cansado mesmo dormindo 8 horas?", "A gente passa anos fazendo certo e ninguém fala o que estava errado.", "Quem nunca fez isso que atire a primeira pedra."`);

  const writingRules = isEn
    ? `WRITING RULES:
- MANDATORY STRUCTURE: 2 sentences. The FIRST is the punch — short, direct, stops the scroll. The SECOND develops or creates tension. Never reversed.
- Write exactly how people talk. If you wouldn't say it to a friend at a bar, rewrite it.
- No difficult words, no jargon, no ad-speak like "discover the secret" or "you won't believe". A non-technical person must get it instantly. If a term is technical, swap it for an everyday one.
- NEVER invent facts, numbers, dangers or features. Use only what's real / in the context. No alarmist fear-bait or made-up scary claims.
- Casual, everyday, human language. Maximum 20 words per sentence.
- ${params.audience ? `Speak directly to: ${params.audience}` : 'General audience'}`
    : `REGRAS DE ESCRITA:
- ESTRUTURA OBRIGATÓRIA: 2 frases. A PRIMEIRA é o golpe de impacto — curta, direta, para o scroll na hora. A SEGUNDA desenvolve ou cria tensão. Nunca ao contrário.
- Escreva exatamente como uma pessoa fala. Se não diria isso pra um amigo no bar, reescreva.
- Sem palavras difíceis, sem jargão, sem frases de anúncio como "descubra o segredo" ou "você não vai acreditar". Uma pessoa não-técnica tem que entender de primeira. Se um termo for técnico, troque por um do dia a dia.
- NUNCA invente fatos, números, perigos ou funcionalidades. Use só o que é real / está no contexto. Sem fear-bait alarmista nem afirmação assustadora inventada.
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

  // Yap não usa os gatilhos engessados de copywriting — usa aberturas naturais de monólogo, variadas.
  const yapTriggers = isEn
    ? `Each hook is a DIFFERENT natural way to OPEN a monologue (not a copywriting formula). Make them sound like a real person starting to talk. Vary across these angles:
1. STRONG TAKE — a blunt honest opinion. "this is the most underrated thing right now."
2. REACTION / NEWS — react to something fresh. "ok they just dropped this and it's wild."
3. NOBODY SAYS — "nobody's talking about this, but..."
4. CONTRADICTION — "everyone thinks X. it's actually the opposite."
5. CASUAL CURIOSITY — "there's this new thing that's kinda surreal."
6. GENUINE QUESTION — "have you ever stopped to think..."
7. SMALL EPIPHANY — "I noticed something..."
8. HONEST CONFESSION — "I'll be real, I was skeptical..."
9. COLD OPEN — drop straight into the middle of it.
Don't fabricate facts. Follow the VOICE RULE above (commentary vs lived).`
    : `Cada gancho é um JEITO DIFERENTE e NATURAL de ABRIR um monólogo (não uma fórmula de copy). Tem que soar como alguém de verdade começando a falar. Varie entre estes ângulos:
1. TAKE FORTE — uma opinião sincera e direta. "essa é a parada mais subestimada do momento."
2. REAÇÃO / NOVIDADE — reage a algo recente. "cara, acabaram de lançar isso e é surreal."
3. NINGUÉM FALA — "ninguém tá comentando isso, mas..."
4. CONTRADIÇÃO — "todo mundo acha X. é exatamente o contrário."
5. CURIOSIDADE CASUAL — "tem uma parada nova que é meio surreal."
6. PERGUNTA GENUÍNA — "você já parou pra pensar..."
7. PEQUENA EPIFANIA — "reparei numa coisa..."
8. CONFISSÃO SINCERA — "vou ser sincero, eu tava cético..."
9. COLD OPEN — já começa no meio do assunto.
Não invente fatos. Siga a REGRA DE VOZ acima (comentário vs vivência).`;

  const yapJson = isEn
    ? `Return ONLY valid JSON, array with:
- title: the opening angle (e.g. 'Strong take', 'Reaction', 'Nobody says', 'Contradiction', 'Casual curiosity', 'Genuine question', 'Small epiphany', 'Honest confession', 'Cold open')
- type: one short phrase describing the vibe
- content: the hook text in English. No quotes. Casual, like a real person starting to talk. 1-2 short sentences.`
    : `Retorne SOMENTE JSON válido, array com:
- title: o ângulo de abertura (ex: 'Take forte', 'Reação', 'Ninguém fala', 'Contradição', 'Curiosidade casual', 'Pergunta genuína', 'Pequena epifania', 'Confissão sincera', 'Cold open')
- type: uma frase curta descrevendo a vibe
- content: o texto do gancho em português. Sem aspas. Casual, como alguém de verdade começando a falar. 1-2 frases curtas.`;

  const triggersBlock = isYap ? yapTriggers : triggers;
  const jsonBlock = isYap ? yapJson : jsonInstruction;
  const introLine = isYap
    ? (isEn ? 'Create 9 hooks for a Yap-style short-form video (a talking-to-camera monologue). Each opens the monologue a different way (see angles below).' : 'Crie 9 ganchos pra um vídeo curto estilo Yap (monólogo falando pra câmera). Cada um abre o monólogo de um jeito diferente (veja os ângulos abaixo).')
    : (isEn ? 'Create 9 viral hooks for short-form video (TikTok/Reels), one for each trigger type listed below.' : 'Crie 9 ganchos virais para vídeo curto (TikTok/Reels), um para cada tipo de gatilho listado abaixo.');

  const briefBlock = sourceBrief && sourceBrief.trim()
    ? (isEn
        ? `\nVALIDATED CONTEXT (real facts gathered/checked online — base the hooks on this, don't contradict it):\n${sourceBrief.trim()}\n`
        : `\nCONTEXTO VALIDADO (fatos reais coletados/checados online — baseie os ganchos nisto, não contrarie):\n${sourceBrief.trim()}\n`)
    : '';

  return `Hoje é março de 2026. ${detailInstruction}

${introLine}

${langInstruction}

Tom: ${params.tone}
${isUrl ? (isEn ? 'Content URL' : 'URL do conteúdo') : (isEn ? 'What the user wants to talk about' : 'O que a pessoa quer falar')}: ${params.topic}
${audienceContext}
${briefBlock}

${voiceRule}

${writingRules}

${triggersBlock}

${jsonBlock}`;
}

// ─── Gather Source Context (grounding) ───────────────────────────────────────
// Valida o link / busca info atual ANTES de gerar. Usa tools (search + urlContext),
// SEM responseSchema (schema + tools não combinam de forma confiável), retornando
// um brief factual em texto que alimenta tanto os ganchos quanto o roteiro.

export async function gatherSourceContext(params: HookParams): Promise<string> {
  const isEn = (params.language ?? 'pt-BR') === 'en';
  const isUrl = params.topic.startsWith('http');
  const tools: any[] = [{ googleSearch: {} }];
  if (isUrl) tools.push({ urlContext: {} });

  const prompt = isEn
    ? `Today is March 2026. ${isUrl
        ? `Read this link and extract the real, concrete facts from it: ${params.topic}`
        : `Research this topic online: "${params.topic}"`}
Then run a quick search to validate and bring the MOST CURRENT information about it.
Return a concise factual brief (max ~12 bullet points) with: key facts, numbers/dates, names, and anything recent and relevant. Only verified facts — if something can't be confirmed, leave it out. No intro, no conclusion, just the brief.`
    : `Hoje é março de 2026. ${isUrl
        ? `Leia este link e extraia os fatos reais e concretos dele: ${params.topic}`
        : `Pesquise esse tema online: "${params.topic}"`}
Depois faça uma busca rápida pra validar e trazer as informações MAIS ATUAIS sobre isso.
Retorne um brief factual e enxuto (máx ~12 tópicos) com: fatos principais, números/datas, nomes e o que houver de recente e relevante. Só fatos verificados — se algo não der pra confirmar, deixe de fora. Sem introdução, sem conclusão, só o brief.`;

  try {
    const response = await getAi().models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        tools,
        toolConfig: { includeServerSideToolInvocations: true },
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
      }
    });
    return (response.text || '').trim();
  } catch (e) {
    console.error('gatherSourceContext failed', e);
    return '';
  }
}

// ─── Generate Hooks ──────────────────────────────────────────────────────────

export async function generateHooks(params: HookParams, sourceBrief?: string): Promise<any[]> {
  const isUrl = params.topic.startsWith('http');
  const hasBrief = !!(sourceBrief && sourceBrief.trim());
  const isEn = (params.language ?? 'pt-BR') === 'en';

  // Provedor Claude: escreve com base no prompt + brief (grounding já veio do Gemini)
  if (useClaude()) {
    const jsonRule = isEn
      ? '\n\nReturn ONLY the JSON array, no extra text, no markdown fences.'
      : '\n\nRetorne SOMENTE o array JSON, sem texto extra, sem cercas de markdown.';
    try {
      const txt = await claudeGenerateText(COPYWRITING_RULES, hooksPrompt(params, sourceBrief) + jsonRule);
      return parseJsonLoose(txt);
    } catch (e) {
      console.error('Claude hooks failed', e);
      return [];
    }
  }

  // Se já temos o brief validado, não refetch — só usa o texto. Senão, usa tools.
  const config: any = {
    thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
  };
  if (!hasBrief) {
    const tools: any[] = [{ googleSearch: {} }];
    if (isUrl) tools.push({ urlContext: {} });
    config.tools = tools;
    config.toolConfig = { includeServerSideToolInvocations: true };
  }

  const response = await getAi().models.generateContent({
    model: "gemini-3.5-flash",
    contents: hooksPrompt(params, sourceBrief),
    config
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

// ─── Script Styles ───────────────────────────────────────────────────────────
// Cada estilo redefine a VOZ e o CORPO (seções 2-4). As 4 seções continuam
// HOOK/STORY/DELIVER/CTA — o estilo vive no texto e na perspectiva, não em novos rótulos.

interface ScriptStyleDef {
  voicePt: string;
  voiceEn: string;
  bodyPt: string;
  bodyEn: string;
}

const SCRIPT_STYLES: Record<ScriptStyle, ScriptStyleDef> = {
  narrativa: {
    voicePt: `REGRA ABSOLUTA — VOZ E PERSPECTIVA:
NUNCA escreva a STORY como se o criador tivesse vivido a situação ("eu vivia", "eu decidi", "minha rotina era").
Isso soa falso — o público percebe. Use a perspectiva da AUDIÊNCIA ("você vivia", "a gente faz isso", "quem já passou por") ou de forma universal e impessoal.
PROIBIDO na STORY: "Eu vivia fazendo X...", "Quando eu decidi Y..."
PERMITIDO na STORY: "Você provavelmente já fez isso...", "A gente passa meses fazendo X sem perceber que..."`,
    voiceEn: `ABSOLUTE RULE — VOICE & PERSPECTIVE:
NEVER write the STORY as if the creator lived the situation ("I used to", "I decided", "my routine was").
It sounds fake — the audience can tell. Use the AUDIENCE's perspective ("you used to", "we do this", "anyone who's been through") or describe it universally and impersonally.
FORBIDDEN in STORY: "I used to do X...", "When I decided Y..."
ALLOWED in STORY: "You've probably done this...", "We spend months doing X without realizing..."`,
    bodyPt: `2. STORY — Conflito real, virada e consequência positiva. Perspectiva da audiência ("você", "a gente") ou universal — nunca confissão pessoal. Conflito é obrigatório, sem conflito não tem interesse.
3. DELIVER — A lição, dica ou ideia principal. Flui naturalmente da história. Só aparece aqui.
4. CTA — Chamada pra ação direta. Ex: "Segue pra mais", "Comenta o que achou", "Salva esse vídeo".`,
    bodyEn: `2. STORY — Real conflict, turning point and positive consequence. Audience's perspective ("you", "we") or universal — never a personal confession. Conflict is mandatory; no conflict, no interest.
3. DELIVER — The main lesson, tip or idea. Flows naturally from the story. Only appears here.
4. CTA — Direct call to action. E.g.: "Follow for more", "Drop a comment", "Save this video".`,
  },
  yap: {
    voicePt: `REGRA DE VOZ — ESTILO YAP:
Escreva em PRIMEIRA PESSOA, como um monólogo conversacional, falando direto pra câmera como quem desabafa com um amigo. A pessoa É a história.
Tom de bar, cru, espontâneo (mas pensado). Frases curtas (5-12 palavras). Use conectivos naturais espalhados: "tipo", "sabe", "então", "olha", "aí", "mas tipo".
Pode usar tangente — desviar do ponto — DESDE QUE volte ("aliás... não, espera, deixa eu focar"). Detalhe específico e pessoal vale ouro (o que só você viveu).
EVITE: tom corporativo, frase de livro, divagação que não volta, mais de um assunto. UMA ideia central só.`,
    voiceEn: `VOICE RULE — YAP STYLE:
Write in FIRST PERSON, as a conversational monologue, straight to camera like venting to a friend. The person IS the story.
Raw, spontaneous bar-talk (but planned). Short sentences (5-12 words). Sprinkle natural fillers: "like", "you know", "so", "look", "and then", "but like".
Tangents are fine — drift off — AS LONG AS you come back ("anyway... no wait, let me focus"). Specific personal detail is gold (what only you lived).
AVOID: corporate tone, bookish sentences, rambling that never returns, more than one topic. ONE central idea only.`,
    bodyPt: `2. STORY — Setup MÍNIMO + escalada. Abra um loop logo no começo ("a parte mais louca é que...") e segura ele. Use micro-suspense ("e o pior é que...") e suba a energia. Primeira pessoa, conversacional.
3. DELIVER — O PICO: a sacada/revelação/punchline. O que você quer que a pessoa lembre. Fecha o loop que você abriu.
4. CTA — Implícito e natural, que provoca comentário sem pedir de forma óbvia. Ex: "me fala se só eu acho isso", "comenta aí se já passou por isso".`,
    bodyEn: `2. STORY — MINIMAL setup + escalation. Open a loop early ("the craziest part is...") and hold it. Use micro-suspense ("and the worst part is...") and raise the energy. First person, conversational.
3. DELIVER — The PEAK: the insight/revelation/punchline. What you want them to remember. Closes the loop you opened.
4. CTA — Implicit and natural, provoking a comment without asking obviously. E.g.: "tell me it's not just me", "comment if you've been through this".`,
  },
  lancamento: {
    voicePt: `REGRA DE VOZ — LANÇAMENTO:
Tom direto e persuasivo, com energia de quem tem algo importante pra revelar. Cria desejo e urgência sem ser brega. Pode falar com a audiência ("você").`,
    voiceEn: `VOICE RULE — LAUNCH:
Direct, persuasive tone, the energy of someone with something important to reveal. Build desire and urgency without being cheesy. Speak to the audience ("you").`,
    bodyPt: `2. STORY — Nomeie a DOR e agite: o problema que a audiência sente hoje, o custo de continuar assim. Faz a pessoa se ver na situação.
3. DELIVER — A REVELAÇÃO: a solução/novidade/oferta + uma prova rápida (resultado, número, transformação). Por que isso resolve a dor.
4. CTA — Urgência clara e específica. Ex: "as vagas abrem hoje", "link na bio, é por tempo limitado", "não fica de fora".`,
    bodyEn: `2. STORY — Name the PAIN and agitate: the problem the audience feels now, the cost of staying there. Make them see themselves in it.
3. DELIVER — The REVEAL: the solution/news/offer + quick proof (result, number, transformation). Why it solves the pain.
4. CTA — Clear, specific urgency. E.g.: "spots open today", "link in bio, limited time", "don't miss out".`,
  },
  tutorial: {
    voicePt: `REGRA DE VOZ — TUTORIAL:
Clara e didática, mas casual — como quem ensina um amigo, não um professor. Direto ao ponto, sem enrolação. Pode usar primeira pessoa ("eu faço assim").`,
    voiceEn: `VOICE RULE — TUTORIAL:
Clear and instructional, but casual — like teaching a friend, not a professor. Straight to the point, no fluff. First person is fine ("here's how I do it").`,
    bodyPt: `2. STORY — Contexto rápido (pra quem é, o que vão conseguir) + os PASSOS numerados, na ordem. Cada passo curto e acionável.
3. DELIVER — O RESULTADO: o que a pessoa alcança seguindo os passos. Amarra o porquê de funcionar.
4. CTA — Salvar/compartilhar. Ex: "salva pra não esquecer", "manda pra quem precisa ver isso".`,
    bodyEn: `2. STORY — Quick context (who it's for, what they'll achieve) + the numbered STEPS, in order. Each step short and actionable.
3. DELIVER — The RESULT: what they get by following the steps. Tie in why it works.
4. CTA — Save/share. E.g.: "save it so you don't forget", "send this to someone who needs it".`,
  },
  contrarian: {
    voicePt: `REGRA DE VOZ — POLÊMICO:
Convicção total, opinião forte, sem medo de contrariar o senso comum. Tom de quem vai provar um ponto. Pode usar primeira pessoa ("eu acho", "discordo").`,
    voiceEn: `VOICE RULE — CONTRARIAN:
Full conviction, strong opinion, unafraid to go against common sense. The tone of someone about to prove a point. First person is fine ("I think", "I disagree").`,
    bodyPt: `2. STORY — A AFIRMAÇÃO OUSADA (contra o que todo mundo acha) + a DEFESA: por que o senso comum está errado. Argumenta com firmeza.
3. DELIVER — A PROVA: o exemplo, dado ou raciocínio que valida sua posição. O argumento que fecha a discussão.
4. CTA — Provoca debate. Ex: "concorda ou discorda? comenta", "muda minha opinião nos comentários".`,
    bodyEn: `2. STORY — The BOLD CLAIM (against what everyone believes) + the DEFENSE: why common sense is wrong. Argue firmly.
3. DELIVER — The PROOF: the example, data or reasoning that validates your stance. The argument that ends the debate.
4. CTA — Provoke debate. E.g.: "agree or disagree? comment", "change my mind in the comments".`,
  },
};

// Subtipos de Yap — sobrescrevem o CORPO (seções 2-4) mantendo a voz base do Yap.
const YAP_SUBTYPES: Record<YapType, { bodyPt: string; bodyEn: string }> = {
  storytime: {
    bodyPt: `2. STORY — Setup MÍNIMO + escalada da história. Abre um loop logo no começo ("a parte mais louca é que...") e segura. Micro-suspense, sobe a energia. 1ª pessoa.
3. DELIVER — O PICO: a punchline / a virada / o que aconteceu de fato. Fecha o loop.
4. CTA — Implícito: "me fala se só eu passo por isso", "comenta se já viveu algo assim".`,
    bodyEn: `2. STORY — MINIMAL setup + story escalation. Open a loop early ("the craziest part is...") and hold it. Micro-suspense, rising energy. First person.
3. DELIVER — The PEAK: the punchline / the twist / what actually happened. Close the loop.
4. CTA — Implicit: "tell me it's not just me", "comment if you've lived this".`,
  },
  hottake: {
    bodyPt: `2. STORY — A AFIRMAÇÃO OUSADA (sua opinião forte, contra o senso comum) + a DEFESA pessoal: por que você pensa assim. 1ª pessoa, convicção.
3. DELIVER — O argumento que FECHA: o exemplo ou raciocínio que prova seu ponto.
4. CTA — Provoca debate: "concorda ou acha que tô errado? comenta", "muda minha cabeça aí embaixo".`,
    bodyEn: `2. STORY — The BOLD CLAIM (your strong opinion, against common sense) + your personal DEFENSE: why you think so. First person, conviction.
3. DELIVER — The argument that CLOSES it: the example or reasoning that proves your point.
4. CTA — Provoke debate: "agree or think I'm wrong? comment", "change my mind below".`,
  },
  ensinar: {
    bodyPt: `2. STORY — O PROBLEMA que a pessoa vive + a SACADA que você descobriu (1ª pessoa: "demorei pra sacar isso"). Casual, sem parecer aula.
3. DELIVER — COMO APLICAR: 1 passo simples e prático que a pessoa faz hoje.
4. CTA — "salva pra não esquecer", "marca alguém que precisa disso".`,
    bodyEn: `2. STORY — The PROBLEM people face + the INSIGHT you discovered (first person: "took me a while to get this"). Casual, not lecture-y.
3. DELIVER — HOW TO APPLY: 1 simple, practical step they can do today.
4. CTA — "save it so you don't forget", "tag someone who needs this".`,
  },
  lancamento: {
    bodyPt: `2. STORY — Gancho PESSOAL + por que isso importa: a dor que você (ou seu público) sentia, e a virada. Tom íntimo, sem parecer comercial.
3. DELIVER — A OFERTA/PRODUTO de um jeito casual: o que é, pra quem é, a transformação. Como quem indica pra um amigo.
4. CTA — Direto mas natural: "link na bio", "chama na DM que eu te explico", "comenta EU QUERO".`,
    bodyEn: `2. STORY — PERSONAL hook + why it matters: the pain you (or your audience) felt, and the turning point. Intimate tone, not salesy.
3. DELIVER — The OFFER/PRODUCT casually: what it is, who it's for, the transformation. Like recommending to a friend.
4. CTA — Direct but natural: "link in bio", "DM me and I'll explain", "comment I WANT IN".`,
  },
};

// ─── Generate Script ─────────────────────────────────────────────────────────

export async function generateScript(
  hookContent: string,
  duration: number = 30,
  params?: HookParams,
  style: ScriptStyle = 'narrativa',
  instructions?: string,
  sourceBrief?: string
): Promise<any[]> {
  const lang: ContentLanguage = params?.language ?? 'pt-BR';
  const isEn = lang === 'en';
  const isUrl = params?.topic.startsWith('http');
  const hasDetail = params?.topic && !isUrl && params.topic.trim().length > 80;

  let contextBlock = '';
  if (sourceBrief && sourceBrief.trim()) {
    contextBlock = isEn
      ? `The video is based on this VALIDATED context (real facts gathered/checked online — use only these facts, don't make anything up):\n${sourceBrief.trim()}`
      : `O vídeo é baseado neste CONTEXTO VALIDADO (fatos reais coletados/checados online — use apenas estes fatos, não invente nada):\n${sourceBrief.trim()}`;
  } else if (isUrl) {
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

  const styleDef = SCRIPT_STYLES[style] ?? SCRIPT_STYLES.narrativa;
  // Yap com subtipo: troca o corpo (seções 2-4) mantendo a voz base do Yap.
  const yapSub = style === 'yap' && params?.yapType ? YAP_SUBTYPES[params.yapType] : null;
  const bodyPt = yapSub ? yapSub.bodyPt : styleDef.bodyPt;
  const bodyEn = yapSub ? yapSub.bodyEn : styleDef.bodyEn;

  // Yap "não vivi isso": papo reto em 1ª pessoa, mas comentando/anunciando — sem inventar vivência.
  let voicePt = styleDef.voicePt;
  let voiceEn = styleDef.voiceEn;
  if (style === 'yap' && params?.yapLived === false) {
    voicePt += `\nPERSPECTIVA — COMENTÁRIO (NÃO foi vivência sua): mantenha o papo reto em 1ª pessoa, MAS você está COMENTANDO/ANUNCIANDO/REAGINDO — NUNCA invente que viveu, testou, sentiu ou fez algo que não fez. PROIBIDO: "eu testei", "eu joguei", "eu senti", "aconteceu comigo". USE: "olha isso", "acabaram de lançar", "repara nos números", "tô vendo que", "saiu agora". E NÃO invente os fatos em si: comente só o que está no contexto validado; se não tiver dado real, fale do conceito sem cravar número/funcionalidade/perigo. Opinião sincera sim, afirmação assustadora inventada não.`;
    voiceEn += `\nPERSPECTIVE — COMMENTARY (NOT your own experience): keep the casual first-person voice, BUT you are COMMENTING/ANNOUNCING/REACTING — NEVER fabricate that you lived, tested, felt or did something you didn't. FORBIDDEN: "I tested", "I tried it", "I felt", "it happened to me". USE: "look at this", "they just launched", "check these numbers", "I'm seeing that". And DON'T invent the facts themselves: comment only on what's in the validated context; if you don't have a real fact, talk about the idea without stating a specific number/feature/danger. Honest opinion yes, invented scary claims no.`;
  }

  const blockTarget = Math.max(4, Math.round(duration / 8));

  const hasInstr = !!(instructions && instructions.trim());
  const instr = hasInstr ? instructions!.trim() : '';

  // Instrução vira diretriz mestra NO TOPO (vence gancho/estrutura/tamanho em caso de conflito)
  const topInstrEn = hasInstr
    ? `USER INSTRUCTION (MORE IMPORTANT THAN ANYTHING ELSE): "${instr}". If it conflicts with the hook, the structure, the length or the duration below, THE INSTRUCTION WINS — adapt, shorten or skip whatever is needed to obey it.\n\n`
    : '';
  const topInstrPt = hasInstr
    ? `INSTRUÇÃO DA PESSOA (MAIS IMPORTANTE QUE TUDO): "${instr}". Se ela conflitar com o gancho, a estrutura, o tamanho ou a duração abaixo, A INSTRUÇÃO VENCE — adapte, encurte ou pule o que for preciso pra obedecê-la.\n\n`
    : '';

  // Gancho: fixo por padrão; adaptável quando há instrução
  const hookLineEn = hasInstr
    ? `1. HOOK — Open with this hook: "${hookContent}" — BUT if the instruction asks for a different opening / not to explain / to shorten, adapt or replace it to obey the instruction.`
    : `1. HOOK — Opening hook. Use EXACTLY this text: "${hookContent}"`;
  const hookLinePt = hasInstr
    ? `1. HOOK — Abra com este gancho: "${hookContent}" — MAS se a instrução pedir outro começo / não explicar / encurtar, adapte ou substitua o gancho pra obedecer.`
    : `1. HOOK — Gancho de abertura. Use EXATAMENTE este texto: "${hookContent}"`;

  // Duração/tamanho: exato por padrão; alvo flexível quando há instrução
  const lengthRuleEn = hasInstr
    ? `- LENGTH: target ~${duration}s (~${blockTarget} blocks), BUT the instruction can shorten/lengthen it — if it asks for shorter, make it shorter (fewer blocks), no filler.`
    : `- SHORT BLOCKS: each block is ONE spoken beat, MAX ~10 seconds (~25-30 words). Split long sections (e.g. STORY) into several sequential blocks with the SAME section tag. Aim for about ${blockTarget} blocks total to fill ${duration}s.`;
  const lengthRulePt = hasInstr
    ? `- TAMANHO: mire em ~${duration}s (~${blockTarget} blocos), MAS a instrução pode encurtar/alongar — se ela pedir mais curto, faça mais curto (menos blocos), sem encher linguiça.`
    : `- BLOCOS CURTOS: cada bloco é UMA fala, no MÁXIMO ~10 segundos (~20-25 palavras). Divida seções longas (ex: STORY) em vários blocos sequenciais com a MESMA marcação. Mire em cerca de ${blockTarget} blocos no total pra preencher ${duration}s.`;

  // Sempre reforça blocos curtos quando o tamanho virou flexível
  const shortBeatsEn = hasInstr ? `\n- Still keep each block SHORT: one spoken beat, max ~10s (~25-30 words).` : '';
  const shortBeatsPt = hasInstr ? `\n- Mesmo assim, mantenha cada bloco CURTO: uma fala, máx ~10s (~20-25 palavras).` : '';

  const durationLineEn = hasInstr ? `Create a short-form video script around ${duration} seconds.` : `Create a video script of EXACTLY ${duration} seconds.`;
  const durationLinePt = hasInstr ? `Crie um roteiro de vídeo curto de aproximadamente ${duration} segundos.` : `Crie um roteiro de vídeo de EXATAMENTE ${duration} segundos.`;

  const structHeadEn = hasInstr ? `STRUCTURE (default — the instruction may change the order, the content or skip parts, e.g. skip explaining if the audience already knows):` : `MANDATORY STRUCTURE in this order:`;
  const structHeadPt = hasInstr ? `ESTRUTURA (padrão — a instrução pode mudar a ordem, o conteúdo ou pular partes, ex.: pular a explicação se a audiência já conhece):` : `ESTRUTURA OBRIGATÓRIA nessa ordem:`;

  const tailReminderEn = hasInstr ? `\n- REMEMBER: the user instruction at the top wins any conflict above.` : '';
  const tailReminderPt = hasInstr ? `\n- LEMBRE: a instrução da pessoa no topo vence qualquer conflito acima.` : '';

  const prompt = isEn
    ? `${durationLineEn} ${contextBlock} ${audienceBlock}

${topInstrEn}${voiceEn}

${structHeadEn}
${hookLineEn}
${bodyEn}

RULES:
- Stay faithful to the context: use what the user described. Don't invent situations they didn't mention.
- ONE THREAD: every block is the SAME idea/story moving forward — open a thread in the HOOK and pay it off at the end. NEVER a list of disconnected facts/claims jumping between topics. Each block must follow naturally from the previous one.
- NO FABRICATION & NO FEAR-BAIT: never invent facts, numbers, dangers, features or quotes. Use ONLY what's in the context/validated brief above. If you don't have a real fact, talk about the idea without stating specific data. No sensationalism or alarmist distortion — honest opinion is fine, made-up scary claims are NOT.
- RADICALLY SIMPLE language: anyone, even a non-technical person, must get it instantly. No jargon, no fancy/pompous words, no corporate-speak. If a term is technical, explain it in plain words or swap it for an everyday one.
${lengthRuleEn}${shortBeatsEn}
- For each block, set "seconds" = estimated spoken duration (integer, max 10).
- ALL output must be in ENGLISH.${tailReminderEn}`
    : `${durationLinePt} ${contextBlock} ${audienceBlock}

${topInstrPt}${voicePt}

${structHeadPt}
${hookLinePt}
${bodyPt}

REGRAS:
- Fiel ao contexto: use o que a pessoa descreveu. Não invente situações que ela não mencionou.
- UM FIO SÓ: todo bloco é a MESMA ideia/história avançando — abra um fio no GANCHO e feche ele no final. NUNCA uma lista de fatos/afirmações soltas pulando de assunto. Cada bloco tem que decorrer naturalmente do anterior.
- NADA DE INVENTAR NEM FEAR-BAIT: nunca invente fatos, números, perigos, funcionalidades ou citações. Use SÓ o que está no contexto/brief validado acima. Se não tiver um fato real, fale da ideia sem cravar dados específicos. Sem sensacionalismo ou distorção alarmista — opinião sincera pode, afirmação assustadora inventada NÃO.
- Linguagem RADICALMENTE SIMPLES e acessível: qualquer pessoa, mesmo não-técnica, tem que entender de primeira. Sem jargão, sem palavra difícil ou empolada, sem tom corporativo. Se um termo for técnico, explique em palavras simples ou troque por uma do dia a dia.
${lengthRulePt}${shortBeatsPt}
- Em cada bloco, defina "seconds" = duração falada estimada (número inteiro, máx 10).${tailReminderPt}`;

  const sectionDesc = isEn
    ? "Part of the script: HOOK, STORY, DELIVER or CTA"
    : "Parte do roteiro: HOOK, STORY, DELIVER ou CTA";
  const videoDesc = isEn
    ? "What to show on screen (visual direction)"
    : "O que mostrar na tela (direção visual)";
  const audioDesc = isEn
    ? "What to say (spoken text)"
    : "O que falar (texto falado)";

  // Provedor Claude: escreve o roteiro com base no mesmo prompt, retorna JSON
  if (useClaude()) {
    const jsonRule = isEn
      ? `\n\nReturn ONLY a JSON array, no extra text, no markdown fences. Each item: {"section": "HOOK"|"STORY"|"DELIVER"|"CTA", "video": string, "audio": string, "seconds": number}.`
      : `\n\nRetorne SOMENTE um array JSON, sem texto extra, sem cercas de markdown. Cada item: {"section": "HOOK"|"STORY"|"DELIVER"|"CTA", "video": string, "audio": string, "seconds": number}.`;
    try {
      const txt = await claudeGenerateText(COPYWRITING_RULES, prompt + jsonRule);
      return parseJsonLoose(txt);
    } catch (e) {
      console.error('Claude script failed', e);
      return [];
    }
  }

  const config: any = {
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
          audio: { type: Type.STRING, description: audioDesc },
          seconds: { type: Type.NUMBER, description: isEn ? "Estimated spoken duration in seconds (max ~10)" : "Duração falada estimada em segundos (máx ~10)" }
        },
        required: ["section", "video", "audio", "seconds"]
      }
    }
  };

  const response = await getAi().models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
    config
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
    model: "gemini-3.1-flash-lite",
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

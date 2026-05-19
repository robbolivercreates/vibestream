# VibeStream

Gerador de conteúdo viral para Instagram com IA. Cria **hooks**, **roteiros** e **carrosséis** otimizados para o mercado brasileiro usando Google Gemini.

Stack: React 19 + Vite + TypeScript + Tailwind + Firebase + @google/genai

## Features

- **Hooks Virais** — Gera ganchos prontos pra Reels/TikTok/Shorts em vários tons (Autoridade, Provocativo, Inspirador, Direto, Conversão, Mistério, Lançamento)
- **Roteiros** — Estrutura Hook + Story + Deliver + CTA com timing por duração
- **Carrosséis** — Slides editáveis em HTML/CSS prontos pra publicar
- **BYOK (Bring Your Own Key)** — Sua chave Gemini fica só no seu navegador, nunca passa por servidor nosso

## Rodando local

**Pré-requisitos:** Node.js 18+

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Rode o app:
   ```bash
   npm run dev
   ```

3. Abra [http://localhost:3000](http://localhost:3000) e clique no ícone de **engrenagem** no topo pra colar sua chave do Gemini.
   - Pegue uma chave grátis em [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)

A chave fica salva no `localStorage` do seu navegador — nunca sai do seu dispositivo.

## Build de produção

```bash
npm run build
npm run preview
```

## Firebase (opcional)

Se quiser fazer login e persistir hooks/scripts/carrosséis por usuário:

1. Crie um projeto em [console.firebase.google.com](https://console.firebase.google.com/)
2. Ative **Authentication > Google** e **Firestore Database**
3. Em **Project Settings > Your apps**, registre um Web App e copie o config
4. No app, abra **Configurações** (ícone de engrenagem) e cole o JSON no campo Firebase Config

Sem isso, o app funciona normalmente — só não salva histórico nem oferece login.

## Licença

MIT

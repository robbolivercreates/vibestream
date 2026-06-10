import { getAnthropicKey } from './apiKey';

// ID do modelo Claude. Se a API retornar "model not found", ajustar aqui.
const CLAUDE_MODEL = 'claude-sonnet-4-5';

// Chamada direta do navegador à API da Anthropic (BYOK). O header
// 'anthropic-dangerous-direct-browser-access' libera o CORS pra uso client-side.
export async function claudeGenerateText(system: string, user: string): Promise<string> {
  const key = getAnthropicKey();
  if (!key) throw new Error('MISSING_ANTHROPIC_KEY');

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: 4096,
      system,
      messages: [{ role: 'user', content: user }],
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as any).error?.message || `Claude HTTP ${res.status}`);
  }

  const data = await res.json();
  const text = (data.content || [])
    .filter((b: any) => b.type === 'text')
    .map((b: any) => b.text)
    .join('');
  return text || '';
}

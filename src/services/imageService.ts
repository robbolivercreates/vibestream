import { getOpenAIKey } from './apiKey';

export async function generateCoverImage(title: string, sub: string): Promise<string> {
  const key = getOpenAIKey();
  if (!key) throw new Error('MISSING_OPENAI_KEY');

  const prompt = `Instagram carousel cover — no text, no words. Visual concept: ${title}. ${sub}. High quality, vibrant, striking composition. Portrait format.`;

  const res = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: 'gpt-image-1',
      prompt,
      n: 1,
      size: '1024x1536',
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as any).error?.message || `HTTP ${res.status}`);
  }

  const data = await res.json();
  const b64 = data.data[0].b64_json;
  return `data:image/png;base64,${b64}`;
}

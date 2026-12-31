import type { AIMessage } from '../types';
const AI_PROXY_URL = (import.meta.env.VITE_AI_PROXY_URL as string | undefined) || '';
export const isAIProxyConfigured = Boolean(AI_PROXY_URL.trim());
export async function sendAIRequest(params: { messages: Pick<AIMessage, 'role' | 'content'>[]; model?: string; language?: 'id' | 'en'; tool?: string }): Promise<string> {
  if (!isAIProxyConfigured) {
    throw new Error('CONFIGURATION REQUIRED: VITE_AI_PROXY_URL belum dikonfigurasi.');
  }
  const res = await fetch(`${AI_PROXY_URL.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error(`AI Proxy Error (${res.status})`);
  const data = await res.json();
  return String(data?.choices?.[0]?.message?.content ?? data?.reply ?? '');
}

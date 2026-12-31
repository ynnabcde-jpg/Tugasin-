import React, { useState } from 'react';
import { isAIProxyConfigured, sendAIRequest } from '../../services/aiService';
import type { AIMessage } from '../../types';
export const AIView: React.FC = () => {
  const [msgs, setMsgs] = useState<AIMessage[]>([]);
  const [input, setInput] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const send = async (e: React.FormEvent) => {
    e.preventDefault(); if (!input.trim()) return; setErr(null);
    const next = [...msgs, { id: String(Date.now()), role: 'user' as const, content: input.trim(), timestamp: new Date().toISOString() }];
    setMsgs(next); setInput('');
    try {
      const reply = await sendAIRequest({ messages: next.map((m) => ({ role: m.role, content: m.content })) });
      setMsgs([...next, { id: String(Date.now() + 1), role: 'assistant', content: reply, timestamp: new Date().toISOString() }]);
    } catch (e) { setErr(e instanceof Error ? e.message : 'Gagal'); }
  };
  return (
    <div className="space-y-4 max-w-3xl">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-extrabold">Tugasin AI</h1><span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800">{isAIProxyConfigured ? 'CONFIGURED' : 'CONFIGURATION REQUIRED'}</span></div>
      <div className="soft-card p-4 min-h-[240px] space-y-2">{msgs.map((m) => (<div key={m.id} className="text-sm"><b>{m.role}:</b> {m.content}</div>))}{err && <p className="text-xs text-rose-500">{err}</p>}</div>
      <form onSubmit={send} className="flex gap-2"><input className="input-field flex-1" placeholder="Tanya Tugasin AI..." value={input} onChange={(e) => setInput(e.target.value)} /><button className="btn-primary">Kirim</button></form>
    </div>
  );
};

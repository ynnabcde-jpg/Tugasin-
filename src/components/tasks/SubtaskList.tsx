import React, { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

export const SubtaskList: React.FC<{ taskId: string }> = ({ taskId }) => {
  const { subtasks, toggleSubtask, addSubtask } = useAppStore();
  const [text, setText] = useState('');
  const list = subtasks.filter((s) => s.task_id === taskId);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    await addSubtask(taskId, text);
    setText('');
  };

  return (
    <div className="mt-3 pt-3 border-t border-pastel-ink/10 space-y-2">
      {list.map((sub) => (
        <button
          key={sub.id}
          onClick={() => toggleSubtask(sub.id)}
          className="w-full flex items-center gap-2.5 text-left text-xs font-bold py-1 px-2 rounded-xl hover:bg-pastel-cream transition"
        >
          <span
            className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
              sub.is_done ? 'bg-pastel-mint border-[#4E9C7E] text-[#164A36]' : 'border-pastel-ink/30 bg-white'
            }`}
          >
            {sub.is_done && <Check className="w-3 h-3" />}
          </span>
          <span className={sub.is_done ? 'line-through text-pastel-ink-soft' : 'text-pastel-ink'}>{sub.title}</span>
        </button>
      ))}
      <form onSubmit={submit} className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Tambah langkah kecil..."
          className="flex-1 text-xs rounded-xl border border-pastel-ink/15 bg-pastel-cream px-3 py-1.5 font-semibold focus:outline-none focus:border-pastel-lavender"
        />
        <button type="submit" className="px-2.5 py-1.5 rounded-xl bg-pastel-sky-light text-[#1F536B] font-bold text-xs flex items-center gap-1">
          <Plus className="w-3.5 h-3.5" /> Tambah
        </button>
      </form>
    </div>
  );
};

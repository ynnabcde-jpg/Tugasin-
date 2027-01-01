import React from 'react';

const PROMPTS = [
  'Pecah tugas presentasi jadi 4 langkah kecil',
  'Ringkas cara kerja rumus mean, median, modus',
  'Buatkan jadwal belajar 1 jam sebelum ulangan',
  'Tips tetap fokus tanpa tergoda HP',
];

export const QuickPromptChips: React.FC<{ onSelect: (text: string) => void }> = ({ onSelect }) => (
  <div className="flex flex-wrap gap-2">
    {PROMPTS.map((p) => (
      <button
        key={p}
        onClick={() => onSelect(p)}
        className="px-3 py-1.5 rounded-full bg-pastel-lavender-light border border-pastel-lavender text-xs font-bold text-[#4A3264] hover:bg-pastel-lavender/40 transition"
      >
        {p}
      </button>
    ))}
  </div>
);

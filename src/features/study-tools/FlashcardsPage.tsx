import React, { useState } from 'react';
import { Layers, Plus, RotateCw, Trash2 } from 'lucide-react';
import { useDataStore } from '@/stores/useDataStore';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { createId } from '@/utils/id';

export const FlashcardsPage: React.FC = () => {
  const flashcards = useDataStore((s) => s.flashcards);
  const saveFlashcard = useDataStore((s) => s.saveFlashcard);
  const deleteFlashcard = useDataStore((s) => s.deleteFlashcard);
  const reviewFlashcard = useDataStore((s) => s.reviewFlashcard);

  const [modalOpen, setModalOpen] = useState(false);
  const [deck, setDeck] = useState('Umum');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [studyIdx, setStudyIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    const now = new Date().toISOString();
    await saveFlashcard({
      id: createId('fc'),
      userId: '',
      deck: deck.trim() || 'Umum',
      subjectId: null,
      question: question.trim(),
      answer: answer.trim(),
      difficulty: 'medium',
      reviewCount: 0,
      correctCount: 0,
      nextReviewDate: null,
      createdAt: now,
      updatedAt: now,
    });
    setQuestion(''); setAnswer(''); setModalOpen(false);
  };

  const current = flashcards[studyIdx % Math.max(1, flashcards.length)] || null;

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
            <Layers className="h-6 w-6 text-[#9DB3F2]" /> Flashcard Belajar
          </h1>
          <p className="text-xs sm:text-sm text-[#5A648E] dark:text-[#AAB4DA]">Klik kartu untuk membalik dan ulangi hafalanmu.</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => setModalOpen(true)}>Tambah Kartu</Button>
      </div>

      {flashcards.length === 0 ? (
        <EmptyState
          icon={<Layers className="h-7 w-7" />}
          title="Belum ada flashcard"
          description="Buat kartu pertanyaan & jawaban singkat untuk memudahkan hafalan rumus atau kosakata."
          actionLabel="Buat Flashcard Pertama"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <>
          {current && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="w-full min-h-[210px] card-glass rounded-4xl p-8 flex flex-col items-center justify-center text-center gap-3 hover:border-[var(--color-primary)] transition"
              >
                <Badge tone={flipped ? 'green' : 'blue'}>{flipped ? 'Jawaban' : `Pertanyaan • ${current.deck}`}</Badge>
                <p className="font-display text-lg sm:text-xl font-extrabold">
                  {flipped ? current.answer : current.question}
                </p>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7A84AD]">
                  <RotateCw className="h-3.5 w-3.5" /> Ketuk untuk membalik
                </span>
              </button>
              <div className="flex justify-center gap-3">
                <Button variant="danger" onClick={async () => { await reviewFlashcard(current.id, false); setFlipped(false); setStudyIdx((i) => i + 1); }}>
                  Perlu Diulang
                </Button>
                <Button variant="primary" onClick={async () => { await reviewFlashcard(current.id, true); setFlipped(false); setStudyIdx((i) => i + 1); }}>
                  Sudah Hafal (+3 XP)
                </Button>
              </div>
            </div>
          )}

          <div className="card-glass rounded-3xl p-4 space-y-2">
            <h3 className="font-display text-sm font-extrabold">Semua Kartu ({flashcards.length})</h3>
            {flashcards.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-2 rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] px-3 py-2 text-xs">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-extrabold">{c.question}</p>
                  <p className="text-[11px] text-[#6B759E] dark:text-[#9CA8CF]">{c.deck} • Diulas {c.reviewCount}x</p>
                </div>
                <button type="button" onClick={() => void deleteFlashcard(c.id)} className="text-[#B93844]"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Tambah Flashcard">
        <form onSubmit={handleSave} className="space-y-3">
          <Input label="Nama Dek" value={deck} onChange={(e) => setDeck(e.target.value)} />
          <Textarea label="Pertanyaan *" required rows={2} value={question} onChange={(e) => setQuestion(e.target.value)} />
          <Textarea label="Jawaban *" required rows={2} value={answer} onChange={(e) => setAnswer(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Batal</Button>
            <Button type="submit">Simpan Kartu</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

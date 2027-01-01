import React, { useState } from 'react';
import { BookOpen, Brain, Layers, Plus, Trash2 } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export const StudyPage: React.FC = () => {
  const {
    subjects,
    studyNotes,
    flashcardDecks,
    flashcards,
    quizzes,
    quizQuestions,
    addNote,
    deleteNote,
    addFlashcard,
    reviewFlashcard,
    recordQuizAttempt,
  } = useAppStore();

  const [tab, setTab] = useState<'notes' | 'flashcards' | 'quiz'>('notes');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteSubj, setNoteSubj] = useState(subjects[0]?.id || '');

  const [activeDeckId, setActiveDeckId] = useState(flashcardDecks[0]?.id || '');
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');

  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const deckCards = flashcards.filter((c) => c.deck_id === activeDeckId);
  const currentCard = deckCards[cardIdx % Math.max(1, deckCards.length)];
  const activeQuiz = quizzes[0];
  const questions = activeQuiz ? quizQuestions.filter((q) => q.quiz_id === activeQuiz.id) : [];

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteBody.trim()) return;
    await addNote(noteTitle, noteBody, noteSubj || null);
    setNoteTitle('');
    setNoteBody('');
  };

  const handleAddCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDeckId || !newFront.trim() || !newBack.trim()) return;
    await addFlashcard(activeDeckId, newFront, newBack);
    setNewFront('');
    setNewBack('');
  };

  const handleRate = async (rating: 1 | 2 | 3 | 4) => {
    if (!currentCard) return;
    await reviewFlashcard(currentCard.id, rating);
    setFlipped(false);
    setCardIdx((i) => i + 1);
  };

  const submitQuiz = async () => {
    if (!activeQuiz) return;
    const score = questions.filter((q) => quizAnswers[q.id] === q.correct_index).length;
    setQuizSubmitted(true);
    await recordQuizAttempt(activeQuiz.id, score, questions.length);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-pastel-ink">Pusat Belajar</h2>
          <p className="text-sm font-semibold text-pastel-ink-soft">Catatan ringkas, Flashcard SM-2, dan Kuis mandiri offline.</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant={tab === 'notes' ? 'sky' : 'ghost'} onClick={() => setTab('notes')}>
            <BookOpen className="w-4 h-4" /> Catatan
          </Button>
          <Button size="sm" variant={tab === 'flashcards' ? 'lavender' : 'ghost'} onClick={() => setTab('flashcards')}>
            <Layers className="w-4 h-4" /> Flashcard
          </Button>
          <Button size="sm" variant={tab === 'quiz' ? 'mint' : 'ghost'} onClick={() => setTab('quiz')}>
            <Brain className="w-4 h-4" /> Kuis
          </Button>
        </div>
      </div>

      {tab === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="space-y-3 h-fit">
            <h3 className="font-display font-bold text-lg">Tulis Catatan Baru</h3>
            <form onSubmit={handleSaveNote} className="space-y-3">
              <input className="kawaii-input" placeholder="Judul catatan" value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} required />
              <select className="kawaii-input" value={noteSubj} onChange={(e) => setNoteSubj(e.target.value)}>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <textarea className="kawaii-input min-h-[120px]" placeholder="Poin-poin penting materi..." value={noteBody} onChange={(e) => setNoteBody(e.target.value)} required />
              <Button type="submit" variant="sky" className="w-full"><Plus className="w-4 h-4" /> Simpan (+15 XP)</Button>
            </form>
          </Card>

          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 h-fit">
            {studyNotes.map((n) => {
              const subj = subjects.find((s) => s.id === n.subject_id);
              return (
                <Card key={n.id} tone={subj?.color_token || 'butter'} className="space-y-2 flex flex-col">
                  <div className="flex justify-between items-start gap-2">
                    <Badge tone={subj?.color_token || 'sky'}>{subj?.name || 'Umum'}</Badge>
                    <button onClick={() => deleteNote(n.id)} className="text-[#8B3A26] opacity-70 hover:opacity-100">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h4 className="font-display font-bold text-base text-pastel-ink">{n.title}</h4>
                  <p className="text-xs font-semibold text-pastel-ink-soft whitespace-pre-line flex-1">{n.content_md}</p>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'flashcards' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {flashcardDecks.map((d) => (
              <Button key={d.id} size="sm" variant={activeDeckId === d.id ? d.color_token : 'ghost'} onClick={() => { setActiveDeckId(d.id); setCardIdx(0); setFlipped(false); }}>
                {d.title}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <Card tone="lavender" className="lg:col-span-2 flex flex-col items-center justify-center min-h-[270px] text-center space-y-5">
              {currentCard ? (
                <>
                  <button
                    onClick={() => setFlipped((f) => !f)}
                    className="w-full max-w-md min-h-[150px] p-6 rounded-3xl bg-white border-2 border-pastel-lavender shadow-kawaii flex flex-col items-center justify-center transition hover:scale-[1.01]"
                  >
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#6E667D] mb-2">
                      {flipped ? 'Jawaban' : 'Pertanyaan (klik untuk balik)'}
                    </span>
                    <p className="font-display text-2xl font-bold text-pastel-ink">
                      {flipped ? currentCard.back_text : currentCard.front_text}
                    </p>
                    {!flipped && currentCard.hint && (
                      <p className="text-xs font-semibold text-pastel-ink-soft mt-2">Petunjuk: {currentCard.hint}</p>
                    )}
                  </button>
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button size="sm" variant="peach" onClick={() => handleRate(1)}>Ulangi</Button>
                    <Button size="sm" variant="butter" onClick={() => handleRate(2)}>Susah</Button>
                    <Button size="sm" variant="sky" onClick={() => handleRate(3)}>Bagus</Button>
                    <Button size="sm" variant="mint" onClick={() => handleRate(4)}>Mudah</Button>
                  </div>
                  <p className="text-xs font-bold text-[#52396E]">Interval SM-2 saat ini: {currentCard.interval_days} hari</p>
                </>
              ) : (
                <p className="font-bold text-pastel-ink-soft">Belum ada kartu di deck ini.</p>
              )}
            </Card>

            <Card className="space-y-3 h-fit">
              <h3 className="font-display font-bold text-base">Tambah Kartu Baru</h3>
              <form onSubmit={handleAddCard} className="space-y-2.5">
                <input className="kawaii-input" placeholder="Depan (istilah/soal)" value={newFront} onChange={(e) => setNewFront(e.target.value)} required />
                <input className="kawaii-input" placeholder="Belakang (jawaban)" value={newBack} onChange={(e) => setNewBack(e.target.value)} required />
                <Button type="submit" variant="lavender" className="w-full">Tambah Kartu</Button>
              </form>
            </Card>
          </div>
        </div>
      )}

      {tab === 'quiz' && activeQuiz && (
        <Card className="space-y-5 max-w-2xl">
          <div>
            <Badge tone="mint">Kuis Mandiri</Badge>
            <h3 className="font-display text-xl font-bold text-pastel-ink mt-2">{activeQuiz.title}</h3>
          </div>
          {questions.map((q, idx) => (
            <div key={q.id} className="p-4 rounded-2xl bg-pastel-cream border border-pastel-ink/10 space-y-2.5">
              <p className="font-bold text-sm text-pastel-ink">{idx + 1}. {q.question_text}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options_json.map((opt, oi) => {
                  const chosen = quizAnswers[q.id] === oi;
                  const right = quizSubmitted && oi === q.correct_index;
                  const wrong = quizSubmitted && chosen && oi !== q.correct_index;
                  return (
                    <button
                      key={opt}
                      onClick={() => !quizSubmitted && setQuizAnswers((a) => ({ ...a, [q.id]: oi }))}
                      className={`text-left px-3 py-2 rounded-xl border-2 text-xs font-bold transition ${
                        right
                          ? 'bg-pastel-mint-light border-pastel-mint text-[#164A36]'
                          : wrong
                            ? 'bg-pastel-peach-light border-pastel-peach text-[#733A29]'
                            : chosen
                              ? 'bg-pastel-sky-light border-pastel-sky text-[#1F536B]'
                              : 'bg-white border-pastel-ink/10 text-pastel-ink'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {quizSubmitted && <p className="text-xs font-semibold text-[#1F5D46]">{q.explanation}</p>}
            </div>
          ))}
          {!quizSubmitted ? (
            <Button variant="mint" onClick={submitQuiz}>Kirim Jawaban & Ambil XP</Button>
          ) : (
            <Button variant="sky" onClick={() => { setQuizSubmitted(false); setQuizAnswers({}); }}>Ulangi Kuis</Button>
          )}
        </Card>
      )}
    </div>
  );
};

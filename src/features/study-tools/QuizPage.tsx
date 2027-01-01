import React, { useState } from 'react';
import { HelpCircle, Play, Plus, Trash2 } from 'lucide-react';
import { useDataStore } from '@/stores/useDataStore';
import { useUIStore } from '@/stores/useUIStore';
import type { Quiz, QuizQuestion } from '@/types/models';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { createId } from '@/utils/id';

export const QuizPage: React.FC = () => {
  const quizzes = useDataStore((s) => s.quizzes);
  const attempts = useDataStore((s) => s.quizAttempts);
  const saveQuiz = useDataStore((s) => s.saveQuiz);
  const deleteQuiz = useDataStore((s) => s.deleteQuiz);
  const recordQuizAttempt = useDataStore((s) => s.recordQuizAttempt);
  const pushToast = useUIStore((s) => s.pushToast);

  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [qType, setQType] = useState<'multiple_choice' | 'true_false'>('multiple_choice');
  const [prompt, setPrompt] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctIndex, setCorrectIndex] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [draftQs, setDraftQs] = useState<QuizQuestion[]>([]);

  const [runningQuiz, setRunningQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [finishedScore, setFinishedScore] = useState<{ score: number; total: number } | null>(null);

  const addDraftQuestion = () => {
    if (!prompt.trim()) return;
    const options = qType === 'true_false' ? ['Benar', 'Salah'] : [optA || 'A', optB || 'B', optC || 'C', optD || 'D'];
    setDraftQs((qs) => [...qs, { id: createId('q'), type: qType, prompt: prompt.trim(), options, correctIndex, explanation: explanation.trim() }]);
    setPrompt(''); setOptA(''); setOptB(''); setOptC(''); setOptD(''); setExplanation('');
  };

  const handleSaveQuiz = async () => {
    if (!title.trim() || draftQs.length === 0) return;
    const now = new Date().toISOString();
    await saveQuiz({ id: createId('quiz'), userId: '', title: title.trim(), subjectId: null, questions: draftQs, createdAt: now, updatedAt: now });
    setTitle(''); setDraftQs([]); setCreateOpen(false);
    pushToast({ title: 'Kuis tersimpan', variant: 'success' });
  };

  const finishQuiz = async () => {
    if (!runningQuiz) return;
    let score = 0;
    runningQuiz.questions.forEach((q, i) => { if (answers[i] === q.correctIndex) score += 1; });
    const total = runningQuiz.questions.length;
    setFinishedScore({ score, total });
    await recordQuizAttempt({
      id: createId('qa'),
      userId: '',
      quizId: runningQuiz.id,
      quizTitle: runningQuiz.title,
      answers,
      score,
      total,
      percentage: Math.round((score / Math.max(1, total)) * 100),
      completedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
            <HelpCircle className="h-6 w-6 text-[#E3A64F]" /> Kuis Latihan
          </h1>
          <p className="text-xs sm:text-sm text-[#5A648E] dark:text-[#AAB4DA]">Buat kuis pilihan ganda atau benar/salah lengkap dengan pembahasan.</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>Buat Kuis</Button>
      </div>

      {runningQuiz ? (
        <div className="card-glass rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold">{runningQuiz.title}</h2>
            <Button variant="secondary" size="sm" onClick={() => { setRunningQuiz(null); setFinishedScore(null); }}>Tutup</Button>
          </div>
          {runningQuiz.questions.map((q, qi) => (
            <div key={q.id} className="rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] p-4 space-y-2">
              <p className="text-sm font-extrabold">{qi + 1}. {q.prompt}</p>
              <div className="grid sm:grid-cols-2 gap-2">
                {q.options.map((op, oi) => {
                  const chosen = answers[qi] === oi;
                  const isCorrect = finishedScore !== null && oi === q.correctIndex;
                  const isWrong = finishedScore !== null && chosen && oi !== q.correctIndex;
                  return (
                    <button
                      key={oi}
                      type="button"
                      disabled={finishedScore !== null}
                      onClick={() => setAnswers((arr) => { const c = [...arr]; c[qi] = oi; return c; })}
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${
                        isCorrect ? 'border-[#49BA8D] bg-[#E3F6EE] text-[#1C6B4D]' :
                        isWrong ? 'border-[#DC7277] bg-[#FDE6E8] text-[#9A2A35]' :
                        chosen ? 'border-[var(--color-primary)] bg-[#E5F2FF] dark:bg-[#233963]' : 'border-[#DCE4FA] dark:border-[#343F6A] bg-white dark:bg-[#1A203A]'
                      }`}
                    >
                      {op}
                    </button>
                  );
                })}
              </div>
              {finishedScore !== null && q.explanation && (
                <p className="text-[11px] font-semibold text-[#4A537E] dark:text-[#C5CEEC]">Pembahasan: {q.explanation}</p>
              )}
            </div>
          ))}
          {finishedScore === null ? (
            <Button onClick={() => void finishQuiz()}>Kumpulkan Jawaban</Button>
          ) : (
            <div className="rounded-2xl bg-[#E3F6EE] dark:bg-[#1E3B33] p-4 font-display text-base font-extrabold text-[#1C6B4D] dark:text-[#7CD7B3]">
              Skor kamu: {finishedScore.score} / {finishedScore.total} ({Math.round((finishedScore.score / Math.max(1, finishedScore.total)) * 100)}%)
            </div>
          )}
        </div>
      ) : quizzes.length === 0 ? (
        <EmptyState
          icon={<HelpCircle className="h-7 w-7" />}
          title="Belum ada kuis"
          description="Bikin soal latihanmu sendiri sebelum ulangan biar lebih siap!"
          actionLabel="Buat Kuis Pertama"
          onAction={() => setCreateOpen(true)}
        />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {quizzes.map((qz) => (
            <div key={qz.id} className="card-glass rounded-3xl p-4 flex flex-col gap-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display text-base font-extrabold">{qz.title}</h3>
                  <p className="text-xs text-[#6B759E] dark:text-[#9CA8CF]">{qz.questions.length} pertanyaan</p>
                </div>
                <button type="button" onClick={() => void deleteQuiz(qz.id)} className="text-[#B93844]"><Trash2 className="h-4 w-4" /></button>
              </div>
              <Button size="sm" icon={<Play className="h-3.5 w-3.5" />} onClick={() => { setRunningQuiz(qz); setAnswers(Array(qz.questions.length).fill(-1)); setFinishedScore(null); }}>
                Mulai Kuis
              </Button>
            </div>
          ))}
        </div>
      )}

      {attempts.length > 0 && (
        <div className="card-glass rounded-3xl p-4 space-y-2">
          <h3 className="font-display text-sm font-extrabold">Riwayat Nilai Kuis</h3>
          {attempts.slice(0, 8).map((a) => (
            <div key={a.id} className="flex items-center justify-between text-xs rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] px-3 py-2">
              <span className="font-bold">{a.quizTitle}</span>
              <Badge tone={a.percentage >= 75 ? 'green' : 'yellow'}>{a.score}/{a.total} ({a.percentage}%)</Badge>
            </div>
          ))}
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Buat Kuis Baru" maxWidthClass="max-w-xl">
        <div className="space-y-3">
          <Input label="Judul Kuis *" value={title} onChange={(e) => setTitle(e.target.value)} />
          <div className="rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] p-3.5 space-y-2.5">
            <Select label="Tipe Soal" value={qType} onChange={(e) => { setQType(e.target.value as 'multiple_choice' | 'true_false'); setCorrectIndex(0); }}>
              <option value="multiple_choice">Pilihan Ganda</option>
              <option value="true_false">Benar / Salah</option>
            </Select>
            <Input label="Pertanyaan" value={prompt} onChange={(e) => setPrompt(e.target.value)} />
            {qType === 'multiple_choice' && (
              <div className="grid grid-cols-2 gap-2">
                <Input placeholder="Opsi A" value={optA} onChange={(e) => setOptA(e.target.value)} />
                <Input placeholder="Opsi B" value={optB} onChange={(e) => setOptB(e.target.value)} />
                <Input placeholder="Opsi C" value={optC} onChange={(e) => setOptC(e.target.value)} />
                <Input placeholder="Opsi D" value={optD} onChange={(e) => setOptD(e.target.value)} />
              </div>
            )}
            <Select label="Jawaban Benar" value={correctIndex} onChange={(e) => setCorrectIndex(Number(e.target.value))}>
              {qType === 'true_false'
                ? [<option key="0" value={0}>Benar</option>, <option key="1" value={1}>Salah</option>]
                : [<option key="0" value={0}>Opsi A</option>, <option key="1" value={1}>Opsi B</option>, <option key="2" value={2}>Opsi C</option>, <option key="3" value={3}>Opsi D</option>]}
            </Select>
            <Input label="Pembahasan (opsional)" value={explanation} onChange={(e) => setExplanation(e.target.value)} />
            <Button type="button" variant="secondary" size="sm" onClick={addDraftQuestion}>+ Tambah Soal ke Kuis ({draftQs.length})</Button>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Batal</Button>
            <Button onClick={() => void handleSaveQuiz()} disabled={!title.trim() || draftQs.length === 0}>Simpan Kuis</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

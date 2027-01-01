import React, { useEffect, useMemo, useState } from 'react';
import { Archive, Bold, CheckSquare, Code, Heading2, Italic, List, NotebookPen, Pin, Plus, Search, Star, Trash2 } from 'lucide-react';
import { useDataStore } from '@/stores/useDataStore';
import { useUIStore } from '@/stores/useUIStore';
import type { Note } from '@/types/models';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer';
import { createId } from '@/utils/id';

export const NotesPage: React.FC = () => {
  const notes = useDataStore((s) => s.notes);
  const subjects = useDataStore((s) => s.subjects);
  const saveNote = useDataStore((s) => s.saveNote);
  const deleteNote = useDataStore((s) => s.deleteNote);
  const openConfirm = useUIStore((s) => s.openConfirm);
  const pushToast = useUIStore((s) => s.pushToast);

  const [search, setSearch] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(notes[0]?.id ?? null);
  const [preview, setPreview] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes
      .filter((n) => Boolean(n.archived) === showArchived)
      .filter((n) => !q || n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q) || n.tags.some((t) => t.toLowerCase().includes(q)))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt));
  }, [notes, search, showArchived]);

  const active = notes.find((n) => n.id === selectedId) || null;
  const [title, setTitle] = useState(active?.title || '');
  const [content, setContent] = useState(active?.content || '');
  const [tagsRaw, setTagsRaw] = useState(active?.tags.join(', ') || '');
  const [subjectId, setSubjectId] = useState(active?.subjectId || '');

  useEffect(() => {
    setTitle(active?.title || '');
    setContent(active?.content || '');
    setTagsRaw(active?.tags.join(', ') || '');
    setSubjectId(active?.subjectId || '');
  }, [selectedId, active?.id]);

  // Autosave debounce halus
  useEffect(() => {
    if (!active) return;
    if (
      title === active.title &&
      content === active.content &&
      tagsRaw === active.tags.join(', ') &&
      subjectId === (active.subjectId || '')
    ) return;
    const t = setTimeout(() => {
      void saveNote({
        ...active,
        title,
        content,
        subjectId: subjectId || null,
        tags: tagsRaw.split(',').map((x) => x.trim()).filter(Boolean),
      });
    }, 600);
    return () => clearTimeout(t);
  }, [title, content, tagsRaw, subjectId, active, saveNote]);

  const createNote = async () => {
    const now = new Date().toISOString();
    const note: Note = {
      id: createId('note'),
      userId: '',
      title: 'Catatan Baru',
      content: '',
      folderId: null,
      subjectId: null,
      taskId: null,
      dateKey: null,
      isJournal: false,
      journalLearned: '',
      journalDifficulties: '',
      journalNextGoals: '',
      tags: [],
      pinned: false,
      favorite: false,
      archived: false,
      createdAt: now,
      updatedAt: now,
    };
    await saveNote(note);
    setSelectedId(note.id);
    setPreview(false);
  };

  const insertSnippet = (snippet: string) => {
    setContent((c) => `${c}${c && !c.endsWith('\n') ? '\n' : ''}${snippet}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
            <NotebookPen className="h-6 w-6 text-[#9DB3F2]" /> Catatan & Jurnal Belajar
          </h1>
          <p className="text-xs sm:text-sm text-[#5A648E] dark:text-[#AAB4DA]">Tersimpan otomatis saat kamu mengetik.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" icon={<Archive className="h-4 w-4" />} onClick={() => setShowArchived((v) => !v)}>
            {showArchived ? 'Catatan Aktif' : 'Arsip'}
          </Button>
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => void createNote()}>Catatan Baru</Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4 min-h-[520px]">
        <div className="card-glass rounded-3xl p-3.5 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#8E98BD]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari catatan..."
              className="w-full rounded-2xl border border-[#D4DDF8] dark:border-[#3A4674] bg-white dark:bg-[#1A203A] py-2 pl-9 pr-3 text-xs"
            />
          </div>
          <div className="space-y-1.5 max-h-[460px] overflow-y-auto pr-1">
            {filtered.length === 0 ? (
              <p className="py-10 text-center text-xs text-[#6B759E] dark:text-[#9CA8CF]">Belum ada catatan. Klik "Catatan Baru" untuk mulai menulis.</p>
            ) : (
              filtered.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSelectedId(n.id)}
                  className={`w-full rounded-2xl p-3 text-left transition ${
                    selectedId === n.id ? 'bg-[#EBF4FF] dark:bg-[#233963]' : 'hover:bg-[#F5F8FF] dark:hover:bg-[#242D50]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-extrabold">{n.title || 'Tanpa judul'}</p>
                    <div className="flex gap-1 shrink-0">
                      {n.pinned && <Pin className="h-3 w-3 text-[#5B8FE0]" />}
                      {n.favorite && <Star className="h-3 w-3 text-[#E3A64F] fill-[#E3A64F]" />}
                    </div>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-[#6B759E] dark:text-[#9CA8CF]">{n.content || 'Kosong...'}</p>
                  {n.isJournal && <Badge tone="blue" className="mt-1.5">Jurnal</Badge>}
                </button>
              ))
            )}
          </div>
        </div>

        <div className="card-glass rounded-3xl p-4 sm:p-5 lg:col-span-2 flex flex-col gap-3">
          {!active ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12 text-xs text-[#6B759E] dark:text-[#9CA8CF]">
              Pilih catatan di kiri atau buat catatan baru untuk mulai menulis.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Judul catatan..."
                  className="flex-1 bg-transparent font-display text-lg font-extrabold focus:outline-none min-w-[160px]"
                />
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => void saveNote({ ...active, pinned: !active.pinned })} className="rounded-xl p-1.5 hover:bg-[#EFF4FF] dark:hover:bg-[#2A3359]" title="Sematkan">
                    <Pin className={`h-4 w-4 ${active.pinned ? 'text-[#5B8FE0]' : ''}`} />
                  </button>
                  <button type="button" onClick={() => void saveNote({ ...active, favorite: !active.favorite })} className="rounded-xl p-1.5 hover:bg-[#EFF4FF] dark:hover:bg-[#2A3359]" title="Favorit">
                    <Star className={`h-4 w-4 ${active.favorite ? 'text-[#E3A64F] fill-[#E3A64F]' : ''}`} />
                  </button>
                  <button type="button" onClick={() => void saveNote({ ...active, archived: !active.archived })} className="rounded-xl p-1.5 hover:bg-[#EFF4FF] dark:hover:bg-[#2A3359]" title="Arsip">
                    <Archive className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openConfirm({
                      title: 'Hapus Catatan?',
                      message: `"${active.title || 'Catatan ini'}" akan dihapus permanen.`,
                      confirmLabel: 'Hapus',
                      danger: true,
                      onConfirm: async () => { await deleteNote(active.id); setSelectedId(null); pushToast({ title: 'Catatan dihapus', variant: 'info' }); },
                    })}
                    className="rounded-xl p-1.5 text-[#B93844] hover:bg-[#FDE6E8]"
                    title="Hapus"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-2.5">
                <Select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                  <option value="">Tanpa Mapel</option>
                  {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </Select>
                <Input placeholder="Tag (pisah koma)" value={tagsRaw} onChange={(e) => setTagsRaw(e.target.value)} />
              </div>

              {/* Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] p-1.5">
                <div className="flex flex-wrap gap-1">
                  <button type="button" onClick={() => insertSnippet('## Subjudul')} className="rounded-lg p-1.5 hover:bg-white dark:hover:bg-[#313B66]" title="Heading"><Heading2 className="h-4 w-4" /></button>
                  <button type="button" onClick={() => insertSnippet('**tebal**')} className="rounded-lg p-1.5 hover:bg-white dark:hover:bg-[#313B66]" title="Tebal"><Bold className="h-4 w-4" /></button>
                  <button type="button" onClick={() => insertSnippet('*miring*')} className="rounded-lg p-1.5 hover:bg-white dark:hover:bg-[#313B66]" title="Miring"><Italic className="h-4 w-4" /></button>
                  <button type="button" onClick={() => insertSnippet('- Poin catatan')} className="rounded-lg p-1.5 hover:bg-white dark:hover:bg-[#313B66]" title="Daftar"><List className="h-4 w-4" /></button>
                  <button type="button" onClick={() => insertSnippet('- [ ] Checklist item')} className="rounded-lg p-1.5 hover:bg-white dark:hover:bg-[#313B66]" title="Checklist"><CheckSquare className="h-4 w-4" /></button>
                  <button type="button" onClick={() => insertSnippet('`rumus atau kode`')} className="rounded-lg p-1.5 hover:bg-white dark:hover:bg-[#313B66]" title="Kode"><Code className="h-4 w-4" /></button>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setPreview((p) => !p)}>
                  {preview ? 'Edit' : 'Pratinjau'}
                </Button>
              </div>

              {preview ? (
                <div className="flex-1 min-h-[280px] rounded-2xl border border-[#DCE4FA] dark:border-[#343F6A] bg-white/70 dark:bg-[#1A203A] p-4 overflow-y-auto">
                  {content ? <MarkdownRenderer content={content} /> : <p className="text-xs text-[#8E98BD]">Belum ada isi.</p>}
                </div>
              ) : (
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Tulis catatan pelajaran, ringkasan, atau ide belajarmu di sini... (mendukung Markdown)"
                  className="flex-1 min-h-[280px] w-full rounded-2xl border border-[#DCE4FA] dark:border-[#343F6A] bg-white dark:bg-[#1A203A] p-4 text-sm leading-relaxed focus:border-[var(--color-primary)] focus:outline-none resize-none"
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

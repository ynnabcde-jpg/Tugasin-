import React, { useEffect, useState } from 'react';
import { Download, Eye, FolderOpen, Paperclip, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useDataStore } from '@/stores/useDataStore';
import { useUIStore } from '@/stores/useUIStore';
import type { AttachmentMeta } from '@/types/models';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { createId } from '@/utils/id';
import { canPreviewInline, formatBytes, validateAttachmentFile } from '@/utils/file';
import { sanitizeUrl } from '@/utils/validation';

export const MaterialsPage: React.FC = () => {
  const materials = useDataStore((s) => s.materials);
  const subjects = useDataStore((s) => s.subjects);
  const attachments = useDataStore((s) => s.attachments);
  const saveMaterial = useDataStore((s) => s.saveMaterial);
  const deleteMaterial = useDataStore((s) => s.deleteMaterial);
  const uploadAttachment = useDataStore((s) => s.uploadAttachment);
  const getAttachmentBlob = useDataStore((s) => s.getAttachmentBlob);
  const deleteAttachment = useDataStore((s) => s.deleteAttachment);
  const setRoute = useUIStore((s) => s.setRoute);
  const setAIPrefill = useUIStore((s) => s.setAIPrefill);
  const pushToast = useUIStore((s) => s.pushToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [category, setCategory] = useState('Ringkasan');
  const [subjectId, setSubjectId] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');

  const [previewMeta, setPreviewMeta] = useState<AttachmentMeta | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewText, setPreviewText] = useState<string | null>(null);

  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const now = new Date().toISOString();
    await saveMaterial({
      id: createId('mat'),
      userId: '',
      title: title.trim(),
      description: description.trim(),
      subjectId: subjectId || null,
      folderId: null,
      topic: topic.trim(),
      category,
      tags: [],
      url: url ? (sanitizeUrl(url) || '') : '',
      attachmentIds: [],
      aiSummary: '',
      createdAt: now,
      updatedAt: now,
    });
    setTitle(''); setTopic(''); setUrl(''); setDescription('');
    setModalOpen(false);
    pushToast({ title: 'Materi disimpan', variant: 'success' });
  };

  const handleUploadStandalone = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateAttachmentFile(file);
    if (!check.valid) {
      pushToast({ title: 'File ditolak', description: check.error, variant: 'error' });
      return;
    }
    const meta = await uploadAttachment(file, 'material', null);
    pushToast({ title: 'File tersimpan lokal', description: `${meta.name} (${formatBytes(meta.size)})`, variant: 'success' });
    e.target.value = '';
  };

  const handlePreview = async (meta: AttachmentMeta) => {
    const blob = await getAttachmentBlob(meta.id);
    if (!blob) {
      pushToast({ title: 'File tidak ditemukan di penyimpanan lokal', variant: 'error' });
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewMeta(meta);
    const kind = canPreviewInline(meta.extension);
    if (kind === 'text') {
      setPreviewText(await blob.text());
      setPreviewUrl(null);
    } else if (kind === 'image' || kind === 'pdf') {
      setPreviewText(null);
      setPreviewUrl(URL.createObjectURL(blob));
    } else {
      setPreviewText(null);
      setPreviewUrl(null);
    }
  };

  const handleDownload = async (meta: AttachmentMeta) => {
    const blob = await getAttachmentBlob(meta.id);
    if (!blob) return;
    const obj = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = obj;
    a.download = meta.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(obj), 1000);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
            <FolderOpen className="h-6 w-6 text-[#E3A64F]" /> Materi & File Belajar
          </h1>
          <p className="text-xs sm:text-sm text-[#5A648E] dark:text-[#AAB4DA]">Simpan tautan, ringkasan, PDF, dokumen, atau gambar lokal (maks. 15 MB/file).</p>
        </div>
        <div className="flex gap-2">
          <label className="tugasin-press cursor-pointer inline-flex items-center gap-2 rounded-2xl border border-[#CFD9F8] dark:border-[#3E4C7D] bg-white dark:bg-[#273054] px-3.5 py-2 text-xs font-bold">
            <Paperclip className="h-4 w-4" /> Unggah File
            <input type="file" className="hidden" onChange={(e) => void handleUploadStandalone(e)} />
          </label>
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => setModalOpen(true)}>Tambah Materi</Button>
        </div>
      </div>

      {materials.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-7 w-7" />}
          title="Belum ada materi belajar"
          description="Tambahkan rangkuman, tautan belajar, atau unggah modul PDF supaya gampang dibuka lagi kapan saja."
          actionLabel="Tambah Materi"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {materials.map((m) => {
            const sub = subjects.find((s) => s.id === m.subjectId);
            return (
              <div key={m.id} className="card-glass rounded-3xl p-4 flex flex-col gap-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-extrabold">{m.title}</h3>
                    <p className="text-[11px] text-[#6B759E] dark:text-[#9CA8CF]">{sub?.name || 'Umum'} • {m.category}</p>
                  </div>
                  <button type="button" onClick={() => void deleteMaterial(m.id)} className="text-[#B93844]"><Trash2 className="h-4 w-4" /></button>
                </div>
                {m.description && <p className="text-xs text-[#4A537E] dark:text-[#C5CEEC] line-clamp-3">{m.description}</p>}
                {m.url && <a href={m.url} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-[#3478D4] dark:text-[#A2D6FD] underline truncate">{m.url}</a>}
                <div className="flex gap-2 pt-1">
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={<Sparkles className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setAIPrefill({ toolId: 'summarize', prompt: `Tolong ringkas materi berjudul "${m.title}": ${m.description || m.topic}` });
                      setRoute('ai');
                    }}
                  >
                    Ringkas AI
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Attachments Vault */}
      <div className="card-glass rounded-3xl p-5">
        <h2 className="font-display text-base font-extrabold mb-3">Brankas Lampiran Lokal ({attachments.length})</h2>
        {attachments.length === 0 ? (
          <p className="text-xs text-[#6B759E] dark:text-[#9CA8CF]">Belum ada file terunggah. Mendukung PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, JPG/PNG, dan TXT.</p>
        ) : (
          <div className="space-y-2">
            {attachments.map((att) => (
              <div key={att.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] px-3.5 py-2.5 text-xs">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-extrabold">{att.name}</p>
                  <p className="text-[11px] text-[#6B759E] dark:text-[#9CA8CF]">.{att.extension.toUpperCase()} • {formatBytes(att.size)} • Tersimpan di IndexedDB</p>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => void handlePreview(att)} className="rounded-xl p-1.5 hover:bg-white dark:hover:bg-[#313B66]" title="Pratinjau"><Eye className="h-4 w-4" /></button>
                  <button type="button" onClick={() => void handleDownload(att)} className="rounded-xl p-1.5 hover:bg-white dark:hover:bg-[#313B66]" title="Unduh"><Download className="h-4 w-4" /></button>
                  <button type="button" onClick={() => void deleteAttachment(att.id)} className="rounded-xl p-1.5 text-[#B93844] hover:bg-[#FDE6E8]" title="Hapus"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Tambah Materi Belajar">
        <form onSubmit={handleSave} className="space-y-3">
          <Input label="Judul Materi *" required value={title} onChange={(e) => setTitle(e.target.value)} />
          <div className="grid sm:grid-cols-2 gap-3">
            <Select label="Mata Pelajaran" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              <option value="">Umum</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
            <Input label="Kategori" value={category} onChange={(e) => setCategory(e.target.value)} />
          </div>
          <Input label="Topik / Bab" value={topic} onChange={(e) => setTopic(e.target.value)} />
          <Input label="Tautan (opsional)" placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} />
          <Textarea label="Isi Ringkas / Catatan" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Batal</Button>
            <Button type="submit">Simpan Materi</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(previewMeta)} onClose={() => { setPreviewMeta(null); if (previewUrl) URL.revokeObjectURL(previewUrl); setPreviewUrl(null); }} title={previewMeta?.name || 'Pratinjau File'} maxWidthClass="max-w-3xl">
        {previewText !== null ? (
          <pre className="max-h-[60vh] overflow-auto rounded-2xl bg-[#F5F8FF] dark:bg-[#1A203A] p-4 text-xs whitespace-pre-wrap">{previewText}</pre>
        ) : previewUrl && previewMeta?.extension === 'pdf' ? (
          <iframe src={previewUrl} title={previewMeta.name} className="h-[65vh] w-full rounded-2xl border border-[#DCE4FA]" />
        ) : previewUrl ? (
          <img src={previewUrl} alt={previewMeta?.name || 'Pratinjau gambar'} className="max-h-[65vh] mx-auto rounded-2xl object-contain" />
        ) : (
          <div className="py-8 text-center space-y-3">
            <Badge tone="yellow">Pratinjau langsung tidak tersedia untuk .{previewMeta?.extension}</Badge>
            <p className="text-xs text-[#6B759E] dark:text-[#9CA8CF]">Kamu tetap bisa mengunduh file ini untuk membukanya di aplikasi bawaan perangkat.</p>
            {previewMeta && <Button size="sm" onClick={() => void handleDownload(previewMeta)}>Unduh File</Button>}
          </div>
        )}
      </Modal>
    </div>
  );
};

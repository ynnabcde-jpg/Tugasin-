import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  BookOpen,
  Camera,
  Check,
  FileText,
  Gauge,
  Image as ImageIcon,
  Paperclip,
  Plus,
  Square,
  X,
} from 'lucide-react';
import type { AIChatContentPart } from '@/services/aiService';
import type { AIMessageAttachment } from '@/types/models';
import { createId } from '@/utils/id';

const MAX_ATTACHMENTS = 4;
const MAX_IMAGE_EDGE = 1280;
const MAX_TEXT_CHARS = 24000;
const TEXT_EXT_RE = /\.(txt|md|csv|json|js|jsx|ts|tsx|py|html|css|sql|xml|yaml|yml|log)$/i;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

async function compressImageFile(file: File): Promise<{ dataUrl: string; mimeType: string; size: number }> {
  const rawUrl = await readAsDataUrl(file);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new window.Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Gambar tidak bisa diproses.'));
    el.src = rawUrl;
  });

  const maxSide = Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height);
  const scale = maxSide > MAX_IMAGE_EDGE ? MAX_IMAGE_EDGE / maxSide : 1;
  const w = Math.max(1, Math.round((img.naturalWidth || img.width) * scale));
  const h = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { dataUrl: rawUrl, mimeType: file.type || 'image/jpeg', size: file.size };
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const jpegUrl = canvas.toDataURL('image/jpeg', 0.78);
  const approxSize = Math.round((jpegUrl.length * 3) / 4);
  return { dataUrl: jpegUrl, mimeType: 'image/jpeg', size: approxSize };
}

type ReadResult =
  | { ok: true; attachment: AIMessageAttachment; truncated?: boolean }
  | { ok: false; title: string; description: string };

async function readAttachmentFile(file: File): Promise<ReadResult> {
  if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') {
    return {
      ok: false,
      title: 'PDF belum diekstrak otomatis',
      description: 'Kirim screenshot halaman PDF lewat menu Foto, atau salin isinya ke file .txt agar AI bisa membaca akurat.',
    };
  }

  if (file.type.startsWith('image/')) {
    try {
      const compressed = await compressImageFile(file);
      return {
        ok: true,
        attachment: {
          id: createId('att'),
          kind: 'image',
          name: file.name || 'foto.jpg',
          mimeType: compressed.mimeType,
          size: compressed.size,
          dataUrl: compressed.dataUrl,
        },
      };
    } catch {
      return {
        ok: false,
        title: 'Gagal memuat gambar',
        description: `File "${file.name}" tidak dapat diproses. Coba pilih foto lain.`,
      };
    }
  }

  const isText =
    file.type.startsWith('text/') ||
    file.type === 'application/json' ||
    TEXT_EXT_RE.test(file.name);

  if (isText) {
    try {
      const raw = await file.text();
      if (!raw.trim()) {
        return {
          ok: false,
          title: 'File kosong',
          description: `File "${file.name}" tidak berisi teks.`,
        };
      }
      const truncated = raw.length > MAX_TEXT_CHARS;
      return {
        ok: true,
        truncated,
        attachment: {
          id: createId('att'),
          kind: 'file',
          name: file.name,
          mimeType: file.type || 'text/plain',
          size: file.size,
          textContent: truncated ? raw.slice(0, MAX_TEXT_CHARS) : raw,
        },
      };
    } catch {
      return {
        ok: false,
        title: 'Gagal membaca file',
        description: `File "${file.name}" tidak bisa dibuka.`,
      };
    }
  }

  return {
    ok: false,
    title: 'Format file belum didukung',
    description: 'Gunakan foto (JPG/PNG/WebP) atau dokumen teks/kode (.txt, .md, .csv, .json, .js, .py, dll.).',
  };
}

export function defaultAttachmentPrompt(attachments: AIMessageAttachment[]): string {
  if (attachments.some((a) => a.kind === 'image')) {
    return 'Tolong periksa dan jelaskan gambar yang saya kirim ini.';
  }
  return 'Tolong baca dan jelaskan isi file yang saya lampirkan.';
}

export function buildOutgoingUserContent(
  text: string,
  attachments: AIMessageAttachment[]
): string | AIChatContentPart[] {
  const fileBlocks = attachments
    .filter((a) => a.kind === 'file' && a.textContent)
    .map((a) => `\n\n[Lampiran file: "${a.name}"]\n${a.textContent}`);
  const combinedText = `${text}${fileBlocks.join('')}`.trim();

  const images = attachments.filter((a) => a.kind === 'image' && a.dataUrl);
  if (images.length === 0) {
    return combinedText;
  }
  return [
    { type: 'text', text: combinedText },
    ...images.map((img) => ({
      type: 'image_url' as const,
      image_url: { url: img.dataUrl as string },
    })),
  ];
}

export const MessageAttachments: React.FC<{
  attachments?: AIMessageAttachment[];
  onPreview: (img: { url: string; name: string }) => void;
}> = ({ attachments, onPreview }) => {
  if (!attachments || attachments.length === 0) return null;
  const images = attachments.filter((a) => a.kind === 'image' && a.dataUrl);
  const files = attachments.filter((a) => a.kind === 'file');

  return (
    <div className="mb-2 space-y-1.5">
      {images.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {images.map((img) => (
            <button
              key={img.id}
              type="button"
              onClick={() => onPreview({ url: img.dataUrl as string, name: img.name })}
              className="overflow-hidden rounded-2xl border border-white/60 bg-white/40 transition-transform active:scale-95"
              title={`Lihat ${img.name}`}
            >
              <img
                src={img.dataUrl}
                alt={img.name}
                className="h-28 w-28 object-cover sm:h-32 sm:w-32"
              />
            </button>
          ))}
        </div>
      )}
      {files.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {files.map((f) => (
            <div
              key={f.id}
              className="inline-flex max-w-full items-center gap-1.5 rounded-xl bg-white/75 px-2.5 py-1 text-[11px] font-semibold text-[#182058]"
            >
              <FileText className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate max-w-[160px]">{f.name}</span>
              <span className="shrink-0 opacity-60">{formatBytes(f.size)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const ImagePreviewModal: React.FC<{
  image: { url: string; name: string } | null;
  onClose: () => void;
}> = ({ image, onClose }) => {
  useEffect(() => {
    if (!image) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [image, onClose]);

  if (!image) return null;
  return (
    <div
      className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Pratinjau gambar"
    >
      <button
        type="button"
        onClick={onClose}
        className="mb-3 self-end flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30"
        aria-label="Tutup pratinjau"
      >
        <X className="h-5 w-5" />
      </button>
      <img
        src={image.url}
        alt={image.name}
        className="max-h-[80vh] max-w-full rounded-2xl object-contain shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      />
      <p className="mt-2 max-w-full truncate text-xs font-medium text-white/80">{image.name}</p>
    </div>
  );
};

export const ChatComposer: React.FC<{
  input: string;
  onInputChange: (val: string) => void;
  placeholder: string;
  generating: boolean;
  attachments: AIMessageAttachment[];
  onAttachmentsChange: React.Dispatch<React.SetStateAction<AIMessageAttachment[]>>;
  thinkHarder: boolean;
  onToggleThinkHarder: () => void;
  includeContext?: boolean;
  onToggleContext?: () => void;
  onSend: () => void;
  onStop: () => void;
  onNotify: (title: string, description: string, variant?: 'warning' | 'info') => void;
}> = ({
  input,
  onInputChange,
  placeholder,
  generating,
  attachments,
  onAttachmentsChange,
  thinkHarder,
  onToggleThinkHarder,
  includeContext,
  onToggleContext,
  onSend,
  onStop,
  onNotify,
}) => {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [processing, setProcessing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(140, Math.max(38, el.scrollHeight))}px`;
  }, [input]);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSheetOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheetOpen]);

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = '';
    if (picked.length === 0) return;

    const remaining = MAX_ATTACHMENTS - attachments.length;
    if (remaining <= 0) {
      onNotify('Batas lampiran tercapai', `Maksimal ${MAX_ATTACHMENTS} lampiran per pesan.`, 'warning');
      return;
    }

    const slice = picked.slice(0, remaining);
    if (picked.length > remaining) {
      onNotify('Sebagian file dilewati', `Maksimal ${MAX_ATTACHMENTS} lampiran per pesan.`, 'warning');
    }

    setProcessing(true);
    try {
      const added: AIMessageAttachment[] = [];
      for (const file of slice) {
        const res = await readAttachmentFile(file);
        if (res.ok) {
          added.push(res.attachment);
          if (res.truncated) {
            onNotify(
              'File dipotong otomatis',
              `"${file.name}" terlalu panjang, jadi hanya ${MAX_TEXT_CHARS.toLocaleString('id-ID')} karakter pertama yang dikirim.`,
              'info'
            );
          }
        } else {
          onNotify(res.title, res.description, 'warning');
        }
      }
      if (added.length > 0) {
        onAttachmentsChange((prev) => [...prev, ...added].slice(0, MAX_ATTACHMENTS));
      }
    } finally {
      setProcessing(false);
    }
  };

  const openPicker = (ref: React.RefObject<HTMLInputElement>) => {
    ref.current?.click();
    setSheetOpen(false);
  };

  const canSend = !processing && (Boolean(input.trim()) || attachments.length > 0);

  return (
    <>
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(e) => void handleFilesSelected(e)}
      />
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        onChange={(e) => void handleFilesSelected(e)}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.md,.csv,.json,.js,.jsx,.ts,.tsx,.py,.html,.css,.sql,.xml,.yaml,.yml,.log,.pdf"
        multiple
        className="sr-only"
        onChange={(e) => void handleFilesSelected(e)}
      />

      <div className="pt-1">
        <div className="rounded-[26px] border border-[#D4DDF8] dark:border-[#3A4674] bg-white dark:bg-[#1A203A] px-3 pt-2.5 pb-2 shadow-[0_6px_24px_rgba(24,32,88,0.06)] transition-all focus-within:border-[#76B5FC] focus-within:ring-2 focus-within:ring-[#76B5FC]/25">
          {(attachments.length > 0 || processing) && (
            <div className="mb-2 flex flex-wrap items-center gap-2 px-1">
              {attachments.map((att) =>
                att.kind === 'image' && att.dataUrl ? (
                  <div key={att.id} className="relative shrink-0">
                    <img
                      src={att.dataUrl}
                      alt={att.name}
                      className="h-16 w-16 rounded-2xl border border-[#D4DDF8] dark:border-[#3A4674] object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => onAttachmentsChange((prev) => prev.filter((x) => x.id !== att.id))}
                      aria-label={`Hapus ${att.name}`}
                      className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#182058] text-white shadow"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <div
                    key={att.id}
                    className="inline-flex max-w-[210px] items-center gap-1.5 rounded-2xl border border-[#D4DDF8] dark:border-[#3A4674] bg-[#F4F7FF] dark:bg-[#252E52] px-2.5 py-1.5 text-xs font-semibold text-[#182058] dark:text-[#E8ECFA]"
                  >
                    <FileText className="h-3.5 w-3.5 shrink-0 text-[#5B8DEF]" />
                    <span className="truncate">{att.name}</span>
                    <button
                      type="button"
                      onClick={() => onAttachmentsChange((prev) => prev.filter((x) => x.id !== att.id))}
                      aria-label={`Hapus ${att.name}`}
                      className="ml-0.5 shrink-0 rounded-full p-0.5 opacity-70 hover:opacity-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )
              )}
              {processing && (
                <span className="text-[11px] font-semibold text-[#6B759E] dark:text-[#9CA8CF]">
                  Memproses lampiran...
                </span>
              )}
            </div>
          )}

          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            placeholder={placeholder}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (canSend && !generating) onSend();
              }
            }}
            className="w-full min-h-[38px] max-h-[140px] resize-none overflow-y-auto bg-transparent px-1.5 text-sm leading-relaxed text-[#182058] placeholder:text-[#8E98BC] focus:outline-none dark:text-[#E8ECFA] dark:placeholder:text-[#7E8BB8]"
          />

          <div className="mt-1.5 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto">
              <button
                type="button"
                onClick={() => setSheetOpen(true)}
                aria-label="Tambah lampiran atau opsi AI"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E4EBFC] dark:border-[#3A4674] bg-[#F4F7FF] dark:bg-[#252E52] text-[#182058] dark:text-[#E8ECFA] transition-colors hover:bg-[#E7EEFF] active:scale-95"
              >
                <Plus className="h-[18px] w-[18px]" />
              </button>

              {thinkHarder && (
                <button
                  type="button"
                  onClick={onToggleThinkHarder}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#E8F1FF] dark:bg-[#263765] px-2.5 py-1 text-[11px] font-bold text-[#1F4DB8] dark:text-[#9CC2FF]"
                >
                  <Gauge className="h-3.5 w-3.5" />
                  <span>Berpikir keras</span>
                  <X className="h-3 w-3 opacity-70" />
                </button>
              )}

              {includeContext && onToggleContext && (
                <button
                  type="button"
                  onClick={onToggleContext}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#F1EEFF] dark:bg-[#312D58] px-2.5 py-1 text-[11px] font-bold text-[#4A3B9A] dark:text-[#C8BFFF]"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Konteks</span>
                  <X className="h-3 w-3 opacity-70" />
                </button>
              )}
            </div>

            {generating ? (
              <button
                type="button"
                onClick={onStop}
                aria-label="Hentikan respons"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F5B9BC] bg-[#FDE6E8] text-[#9A2A35] transition-transform active:scale-95"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onSend}
                disabled={!canSend}
                aria-label="Kirim pesan"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#182058] text-white transition-all hover:opacity-90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 dark:bg-[#76B5FC] dark:text-[#182058]"
              >
                <ArrowUp className="h-[18px] w-[18px] stroke-[2.4]" />
              </button>
            )}
          </div>
        </div>
      </div>

      {sheetOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-[#0F172A]/40 backdrop-blur-[2px]"
          onClick={() => setSheetOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Menu lampiran dan opsi AI"
        >
          <div
            className="w-full max-w-lg rounded-t-[28px] border-t border-[#E4EBFC] dark:border-[#323E6B] bg-white dark:bg-[#1E2544] px-4 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#D4DDF8] dark:bg-[#3A4674]" />

            <div className="space-y-1">
              <button
                type="button"
                onClick={() => openPicker(cameraInputRef)}
                className="flex w-full items-center gap-3.5 rounded-2xl px-2.5 py-2.5 text-left transition-colors hover:bg-[#F4F7FF] dark:hover:bg-[#252E52] active:scale-[0.99]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F2F5FC] dark:bg-[#2A345C] text-[#182058] dark:text-[#E8ECFA]">
                  <Camera className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-[#182058] dark:text-[#E8ECFA]">Kamera</span>
                  <span className="block text-[11px] text-[#6B759E] dark:text-[#9CA8CF]">
                    Foto soal atau catatan langsung dari HP
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => openPicker(photoInputRef)}
                className="flex w-full items-center gap-3.5 rounded-2xl px-2.5 py-2.5 text-left transition-colors hover:bg-[#F4F7FF] dark:hover:bg-[#252E52] active:scale-[0.99]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F2F5FC] dark:bg-[#2A345C] text-[#182058] dark:text-[#E8ECFA]">
                  <ImageIcon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-[#182058] dark:text-[#E8ECFA]">Foto</span>
                  <span className="block text-[11px] text-[#6B759E] dark:text-[#9CA8CF]">
                    Pilih gambar atau screenshot dari galeri
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => openPicker(fileInputRef)}
                className="flex w-full items-center gap-3.5 rounded-2xl px-2.5 py-2.5 text-left transition-colors hover:bg-[#F4F7FF] dark:hover:bg-[#252E52] active:scale-[0.99]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F2F5FC] dark:bg-[#2A345C] text-[#182058] dark:text-[#E8ECFA]">
                  <Paperclip className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-[#182058] dark:text-[#E8ECFA]">File</span>
                  <span className="block text-[11px] text-[#6B759E] dark:text-[#9CA8CF]">
                    Unggah file teks, Markdown, CSV, JSON, atau kode
                  </span>
                </span>
              </button>
            </div>

            <div className="my-2.5 border-t border-[#E8EEFC] dark:border-[#2F3A66]" />

            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  onToggleThinkHarder();
                  setSheetOpen(false);
                }}
                className="flex w-full items-center gap-3.5 rounded-2xl px-2.5 py-2.5 text-left transition-colors hover:bg-[#F4F7FF] dark:hover:bg-[#252E52] active:scale-[0.99]"
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    thinkHarder
                      ? 'bg-[#E8F1FF] text-[#1F4DB8] dark:bg-[#263765] dark:text-[#9CC2FF]'
                      : 'bg-[#F2F5FC] text-[#182058] dark:bg-[#2A345C] dark:text-[#E8ECFA]'
                  }`}
                >
                  <Gauge className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-[#182058] dark:text-[#E8ECFA]">
                    Berpikir lebih keras
                  </span>
                  <span className="block text-[11px] text-[#6B759E] dark:text-[#9CA8CF]">
                    Analisis lebih dalam & penalaran langkah demi langkah
                  </span>
                </span>
                {thinkHarder && <Check className="h-5 w-5 shrink-0 text-[#1F4DB8] dark:text-[#9CC2FF]" />}
              </button>

              {onToggleContext && (
                <button
                  type="button"
                  onClick={() => {
                    onToggleContext();
                    setSheetOpen(false);
                  }}
                  className="flex w-full items-center gap-3.5 rounded-2xl px-2.5 py-2.5 text-left transition-colors hover:bg-[#F4F7FF] dark:hover:bg-[#252E52] active:scale-[0.99]"
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                      includeContext
                        ? 'bg-[#F1EEFF] text-[#4A3B9A] dark:bg-[#312D58] dark:text-[#C8BFFF]'
                        : 'bg-[#F2F5FC] text-[#182058] dark:bg-[#2A345C] dark:text-[#E8ECFA]'
                    }`}
                  >
                    <BookOpen className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-[#182058] dark:text-[#E8ECFA]">
                      Sertakan konteks tugas & mapel aktif
                    </span>
                    <span className="block text-[11px] text-[#6B759E] dark:text-[#9CA8CF]">
                      Izinkan AI membaca daftar tugas & catatan aktifmu
                    </span>
                  </span>
                  {includeContext && <Check className="h-5 w-5 shrink-0 text-[#4A3B9A] dark:text-[#C8BFFF]" />}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

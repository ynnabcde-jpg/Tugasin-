import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Camera,
  Copy,
  FileText,
  Image as ImageIcon,
  Paperclip,
  Pencil,
  Share2,
  X,
} from 'lucide-react';
import type { AIMessage, AIMessageAttachment } from '@/types/models';

const LONG_PRESS_MS = 420;
const MOVE_CANCEL_PX = 10;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_TEXT_CHARS = 30000;

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function formatBubbleTime(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return 'Baru saja';
  const now = new Date();
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  const timeStr = `${hh}:${mm}`;

  const sameDay =
    dt.getFullYear() === now.getFullYear() &&
    dt.getMonth() === now.getMonth() &&
    dt.getDate() === now.getDate();
  if (sameDay) return `Hari ini, ${timeStr}`;

  const yest = new Date(now);
  yest.setDate(now.getDate() - 1);
  const isYest =
    dt.getFullYear() === yest.getFullYear() &&
    dt.getMonth() === yest.getMonth() &&
    dt.getDate() === yest.getDate();
  if (isYest) return `Kemarin, ${timeStr}`;

  return `${dt.getDate()} ${SHORT_MONTHS[dt.getMonth()] ?? ''}, ${timeStr}`;
}

export const IOSTailSvg: React.FC<{ variant: 'user' | 'assistant' | 'error' }> = ({ variant }) => {
  const cls =
    variant === 'user'
      ? 'ios-tail ios-tail-user'
      : variant === 'error'
        ? 'ios-tail ios-tail-assistant-error'
        : 'ios-tail ios-tail-assistant';
  return (
    <svg viewBox="0 0 12 20" className={cls} aria-hidden="true" data-festive-fixed="true">
      <path
        fill="currentColor"
        d="M5.6,8 L5.6,14 C5.6,16.2 4.3,18.2 2.2,19.4 L0,20 C4.4,20 7.6,19.7 11.4,19.7 C11.9,19.7 12.1,19.1 11.7,18.7 C8.7,16.2 6.8,12.8 6,8 Z"
      />
    </svg>
  );
};

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // lanjut fallback execCommand
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    ta.setAttribute('readonly', '');
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file.'));
    reader.readAsDataURL(file);
  });
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function makeAttachmentId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `att-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

async function readFileToAttachment(file: File): Promise<AIMessageAttachment> {
  const isImage =
    file.type.startsWith('image/') ||
    /\.(png|jpe?g|gif|webp|bmp|heic|heif)$/i.test(file.name);
  const isTextLike =
    file.type.startsWith('text/') ||
    /\.(txt|md|csv|json|xml|html?|css|scss|js|jsx|ts|tsx|py|php|java|kt|sql|sh|ya?ml|ini|log|toml|c|cpp|h|go|rs)$/i.test(
      file.name,
    );

  if (isImage) {
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error(`Gambar "${file.name}" terlalu besar (maks. 8 MB).`);
    }
    const dataUrl = await readAsDataUrl(file);
    return {
      id: makeAttachmentId(),
      kind: 'image',
      name: file.name,
      mimeType: file.type || 'image/png',
      size: file.size,
      dataUrl,
    };
  }

  if (file.size > MAX_FILE_BYTES) {
    throw new Error(`File "${file.name}" terlalu besar (maks. 10 MB).`);
  }

  if (isTextLike) {
    const raw = await file.text();
    const textContent = raw.slice(0, MAX_TEXT_CHARS);
    return {
      id: makeAttachmentId(),
      kind: 'file',
      name: file.name,
      mimeType: file.type || 'text/plain',
      size: file.size,
      textContent,
    };
  }

  const extra: { dataUrl?: string } = {};
  if (file.size <= 5 * 1024 * 1024) {
    try {
      extra.dataUrl = await readAsDataUrl(file);
    } catch {
      // Abaikan jika gagal membuat dataUrl untuk file biner
    }
  }
  return {
    id: makeAttachmentId(),
    kind: 'file',
    name: file.name,
    mimeType: file.type || 'application/octet-stream',
    size: file.size,
    ...extra,
  };
}

export interface UserMessageTarget {
  message: AIMessage;
  rect: DOMRect;
}

interface UserMessageLongPressProps {
  message: AIMessage;
  isTail: boolean;
  isMenuOpen: boolean;
  onOpenMenu: (target: UserMessageTarget) => void;
  children: React.ReactNode;
}

export const UserMessageLongPress: React.FC<UserMessageLongPressProps> = ({
  message,
  isTail,
  isMenuOpen,
  onOpenMenu,
  children,
}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const triggeredRef = useRef(false);
  const [pressed, setPressed] = useState(false);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => () => clearTimer(), []);

  const triggerMenu = () => {
    const el = wrapRef.current;
    if (!el) return;
    triggeredRef.current = true;
    setPressed(false);
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(12);
      }
    } catch {
      // Abaikan jika perangkat tidak mendukung getar
    }
    onOpenMenu({ message, rect: el.getBoundingClientRect() });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    triggeredRef.current = false;
    startRef.current = { x: e.clientX, y: e.clientY };
    setPressed(true);
    clearTimer();
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      triggerMenu();
    }, LONG_PRESS_MS);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = startRef.current;
    if (!st) return;
    if (Math.hypot(e.clientX - st.x, e.clientY - st.y) > MOVE_CANCEL_PX) {
      clearTimer();
      setPressed(false);
      startRef.current = null;
    }
  };

  const handlePointerEnd = () => {
    clearTimer();
    setPressed(false);
    startRef.current = null;
  };

  const handleContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    clearTimer();
    if (!triggeredRef.current) {
      triggerMenu();
    }
  };

  return (
    <div
      ref={wrapRef}
      className="ios-bubble-pressable"
      data-pressed={pressed ? 'true' : 'false'}
      data-menu-open={isMenuOpen ? 'true' : 'false'}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onPointerLeave={handlePointerEnd}
      onContextMenu={handleContextMenu}
      role="button"
      tabIndex={0}
      aria-label="Tahan pesan untuk melihat opsi"
      onKeyDown={(e) => {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey || e.shiftKey)) {
          e.preventDefault();
          triggerMenu();
        }
      }}
    >
      <div className="ios-bubble ios-bubble-user" data-tail={isTail ? 'true' : 'false'}>
        {children}
        {isTail && <IOSTailSvg variant="user" />}
      </div>
    </div>
  );
};

interface UserMessageMenuHostProps {
  target: UserMessageTarget | null;
  onCloseMenu: () => void;
  onNotify: (title: string, variant: 'success' | 'warning') => void;
  onEditSubmit: (
    message: AIMessage,
    newText: string,
    newAttachments: AIMessageAttachment[],
  ) => Promise<void> | void;
}

export const UserMessageMenuHost: React.FC<UserMessageMenuHostProps> = ({
  target,
  onCloseMenu,
  onNotify,
  onEditSubmit,
}) => {
  const [selectMsg, setSelectMsg] = useState<AIMessage | null>(null);
  const [editMsg, setEditMsg] = useState<AIMessage | null>(null);
  const [editText, setEditText] = useState('');
  const [editAttachments, setEditAttachments] = useState<AIMessageAttachment[]>([]);
  const [readingFiles, setReadingFiles] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const hasOverlay = Boolean(target || selectMsg || editMsg);
    if (!hasOverlay) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (editMsg) setEditMsg(null);
        else if (selectMsg) setSelectMsg(null);
        else onCloseMenu();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [target, selectMsg, editMsg, onCloseMenu]);

  useEffect(() => {
    if (!selectMsg && !editMsg) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [selectMsg, editMsg]);

  const handleCopy = async (msg: AIMessage) => {
    onCloseMenu();
    const ok = await copyTextToClipboard(msg.content || '');
    onNotify(ok ? 'Pesan disalin!' : 'Gagal menyalin pesan.', ok ? 'success' : 'warning');
  };

  const handleOpenSelect = (msg: AIMessage) => {
    onCloseMenu();
    setSelectMsg(msg);
  };

  const handleOpenEdit = (msg: AIMessage) => {
    onCloseMenu();
    setEditMsg(msg);
    setEditText(msg.content || '');
    setEditAttachments(msg.attachments ? [...msg.attachments] : []);
  };

  const handleShare = async (msg: AIMessage) => {
    onCloseMenu();
    const text = msg.content || '';
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({ title: 'Prompt Tugasin AI', text });
        return;
      }
    } catch (err) {
      if ((err as { name?: string } | null)?.name === 'AbortError') return;
    }
    const ok = await copyTextToClipboard(text);
    onNotify(
      ok ? 'Prompt disalin untuk dibagikan!' : 'Gagal membagikan prompt.',
      ok ? 'success' : 'warning',
    );
  };

  const handlePickFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = '';
    if (fileList.length === 0) return;

    setReadingFiles(true);
    try {
      const added: AIMessageAttachment[] = [];
      for (const file of fileList) {
        try {
          const att = await readFileToAttachment(file);
          added.push(att);
        } catch (err) {
          onNotify(
            err instanceof Error ? err.message : `Gagal memuat ${file.name}.`,
            'warning',
          );
        }
      }
      if (added.length > 0) {
        setEditAttachments((prev) => [...prev, ...added]);
      }
    } finally {
      setReadingFiles(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editMsg || submitting || readingFiles) return;
    const trimmed = editText.trim();
    if (!trimmed && editAttachments.length === 0) {
      onNotify('Isi pesan atau lampirkan minimal 1 file/gambar.', 'warning');
      return;
    }
    setSubmitting(true);
    const targetMsg = editMsg;
    const atts = [...editAttachments];
    try {
      setEditMsg(null);
      await onEditSubmit(targetMsg, trimmed, atts);
    } finally {
      setSubmitting(false);
    }
  };

  if (typeof document === 'undefined') return null;

  let menuStyle: React.CSSProperties = {};
  if (target) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const menuW = 236;
    const menuH = 236;
    const left = Math.max(12, Math.min(vw - menuW - 12, target.rect.right - menuW));
    let top = target.rect.bottom + 8;
    let origin = 'top right';
    if (top + menuH > vh - 16) {
      top = Math.max(12, target.rect.top - menuH - 8);
      origin = 'bottom right';
    }
    menuStyle = {
      left: `${left}px`,
      top: `${top}px`,
      transformOrigin: origin,
    };
  }

  return createPortal(
    <>
      {target && (
        <>
          <div className="ios-ctx-backdrop" onClick={onCloseMenu} aria-hidden="true" />
          <div className="ios-ctx-card" style={menuStyle} role="menu" aria-label="Opsi pesan">
            <div className="ios-ctx-time">{formatBubbleTime(target.message.createdAt)}</div>
            <button type="button" className="ios-ctx-item" role="menuitem" onClick={() => void handleCopy(target.message)}>
              <Copy className="h-[19px] w-[19px] shrink-0 opacity-80" />
              <span>Salin</span>
            </button>
            <button type="button" className="ios-ctx-item" role="menuitem" onClick={() => handleOpenSelect(target.message)}>
              <FileText className="h-[19px] w-[19px] shrink-0 opacity-80" />
              <span>Pilih teks</span>
            </button>
            <button type="button" className="ios-ctx-item" role="menuitem" onClick={() => handleOpenEdit(target.message)}>
              <Pencil className="h-[19px] w-[19px] shrink-0 opacity-80" />
              <span>Edit pesan</span>
            </button>
            <button type="button" className="ios-ctx-item" role="menuitem" onClick={() => void handleShare(target.message)}>
              <Share2 className="h-[19px] w-[19px] shrink-0 opacity-80" />
              <span>Bagikan prompt</span>
            </button>
          </div>
        </>
      )}

      {selectMsg && (
        <div
          className="ios-modal-backdrop"
          onClick={() => setSelectMsg(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Pilih teks pesan"
        >
          <div className="ios-modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-3 dark:border-white/10">
              <div>
                <h3 className="text-[15px] font-bold">Pilih Teks</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Tahan &amp; seret bagian teks yang ingin disalin
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectMsg(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-200"
                aria-label="Tutup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-y-auto p-4">
              <textarea
                readOnly
                value={selectMsg.content || ''}
                rows={Math.min(10, Math.max(3, Math.ceil((selectMsg.content || '').length / 38)))}
                className="ios-selectable-area w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 p-3 text-[15px] leading-relaxed text-slate-900 focus:outline-none dark:border-white/10 dark:bg-black/25 dark:text-slate-100"
              />
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200/80 px-4 py-3 dark:border-white/10">
              <button
                type="button"
                onClick={() => setSelectMsg(null)}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  void copyTextToClipboard(selectMsg.content || '').then((ok) => {
                    onNotify(ok ? 'Semua teks disalin!' : 'Gagal menyalin teks.', ok ? 'success' : 'warning');
                  });
                }}
                className="rounded-xl bg-[#007AFF] px-4 py-2 text-sm font-semibold text-white"
              >
                Salin Semua
              </button>
            </div>
          </div>
        </div>
      )}

      {editMsg && (
        <div
          className="ios-modal-backdrop"
          onClick={() => setEditMsg(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Edit pesan"
        >
          <div className="ios-modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-3 dark:border-white/10">
              <div>
                <h3 className="text-[15px] font-bold">Edit Pesan</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Ubah teks atau tambahkan foto, gambar, dan file lain
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditMsg(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-200"
                aria-label="Tutup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-3 overflow-y-auto p-4">
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                rows={4}
                placeholder="Tulis ulang pertanyaan atau instruksi kamu..."
                className="ios-selectable-area w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-3 text-[15px] leading-relaxed text-slate-900 focus:border-[#007AFF] focus:outline-none dark:border-white/10 dark:bg-black/25 dark:text-slate-100"
              />

              {editAttachments.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {editAttachments.map((att) => (
                    <div
                      key={att.id}
                      className="relative flex max-w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 pr-7 text-xs dark:border-white/10 dark:bg-white/5"
                    >
                      {att.kind === 'image' && att.dataUrl ? (
                        <img
                          src={att.dataUrl}
                          alt={att.name}
                          className="h-9 w-9 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-200/80 text-slate-600 dark:bg-white/10 dark:text-slate-200">
                          <Paperclip className="h-4 w-4" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="truncate font-semibold max-w-[160px]">{att.name}</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          {formatFileSize(att.size)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setEditAttachments((prev) => prev.filter((item) => item.id !== att.id))
                        }
                        className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900/70 text-white"
                        aria-label={`Hapus ${att.name}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => void handlePickFiles(e)}
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => void handlePickFiles(e)}
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => void handlePickFiles(e)}
                />

                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  disabled={readingFiles}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  Gambar
                </button>
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  disabled={readingFiles}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                >
                  <Camera className="h-3.5 w-3.5" />
                  Foto / Kamera
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={readingFiles}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                >
                  <Paperclip className="h-3.5 w-3.5" />
                  File / Dokumen
                </button>
              </div>
              {readingFiles && (
                <p className="text-[11px] text-slate-500">Memuat lampiran...</p>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-200/80 px-4 py-3 dark:border-white/10">
              <button
                type="button"
                onClick={() => setEditMsg(null)}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => void handleSaveEdit()}
                disabled={readingFiles || submitting || (!editText.trim() && editAttachments.length === 0)}
                className="rounded-xl bg-[#007AFF] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                Simpan &amp; Kirim Ulang
              </button>
            </div>
          </div>
        </div>
      )}
    </>,
    document.body,
  );
};

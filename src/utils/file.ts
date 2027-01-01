export const ALLOWED_EXTENSIONS = [
  'pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'jpg', 'jpeg', 'png', 'txt',
] as const;

export const MAX_ATTACHMENT_BYTES = 15 * 1024 * 1024; // 15 MB

const EXT_TO_MIME: Record<string, string[]> = {
  pdf: ['application/pdf'],
  doc: ['application/msword'],
  docx: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  ppt: ['application/vnd.ms-powerpoint'],
  pptx: ['application/vnd.openxmlformats-officedocument.presentationml.presentation'],
  xls: ['application/vnd.ms-excel'],
  xlsx: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  jpg: ['image/jpeg'],
  jpeg: ['image/jpeg'],
  png: ['image/png'],
  txt: ['text/plain'],
};

export function getExtension(filename: string): string {
  const parts = filename.toLowerCase().split('.');
  return parts.length > 1 ? parts[parts.length - 1] : '';
}

export function validateAttachmentFile(file: File): { valid: boolean; error?: string; extension: string } {
  const ext = getExtension(file.name);
  if (!ALLOWED_EXTENSIONS.includes(ext as (typeof ALLOWED_EXTENSIONS)[number])) {
    return {
      valid: false,
      extension: ext,
      error: `Format .${ext || 'tidak dikenal'} belum didukung. Gunakan PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, JPG/PNG, atau TXT.`,
    };
  }
  if (file.size <= 0) {
    return { valid: false, extension: ext, error: 'File kosong. Pilih file yang berisi data, ya.' };
  }
  if (file.size > MAX_ATTACHMENT_BYTES) {
    return { valid: false, extension: ext, error: 'Ukuran file maksimal 15 MB supaya perangkat tetap ringan.' };
  }
  const allowedMimes = EXT_TO_MIME[ext] ?? [];
  if (file.type && allowedMimes.length > 0 && !allowedMimes.includes(file.type) && !file.type.startsWith('text/')) {
    // Beberapa browser mengirim octet-stream untuk docx/pptx; izinkan hanya jika benar-benar cocok
    if (file.type !== 'application/octet-stream') {
      return { valid: false, extension: ext, error: 'Tipe file tidak sesuai ekstensinya.' };
    }
  }
  return { valid: true, extension: ext };
}

export function canPreviewInline(ext: string): 'image' | 'text' | 'pdf' | 'none' {
  const lower = ext.toLowerCase();
  if (['jpg', 'jpeg', 'png'].includes(lower)) return 'image';
  if (lower === 'txt') return 'text';
  if (lower === 'pdf') return 'pdf';
  return 'none';
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

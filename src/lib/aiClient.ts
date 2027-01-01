import type { AiMessage } from '@/types';

const PROXY_URL = import.meta.env.VITE_AI_PROXY_URL || '/api/ai';

export interface AiChatResponse {
  reply: string;
  model: string;
  source: 'bangunweb-proxy' | 'offline-helper';
}

function buildOfflineTutorReply(userPrompt: string): string {
  const lower = userPrompt.toLowerCase();
  if (lower.includes('pecah') || lower.includes('langkah') || lower.includes('subtugas')) {
    return [
      'Berikut rencana langkah kecil biar tugasmu terasa ringan (mode offline Tugi):',
      '1. Baca instruksi & tandai kata kunci utama (5 menit).',
      '2. Siapkan kerangka/rumus di kertas atau catatan (10 menit).',
      '3. Kerjakan bagian termudah dulu dalam 1 sesi Pomodoro (25 menit).',
      '4. Cek ulang & rapikan hasil sebelum dikumpulkan (5 menit).',
      '',
      'Aktifkan proxy BangunWeb AI di server untuk pemecahan otomatis sesuai materi spesifikmu!',
    ].join('\n');
  }
  if (lower.includes('ringkas') || lower.includes('rangkum')) {
    return [
      'Format ringkasan cepat versi Tugi (mode offline):',
      '- **Inti Topik:** Tulis 1 kalimat utama materi.',
      '- **3 Poin Kunci:** Ambil konsep yang paling sering keluar di soal.',
      '- **Contoh Nyata:** Tambahkan 1 contoh biar gampang diingat.',
      '- **Cek Mandiri:** Ubah 2 poin kunci menjadi flashcard SM-2!',
    ].join('\n');
  }
  if (lower.includes('jadwal') || lower.includes('pomodoro') || lower.includes('fokus')) {
    return 'Coba pola 25/5: 25 menit fokus tanpa notifikasi, lalu 5 menit istirahat & minum air. Setelah 4 ronde, istirahat panjang 15 menit biar otak tetap segar!';
  }
  return 'Halo! Saat ini proxy BangunWeb Router sedang offline atau belum dikonfigurasi, jadi Tugi menjawab dalam mode lokal. Kamu tetap bisa pecah tugas, ringkas catatan, dan pakai Pomodoro kapan saja. Setelah server proxy `/api/ai` aktif dengan `BANGUNWEB_API_KEY`, aku bakal jawab lebih mendalam!';
}

export async function sendAiMessage(
  messages: Pick<AiMessage, 'role' | 'content'>[],
  subjectContext?: string
): Promise<AiChatResponse> {
  const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.content || '';

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      reply: buildOfflineTutorReply(lastUser),
      model: 'local-offline-fallback',
      source: 'offline-helper',
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const res = await fetch(PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: messages.slice(-12),
        context: subjectContext || 'Pelajar SMK/SMA Indonesia',
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { reply?: string; model?: string };
    if (!data.reply) throw new Error('Respons AI kosong');
    return {
      reply: data.reply,
      model: data.model || 'bangunweb-router',
      source: 'bangunweb-proxy',
    };
  } catch {
    return {
      reply: buildOfflineTutorReply(lastUser),
      model: 'local-offline-fallback',
      source: 'offline-helper',
    };
  }
}

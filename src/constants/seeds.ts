import type {
  AcademicTerm,
  DailyQuest,
  Exam,
  Flashcard,
  FlashcardDeck,
  NoteFolder,
  PomodoroSession,
  Profile,
  Quiz,
  QuizQuestion,
  ScheduleEntry,
  Streak,
  StreakLog,
  StudyNote,
  Subject,
  Subtask,
  Task,
  TaskTag,
  UserPreferences,
  XpTransaction,
} from '@/types';
import { isoDaysFromNow, todayDateKey } from '@/lib/utils';

export const LOCAL_USER_ID = '00000000-0000-4000-8000-000000000001';

export function buildSeedData() {
  const now = new Date().toISOString();
  const today = todayDateKey();

  const profile: Profile = {
    id: LOCAL_USER_ID,
    user_id: LOCAL_USER_ID,
    display_name: 'Sobat Tugasin',
    username: 'pelajar_ceria',
    avatar_url: null,
    school_name: 'SMK / SMA Nusantara',
    grade_level: 'Kelas XI',
    timezone: 'Asia/Jakarta',
    bio: 'Belajar pelan-pelan tapi konsisten setiap hari!',
    level: 3,
    total_xp: 430,
    coins: 145,
    created_at: now,
    updated_at: now,
  };

  const preferences: UserPreferences = {
    id: 'pref-local-1',
    user_id: LOCAL_USER_ID,
    accent_palette: 'pastel-sky',
    pomodoro_focus_min: 25,
    pomodoro_short_break_min: 5,
    pomodoro_long_break_min: 15,
    daily_xp_goal: 120,
    sound_enabled: true,
    reminders_enabled: true,
    reduce_motion: false,
    widget_sync_enabled: true,
    created_at: now,
    updated_at: now,
  };

  const terms: AcademicTerm[] = [
    {
      id: 'term-2027-g',
      user_id: LOCAL_USER_ID,
      name: 'Semester Genap 2026/2027',
      start_date: '2027-01-04',
      end_date: '2027-06-20',
      is_active: true,
      created_at: now,
      updated_at: now,
    },
  ];

  const subjects: Subject[] = [
    { id: 'subj-mtk', user_id: LOCAL_USER_ID, term_id: 'term-2027-g', name: 'Matematika', code: 'MTK', teacher_name: 'Bu Sari', room: 'R. 201', color_token: 'sky', icon: 'calculator', target_hours_weekly: 4, created_at: now, updated_at: now },
    { id: 'subj-bind', user_id: LOCAL_USER_ID, term_id: 'term-2027-g', name: 'Bahasa Indonesia', code: 'BIND', teacher_name: 'Pak Hendra', room: 'R. 104', color_token: 'peach', icon: 'book-open', target_hours_weekly: 3, created_at: now, updated_at: now },
    { id: 'subj-bing', user_id: LOCAL_USER_ID, term_id: 'term-2027-g', name: 'Bahasa Inggris', code: 'BING', teacher_name: 'Ms. Nadia', room: 'Lab Bahasa', color_token: 'lavender', icon: 'languages', target_hours_weekly: 3, created_at: now, updated_at: now },
    { id: 'subj-digi', user_id: LOCAL_USER_ID, term_id: 'term-2027-g', name: 'Pemasaran Digital', code: 'PDG', teacher_name: 'Pak Dimas', room: 'Lab Komputer', color_token: 'butter', icon: 'megaphone', target_hours_weekly: 4, created_at: now, updated_at: now },
    { id: 'subj-inf', user_id: LOCAL_USER_ID, term_id: 'term-2027-g', name: 'Informatika', code: 'INF', teacher_name: 'Bu Rina', room: 'Lab RPL', color_token: 'mint', icon: 'code', target_hours_weekly: 3, created_at: now, updated_at: now },
  ];

  const schedules: ScheduleEntry[] = [
    { id: 'sch-1', user_id: LOCAL_USER_ID, subject_id: 'subj-mtk', day_of_week: 1, start_time: '07:30', end_time: '09:00', room: 'R. 201', notes: 'Bawa kalkulator & buku latihan', created_at: now, updated_at: now },
    { id: 'sch-2', user_id: LOCAL_USER_ID, subject_id: 'subj-bind', day_of_week: 1, start_time: '09:15', end_time: '10:45', room: 'R. 104', notes: 'Presentasi teks eksposisi', created_at: now, updated_at: now },
    { id: 'sch-3', user_id: LOCAL_USER_ID, subject_id: 'subj-digi', day_of_week: 2, start_time: '08:00', end_time: '10:00', room: 'Lab Komputer', notes: 'Praktik copywriting kampanye', created_at: now, updated_at: now },
    { id: 'sch-4', user_id: LOCAL_USER_ID, subject_id: 'subj-bing', day_of_week: 3, start_time: '07:30', end_time: '09:00', room: 'Lab Bahasa', notes: 'Listening & speaking practice', created_at: now, updated_at: now },
    { id: 'sch-5', user_id: LOCAL_USER_ID, subject_id: 'subj-inf', day_of_week: 4, start_time: '10:00', end_time: '12:00', room: 'Lab RPL', notes: 'Database & web offline-first', created_at: now, updated_at: now },
    { id: 'sch-6', user_id: LOCAL_USER_ID, subject_id: 'subj-mtk', day_of_week: 5, start_time: '07:30', end_time: '09:00', room: 'R. 201', notes: 'Ulasan soal mingguan', created_at: now, updated_at: now },
  ];

  const tasks: Task[] = [
    { id: 'task-1', user_id: LOCAL_USER_ID, subject_id: 'subj-mtk', title: 'Latihan Soal Peluang & Statistika', description: 'Kerjakan soal nomor 1–10 di buku paket halaman 84, lengkapi langkahnya.', status: 'todo', priority: 'high', due_date: isoDaysFromNow(0, 20), estimated_minutes: 45, xp_reward: 55, sort_order: 1, created_at: now, updated_at: now },
    { id: 'task-2', user_id: LOCAL_USER_ID, subject_id: 'subj-digi', title: 'Draft Konten Promo Kampanye Produk', description: 'Buat 3 slide carousel promosi lengkap dengan headline dan CTA yang ramah.', status: 'in_progress', priority: 'urgent', due_date: isoDaysFromNow(1, 17), estimated_minutes: 60, xp_reward: 80, sort_order: 2, created_at: now, updated_at: now },
    { id: 'task-3', user_id: LOCAL_USER_ID, subject_id: 'subj-bind', title: 'Ringkasan Materi Teks Prosedur', description: 'Tulis poin struktur, kebahasaan, dan 1 contoh paragraf singkat.', status: 'done', priority: 'medium', due_date: isoDaysFromNow(-1, 18), estimated_minutes: 30, xp_reward: 35, completed_at: now, sort_order: 3, created_at: now, updated_at: now },
    { id: 'task-4', user_id: LOCAL_USER_ID, subject_id: 'subj-bing', title: 'Hafalkan 15 Vocabulary Business English', description: 'Gunakan flashcard deck Business English selama 10 menit.', status: 'todo', priority: 'medium', due_date: isoDaysFromNow(2, 19), estimated_minutes: 25, xp_reward: 35, sort_order: 4, created_at: now, updated_at: now },
    { id: 'task-5', user_id: LOCAL_USER_ID, subject_id: 'subj-inf', title: 'Gambar Skema ERD Aplikasi Catatan', description: 'Minimal 4 tabel dengan relasi primary key & foreign key.', status: 'todo', priority: 'low', due_date: isoDaysFromNow(4, 21), estimated_minutes: 40, xp_reward: 20, sort_order: 5, created_at: now, updated_at: now },
  ];

  const subtasks: Subtask[] = [
    { id: 'sub-1', user_id: LOCAL_USER_ID, task_id: 'task-1', title: 'Review rumus rata-rata & median', is_done: true, sort_order: 1, created_at: now, updated_at: now },
    { id: 'sub-2', user_id: LOCAL_USER_ID, task_id: 'task-1', title: 'Kerjakan nomor 1–5', is_done: false, sort_order: 2, created_at: now, updated_at: now },
    { id: 'sub-3', user_id: LOCAL_USER_ID, task_id: 'task-1', title: 'Kerjakan nomor 6–10 & cek jawaban', is_done: false, sort_order: 3, created_at: now, updated_at: now },
    { id: 'sub-4', user_id: LOCAL_USER_ID, task_id: 'task-2', title: 'Tentukan target audiens & tone pastel', is_done: true, sort_order: 1, created_at: now, updated_at: now },
    { id: 'sub-5', user_id: LOCAL_USER_ID, task_id: 'task-2', title: 'Tulis caption & hashtag', is_done: false, sort_order: 2, created_at: now, updated_at: now },
  ];

  const taskTags: TaskTag[] = [
    { id: 'tag-pr', user_id: LOCAL_USER_ID, name: 'PR', color_token: 'sky', created_at: now, updated_at: now },
    { id: 'tag-proyek', user_id: LOCAL_USER_ID, name: 'Proyek', color_token: 'peach', created_at: now, updated_at: now },
    { id: 'tag-ujian', user_id: LOCAL_USER_ID, name: 'Persiapan Ujian', color_token: 'lavender', created_at: now, updated_at: now },
  ];

  const exams: Exam[] = [
    { id: 'exam-1', user_id: LOCAL_USER_ID, subject_id: 'subj-mtk', title: 'Ulangan Harian Statistika', exam_type: 'ulangan', exam_date: isoDaysFromNow(5, 8), room: 'R. 201', syllabus: 'Mean, median, modus, kuartil, dan simpangan baku', readiness_score: 65, created_at: now, updated_at: now },
    { id: 'exam-2', user_id: LOCAL_USER_ID, subject_id: 'subj-digi', title: 'Praktik Presentasi Kampanye', exam_type: 'praktik', exam_date: isoDaysFromNow(8, 9), room: 'Lab Komputer', syllabus: 'Brief strategi konten, visual mockup, dan estimasi konversi', readiness_score: 50, created_at: now, updated_at: now },
  ];

  const noteFolders: NoteFolder[] = [
    { id: 'fld-1', user_id: LOCAL_USER_ID, name: 'Ringkasan Semester', color_token: 'butter', created_at: now, updated_at: now },
    { id: 'fld-2', user_id: LOCAL_USER_ID, name: 'Rumus Cepat', color_token: 'sky', created_at: now, updated_at: now },
  ];

  const studyNotes: StudyNote[] = [
    {
      id: 'note-1',
      user_id: LOCAL_USER_ID,
      subject_id: 'subj-mtk',
      folder_id: 'fld-2',
      title: 'Rumus Ukuran Pemusatan Data',
      content_md: `### Mean (Rata-rata)
Jumlah seluruh nilai dibagi banyaknya data.

### Median
Nilai tengah setelah data diurutkan dari kecil ke besar.

### Modus
Nilai yang paling sering muncul dalam kelompok data.`,
      summary_ai: 'Mean = rata-rata, Median = nilai tengah terurut, Modus = frekuensi terbanyak.',
      is_pinned: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'note-2',
      user_id: LOCAL_USER_ID,
      subject_id: 'subj-digi',
      folder_id: 'fld-1',
      title: 'Framework Copywriting AIDA',
      content_md: `- **Attention**: Hook yang bikin pembaca berhenti scroll.
- **Interest**: Fakta atau cerita yang relevan.
- **Desire**: Manfaat utama produk bagi pembeli.
- **Action**: Ajakan jelas (CTA) seperti "Cek sekarang".`,
      summary_ai: 'AIDA memandu pembaca dari tertarik hingga melakukan aksi pembelian.',
      is_pinned: false,
      created_at: now,
      updated_at: now,
    },
  ];

  const flashcardDecks: FlashcardDeck[] = [
    { id: 'deck-bing', user_id: LOCAL_USER_ID, subject_id: 'subj-bing', title: 'Business English Dasar', description: 'Kosakata penting untuk presentasi & dunia kerja.', color_token: 'lavender', created_at: now, updated_at: now },
    { id: 'deck-mtk', user_id: LOCAL_USER_ID, subject_id: 'subj-mtk', title: 'Istilah Statistika', description: 'Hafalan kilat menjelang ulangan harian.', color_token: 'sky', created_at: now, updated_at: now },
  ];

  const flashcards: Flashcard[] = [
    { id: 'fc-1', user_id: LOCAL_USER_ID, deck_id: 'deck-bing', front_text: 'Invoice', back_text: 'Faktur / tagihan resmi pembayaran', hint: 'Dokumen transaksi', ease_factor: 2.5, interval_days: 0, repetitions: 0, next_review_at: now, created_at: now, updated_at: now },
    { id: 'fc-2', user_id: LOCAL_USER_ID, deck_id: 'deck-bing', front_text: 'Deadline', back_text: 'Batas waktu pengumpulan tugas atau proyek', hint: 'Due date', ease_factor: 2.5, interval_days: 0, repetitions: 0, next_review_at: now, created_at: now, updated_at: now },
    { id: 'fc-3', user_id: LOCAL_USER_ID, deck_id: 'deck-bing', front_text: 'Target Audience', back_text: 'Kelompok calon pelanggan yang menjadi sasaran promosi', hint: 'Pemasaran', ease_factor: 2.5, interval_days: 0, repetitions: 0, next_review_at: now, created_at: now, updated_at: now },
    { id: 'fc-4', user_id: LOCAL_USER_ID, deck_id: 'deck-mtk', front_text: 'Median', back_text: 'Nilai tengah dari data yang sudah diurutkan', hint: 'Posisi 50%', ease_factor: 2.5, interval_days: 0, repetitions: 0, next_review_at: now, created_at: now, updated_at: now },
    { id: 'fc-5', user_id: LOCAL_USER_ID, deck_id: 'deck-mtk', front_text: 'Modus', back_text: 'Nilai yang paling sering muncul', hint: 'Frekuensi tertinggi', ease_factor: 2.5, interval_days: 0, repetitions: 0, next_review_at: now, created_at: now, updated_at: now },
  ];

  const quizzes: Quiz[] = [
    { id: 'quiz-1', user_id: LOCAL_USER_ID, subject_id: 'subj-digi', title: 'Kuis Kilat AIDA & Pemasaran', source_note_id: 'note-2', difficulty: 'easy', created_at: now, updated_at: now },
  ];

  const quizQuestions: QuizQuestion[] = [
    { id: 'qq-1', user_id: LOCAL_USER_ID, quiz_id: 'quiz-1', question_text: 'Huruf "A" pertama pada framework copywriting AIDA adalah...', options_json: ['Action', 'Attention', 'Audience', 'Analysis'], correct_index: 1, explanation: 'Attention berfungsi menarik perhatian audiens di 3 detik pertama.', sort_order: 1, created_at: now, updated_at: now },
    { id: 'qq-2', user_id: LOCAL_USER_ID, quiz_id: 'quiz-1', question_text: 'Contoh Call to Action (CTA) yang efektif adalah...', options_json: ['Ini adalah produk baru.', 'Selamat pagi semua.', 'Daftar sekarang sebelum kuota penuh!', 'Terima kasih sudah membaca.'], correct_index: 2, explanation: 'CTA harus memberi instruksi spesifik dan dorongan untuk bertindak.', sort_order: 2, created_at: now, updated_at: now },
  ];

  const pomodoroSessions: PomodoroSession[] = [
    { id: 'pom-1', user_id: LOCAL_USER_ID, task_id: 'task-3', subject_id: 'subj-bind', mode: 'focus', duration_minutes: 25, completed: true, xp_earned: 50, started_at: isoDaysFromNow(-1, 16), ended_at: isoDaysFromNow(-1, 16.5), created_at: now, updated_at: now },
    { id: 'pom-2', user_id: LOCAL_USER_ID, task_id: 'task-2', subject_id: 'subj-digi', mode: 'focus', duration_minutes: 25, completed: true, xp_earned: 50, started_at: isoDaysFromNow(0, 9), ended_at: isoDaysFromNow(0, 9.5), created_at: now, updated_at: now },
  ];

  const streak: Streak = {
    id: 'streak-local-1',
    user_id: LOCAL_USER_ID,
    current_streak: 5,
    longest_streak: 9,
    freeze_count: 1,
    last_active_date: today,
    created_at: now,
    updated_at: now,
  };

  const streakLogs: StreakLog[] = [4, 3, 2, 1, 0].map((offset, idx) => ({
    id: `slog-${idx}`,
    user_id: LOCAL_USER_ID,
    activity_date: isoDaysFromNow(-offset).slice(0, 10),
    xp_total: 45 + idx * 18,
    tasks_done: idx % 2 === 0 ? 1 : 2,
    focus_minutes: 25 + (idx % 3) * 15,
    used_freeze: false,
    created_at: now,
    updated_at: now,
  }));

  const xpTransactions: XpTransaction[] = [
    { id: 'xp-1', user_id: LOCAL_USER_ID, source_type: 'task', source_id: 'task-3', xp_delta: 35, coin_delta: 15, description: 'Selesai: Ringkasan Materi Teks Prosedur', created_at: now, updated_at: now },
    { id: 'xp-2', user_id: LOCAL_USER_ID, source_type: 'pomodoro', source_id: 'pom-2', xp_delta: 50, coin_delta: 20, description: 'Fokus Pomodoro 25 menit', created_at: now, updated_at: now },
    { id: 'xp-3', user_id: LOCAL_USER_ID, source_type: 'streak_bonus', source_id: null, xp_delta: 25, coin_delta: 10, description: 'Bonus Streak Hari ke-5', created_at: now, updated_at: now },
  ];

  const dailyQuests: DailyQuest[] = [
    { id: `dq-${today}-1`, user_id: LOCAL_USER_ID, quest_date: today, quest_code: 'finish_1_task', title: 'Selesaikan 1 Tugas', target_value: 1, current_value: 0, xp_reward: 40, coin_reward: 15, claimed_at: null, created_at: now, updated_at: now },
    { id: `dq-${today}-2`, user_id: LOCAL_USER_ID, quest_date: today, quest_code: 'focus_25_min', title: 'Fokus 25 Menit', target_value: 25, current_value: 25, xp_reward: 35, coin_reward: 15, claimed_at: null, created_at: now, updated_at: now },
    { id: `dq-${today}-3`, user_id: LOCAL_USER_ID, quest_date: today, quest_code: 'review_3_cards', title: 'Ulas 3 Flashcard', target_value: 3, current_value: 0, xp_reward: 30, coin_reward: 10, claimed_at: null, created_at: now, updated_at: now },
  ];

  return {
    profile,
    preferences,
    terms,
    subjects,
    schedules,
    tasks,
    subtasks,
    taskTags,
    exams,
    noteFolders,
    studyNotes,
    flashcardDecks,
    flashcards,
    quizzes,
    quizQuestions,
    pomodoroSessions,
    streak,
    streakLogs,
    xpTransactions,
    dailyQuests,
  };
}

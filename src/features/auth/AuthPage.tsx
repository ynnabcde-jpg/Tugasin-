import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, ShieldCheck, AlertCircle, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuthStore } from '@/stores/useAuthStore';
import { isSupabaseConfigured } from '@/lib/supabase';
import { isValidEmail, validatePassword } from '@/utils/validation';

const GoogleLogo = ({ className = 'h-[18px] w-[18px] shrink-0' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

type AuthMode = 'login' | 'register' | 'forgot' | 'reset';

export const AuthPage: React.FC = () => {
  const passwordRecoveryMode = useAuthStore((s) => s.passwordRecoveryMode);
  const [mode, setMode] = useState<AuthMode>(passwordRecoveryMode ? 'reset' : 'login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [guestName, setGuestName] = useState('');
  const [showGuestPrompt, setShowGuestPrompt] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [localMsg, setLocalMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const loading = useAuthStore((s) => s.loading);
  const loginWithEmail = useAuthStore((s) => s.loginWithEmail);
  const registerWithEmail = useAuthStore((s) => s.registerWithEmail);
  const loginWithGoogle = useAuthStore((s) => s.loginWithGoogle);
  const sendPasswordReset = useAuthStore((s) => s.sendPasswordReset);
  const updatePassword = useAuthStore((s) => s.updatePassword);
  const enterGuestMode = useAuthStore((s) => s.enterGuestMode);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalMsg(null);

    if (mode === 'reset') {
      const check = validatePassword(password);
      if (!check.valid) return setLocalMsg({ type: 'error', text: check.message });
      if (password !== confirmPassword) return setLocalMsg({ type: 'error', text: 'Konfirmasi password belum sama.' });
      const res = await updatePassword(password);
      if (!res.ok) return setLocalMsg({ type: 'error', text: res.error || 'Gagal memperbarui password.' });
      setLocalMsg({ type: 'success', text: 'Password baru tersimpan! Silakan masuk.' });
      setMode('login');
      return;
    }

    if (!isValidEmail(email)) return setLocalMsg({ type: 'error', text: 'Format email belum valid.' });

    if (mode === 'forgot') {
      const res = await sendPasswordReset(email);
      setLocalMsg({ type: res.ok ? 'success' : 'error', text: res.message || res.error || '' });
      return;
    }

    if (mode === 'register') {
      if (name.trim().length < 2) return setLocalMsg({ type: 'error', text: 'Tulis nama panggilan minimal 2 huruf, ya.' });
      const pw = validatePassword(password);
      if (!pw.valid) return setLocalMsg({ type: 'error', text: pw.message });
      if (password !== confirmPassword) return setLocalMsg({ type: 'error', text: 'Konfirmasi password belum cocok.' });
      const res = await registerWithEmail(name, email, password);
      if (res.ok) setLocalMsg({ type: 'success', text: res.message || 'Akun berhasil dibuat!' });
      else setLocalMsg({ type: 'error', text: res.error || 'Gagal mendaftar.' });
      return;
    }

    const res = await loginWithEmail(email, password);
    if (!res.ok) setLocalMsg({ type: 'error', text: res.error || 'Gagal masuk.' });
  };

  return (
    <div className="min-h-screen pastel-backdrop bg-[#FDFCFD] dark:bg-[#171C33] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-6 items-center">
        {/* Branding Panel */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="text-center lg:text-left space-y-4 px-2"
        >
          <div className="inline-flex flex-col items-center lg:items-start">
            <img
              src="https://cdn.phototourl.com/anon/2027-01-01-b8d50ccd-4b83-4a4f-809b-a20361865ebd.png"
              alt="Logo resmi TUGASIN!"
              className="tugasin-float w-auto h-32 w-auto sm:h-40 object-contain drop-shadow-md max-w-[240px]" referrerPolicy="no-referrer" decoding="async" onError={(e) => { const img = e.currentTarget; if (img.dataset.fallback) return; img.dataset.fallback = '1'; img.src = `${import.meta.env.BASE_URL}logo/tugasin-logo-square.png`; }}
            />
            <h1 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#182058] dark:text-[#E8ECFA]">
              Tugasin<span className="text-[#F2B34E]">!</span>
            </h1>
            <p className="text-sm sm:text-base font-bold text-[#4A537E] dark:text-[#B9C3E6]">
              Urus Tugas, Atur Waktu, Raih Prestasi!
            </p>
          </div>
          <p className="max-w-md mx-auto lg:mx-0 text-sm leading-relaxed text-[#5A648E] dark:text-[#AAB4DA]">
            Satu tempat rapi untuk mencatat tugas sekolah, mengatur jadwal belajar, menjaga streak harian,
            merangkum materi, dan berdiskusi bersama asisten AI tanpa ribet.
          </p>
          <div className="hidden lg:grid grid-cols-2 gap-2.5 pt-2 max-w-md">
            {[
              'Manajemen tugas & deadline rapi',
              'Kalender Streak & target harian',
              'Catatan, materi & timer Pomodoro',
              'Backup lokal & siap sinkron cloud',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2 rounded-2xl bg-white/75 dark:bg-[#1F2644]/75 border border-[#E1E7FA] dark:border-[#343F6A] px-3 py-2 text-xs font-bold text-[#2F3966] dark:text-[#D5DCF5]">
                <Sparkles className="h-3.5 w-3.5 text-[#E3A64F] shrink-0" /> {item}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Auth Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="card-glass rounded-4xl p-6 sm:p-8"
        >
          {!isSupabaseConfigured && (
            <div className="mb-4 flex items-start gap-2 rounded-2xl border border-[#FCCE8E] bg-[#FFF8EB] dark:bg-[#3F3220] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#7F5210] dark:text-[#FCCE8E]">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <strong>Status Backend:</strong> Akun cloud (Supabase) belum dikonfigurasi di environment ini.
                Kamu tetap bisa mencoba semua fitur lokal lewat <strong>Mode Tamu</strong> di bawah.
              </div>
            </div>
          )}

          {mode !== 'forgot' && mode !== 'reset' && (
            <div className="mb-5 grid grid-cols-2 rounded-2xl bg-[#EEF2FF] dark:bg-[#273054] p-1">
              <button
                type="button"
                onClick={() => { setMode('login'); setLocalMsg(null); }}
                className={`rounded-xl py-2 text-xs font-extrabold transition ${
                  mode === 'login' ? 'bg-white dark:bg-[#1A203A] text-[#182058] dark:text-white shadow-sm' : 'text-[#5A648E] dark:text-[#AAB4DA]'
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => { setMode('register'); setLocalMsg(null); }}
                className={`rounded-xl py-2 text-xs font-extrabold transition ${
                  mode === 'register' ? 'bg-white dark:bg-[#1A203A] text-[#182058] dark:text-white shadow-sm' : 'text-[#5A648E] dark:text-[#AAB4DA]'
                }`}
              >
                Daftar Akun
              </button>
            </div>
          )}

          <h2 className="font-display text-xl font-extrabold text-[#182058] dark:text-[#E8ECFA]">
            {mode === 'login' && 'Selamat datang kembali'}
            {mode === 'register' && 'Buat akun TUGASIN! baru'}
            {mode === 'forgot' && 'Lupa password? Tenang'}
            {mode === 'reset' && 'Atur password baru'}
          </h2>
          <p className="mt-0.5 mb-5 text-xs text-[#5A648E] dark:text-[#AAB4DA]">
            {mode === 'login' && 'Masuk untuk melanjutkan catatan, tugas, dan streak belajarmu.'}
            {mode === 'register' && 'Mulai ruang belajar yang bersih, tanpa data contoh.'}
            {mode === 'forgot' && 'Masukkan email terdaftar untuk menerima tautan reset.'}
            {mode === 'reset' && 'Pilih password baru minimal 8 karakter dengan huruf & angka.'}
          </p>

          {localMsg && (
            <div className={`mb-4 rounded-2xl px-3.5 py-2.5 text-xs font-bold ${
              localMsg.type === 'error'
                ? 'bg-[#FDE6E8] text-[#9A2A35] border border-[#F5B9BC]'
                : 'bg-[#E3F6EE] text-[#1C6B4D] border border-[#A6E0C6]'
            }`}>
              {localMsg.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <div className="relative">
                <Input
                  label="Nama Lengkap / Panggilan"
                  placeholder="Misalnya: Raka Pratama"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <User className="pointer-events-none absolute right-3.5 top-9 h-4 w-4 text-[#8E98BD]" />
              </div>
            )}

            {mode !== 'reset' && (
              <div className="relative">
                <Input
                  label="Email"
                  type="email"
                  autoComplete="email"
                  placeholder="nama@sekolah.sch.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Mail className="pointer-events-none absolute right-3.5 top-9 h-4 w-4 text-[#8E98BD]" />
              </div>
            )}

            {mode !== 'forgot' && (
              <div className="relative">
                <Input
                  label={mode === 'reset' ? 'Password Baru' : 'Password'}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder="Minimal 8 karakter (huruf & angka)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Tampilkan atau sembunyikan password"
                  className="absolute right-3 top-8.5 p-1 text-[#8E98BD] hover:text-[#182058] dark:hover:text-white"
                  style={{ top: '31px' }}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            )}

            {(mode === 'register' || mode === 'reset') && (
              <div className="relative">
                <Input
                  label="Konfirmasi Password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Ulangi password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                <Lock className="pointer-events-none absolute right-3.5 top-9 h-4 w-4 text-[#8E98BD]" />
              </div>
            )}

            {mode === 'login' && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => { setMode('forgot'); setLocalMsg(null); }}
                  className="text-xs font-bold text-[#3D7BD4] dark:text-[#A2D6FD] hover:underline"
                >
                  Lupa password?
                </button>
              </div>
            )}

            <Button type="submit" loading={loading} className="w-full" size="lg">
              {mode === 'login' && 'Masuk ke TUGASIN!'}
              {mode === 'register' && 'Daftar & Mulai'}
              {mode === 'forgot' && 'Kirim Tautan Reset'}
              {mode === 'reset' && 'Simpan Password Baru'}
            </Button>
          </form>

          {(mode === 'forgot' || mode === 'reset') && (
            <button
              type="button"
              onClick={() => { setMode('login'); setLocalMsg(null); }}
              className="mt-3 w-full text-center text-xs font-bold text-[#5A648E] dark:text-[#AAB4DA] hover:underline"
            >
              ← Kembali ke halaman Masuk
            </button>
          )}

          {mode !== 'forgot' && mode !== 'reset' && (
            <>
              <div className="my-4 flex items-center gap-3 text-[11px] font-bold text-[#8E98BD]">
                <div className="h-px flex-1 bg-[#E1E7FA] dark:bg-[#343F6A]" />
                atau
                <div className="h-px flex-1 bg-[#E1E7FA] dark:bg-[#343F6A]" />
              </div>

              <Button
                type="button"
                variant="secondary"
                className="w-full mb-2.5"
                onClick={async () => {
                  const res = await loginWithGoogle();
                  if (!res.ok) setLocalMsg({ type: 'error', text: res.error || '' });
                }} icon={<GoogleLogo className="h-[18px] w-[18px] shrink-0" />}
              >
                Lanjutkan dengan Google
              </Button>

              <AnimatePresence mode="wait">
                {!showGuestPrompt ? (
                  <button
                    key="guest-btn"
                    type="button"
                    onClick={() => setShowGuestPrompt(true)}
                    className="w-full rounded-2xl border border-dashed border-[#B7C7F7] dark:border-[#3E4C7D] py-2.5 text-xs font-bold text-[#3B4470] dark:text-[#C5CEEC] hover:bg-[#F3F6FF] dark:hover:bg-[#273054] transition"
                  >
                    Coba Mode Tamu (Data Lokal di Perangkat Ini)
                  </button>
                ) : (
                  <motion.div
                    key="guest-form"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="rounded-2xl border border-[#A2D6FD] bg-[#F2F8FF] dark:bg-[#213050] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-start gap-2 text-[11px] text-[#274C7D] dark:text-[#C4DDFF]">
                      <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>
                        Di <strong>Mode Tamu</strong>, semua tugas, catatan, file, dan streak tersimpan lokal di perangkat ini
                        (tanpa sinkronisasi cloud). Kamu bisa backup JSON kapan saja di Pengaturan.
                      </span>
                    </div>
                    <Input
                      placeholder="Nama panggilanmu (opsional)"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Button variant="secondary" size="sm" className="flex-1" onClick={() => setShowGuestPrompt(false)}>
                        Batal
                      </Button>
                      <Button variant="warm" size="sm" className="flex-1" onClick={() => void enterGuestMode(guestName)}>
                        Masuk Mode Tamu
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
};

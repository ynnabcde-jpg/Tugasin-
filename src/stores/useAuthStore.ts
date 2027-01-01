import { create } from 'zustand';
import type { UserProfile } from '@/types/models';
import { dbClearAllUserData, dbGet, dbPut } from '@/database/db';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import { clearNativeWidgetData, isAndroidNative } from '@/services/nativeBridge';
import { signInWithNativeGoogle } from '@/services/nativeGoogleAuth';

export type AuthStatus = 'checking' | 'unauthenticated' | 'authenticated' | 'guest';

const GUEST_STORAGE_KEY = 'tugasin_guest_session_active';
const GUEST_USER_ID = 'guest-local-user';

interface AuthState {
  status: AuthStatus;
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
  passwordRecoveryMode: boolean;
  initSession: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<{ ok: boolean; message?: string; error?: string }>;
  loginWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  sendPasswordReset: (email: string) => Promise<{ ok: boolean; message?: string; error?: string }>;
  updatePassword: (newPassword: string) => Promise<{ ok: boolean; error?: string }>;
  enterGuestMode: (displayName?: string) => Promise<void>;
  updateProfile: (patch: Partial<Pick<UserProfile, 'name' | 'school' | 'grade' | 'avatarUrl'>>) => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<{ ok: boolean; error?: string }>;
  clearError: () => void;
}

function buildGuestProfile(name = 'Pelajar TUGASIN!'): UserProfile {
  const now = new Date().toISOString();
  return {
    id: GUEST_USER_ID,
    name,
    email: 'mode-lokal@perangkat.ini',
    avatarUrl: null,
    school: '',
    grade: '',
    mode: 'guest',
    createdAt: now,
    updatedAt: now,
  };
}

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'checking',
  user: null,
  loading: false,
  error: null,
  passwordRecoveryMode: false,

  clearError: () => set({ error: null }),

  initSession: async () => {
    set({ status: 'checking', error: null });
    const supabase = getSupabaseClient();

    if (supabase) {
      try {
        const { data } = await supabase.auth.getSession();
        if (data.session?.user) {
          const su = data.session.user;
          const existing = await dbGet('profiles', su.id);
          const profile: UserProfile = {
            id: su.id,
            name: existing?.name || (su.user_metadata?.full_name as string) || su.email?.split('@')[0] || 'Pelajar',
            email: su.email || '',
            avatarUrl: existing?.avatarUrl || (su.user_metadata?.avatar_url as string) || null,
            school: existing?.school || '',
            grade: existing?.grade || '',
            mode: 'supabase',
            createdAt: existing?.createdAt || su.created_at || new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          await dbPut('profiles', profile);
          set({ status: 'authenticated', user: profile });
        } else if (typeof window !== 'undefined' && window.localStorage.getItem(GUEST_STORAGE_KEY) === 'true') {
          const savedGuest = (await dbGet('profiles', GUEST_USER_ID)) || buildGuestProfile();
          await dbPut('profiles', savedGuest);
          set({ status: 'guest', user: savedGuest });
        } else {
          set({ status: 'unauthenticated', user: null });
        }

        // Listener event auth Supabase (termasuk password recovery)
        supabase.auth.onAuthStateChange(async (event, session) => {
          if (event === 'PASSWORD_RECOVERY') {
            set({ passwordRecoveryMode: true });
          }
          if (event === 'SIGNED_OUT') {
            if (window.localStorage.getItem(GUEST_STORAGE_KEY) !== 'true') {
              set({ status: 'unauthenticated', user: null, passwordRecoveryMode: false });
            }
          } else if (session?.user && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED')) {
            const su = session.user;
            const existing = await dbGet('profiles', su.id);
            const profile: UserProfile = {
              id: su.id,
              name: existing?.name || (su.user_metadata?.full_name as string) || su.email?.split('@')[0] || 'Pelajar',
              email: su.email || '',
              avatarUrl: existing?.avatarUrl || (su.user_metadata?.avatar_url as string) || null,
              school: existing?.school || '',
              grade: existing?.grade || '',
              mode: 'supabase',
              createdAt: existing?.createdAt || new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
            await dbPut('profiles', profile);
            window.localStorage.removeItem(GUEST_STORAGE_KEY);
            set({ status: 'authenticated', user: profile });
          }
        });
        return;
      } catch {
        set({ status: 'unauthenticated', user: null, error: 'Gagal memeriksa sesi online. Kamu bisa coba lagi atau pilih Mode Tamu.' });
        return;
      }
    }

    // Supabase belum dikonfigurasi: tetap cek apakah user PERNAH memilih Mode Tamu secara eksplisit
    const guestFlag = typeof window !== 'undefined' && window.localStorage.getItem(GUEST_STORAGE_KEY) === 'true';
    if (guestFlag) {
      const savedGuest = (await dbGet('profiles', GUEST_USER_ID)) || buildGuestProfile();
      await dbPut('profiles', savedGuest);
      set({ status: 'guest', user: savedGuest });
    } else {
      // Tidak pernah otomatis melewati layar Login/Register!
      set({ status: 'unauthenticated', user: null });
    }
  },

  loginWithEmail: async (email, password) => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      const msg = 'Login online butuh konfigurasi Supabase dulu (isi VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY). Untuk mencoba sekarang, kamu bisa pilih Mode Tamu di bawah.';
      set({ error: msg });
      return { ok: false, error: msg };
    }
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) {
        const friendly = error.message.includes('Invalid login')
          ? 'Email atau password belum cocok. Coba cek lagi, ya.'
          : error.message;
        set({ loading: false, error: friendly });
        return { ok: false, error: friendly };
      }
      if (data.user) {
        window.localStorage.removeItem(GUEST_STORAGE_KEY);
        const existing = await dbGet('profiles', data.user.id);
        const profile: UserProfile = {
          id: data.user.id,
          name: existing?.name || (data.user.user_metadata?.full_name as string) || data.user.email?.split('@')[0] || 'Pelajar',
          email: data.user.email || email.trim(),
          avatarUrl: existing?.avatarUrl || null,
          school: existing?.school || '',
          grade: existing?.grade || '',
          mode: 'supabase',
          createdAt: existing?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await dbPut('profiles', profile);
        set({ loading: false, status: 'authenticated', user: profile });
        return { ok: true };
      }
      set({ loading: false });
      return { ok: false, error: 'Sesi gagal dibuat. Coba ulangi beberapa saat lagi.' };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal masuk ke akun.';
      set({ loading: false, error: msg });
      return { ok: false, error: msg };
    }
  },

  registerWithEmail: async (name, email, password) => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      const msg = 'Pendaftaran akun online membutuhkan konfigurasi Supabase. Kamu tetap bisa mencoba semua fitur lokal lewat Mode Tamu.';
      set({ error: msg });
      return { ok: false, error: msg };
    }
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { full_name: name.trim() } },
      });
      if (error) {
        set({ loading: false, error: error.message });
        return { ok: false, error: error.message };
      }
      if (data.session && data.user) {
        window.localStorage.removeItem(GUEST_STORAGE_KEY);
        const profile: UserProfile = {
          id: data.user.id,
          name: name.trim(),
          email: email.trim(),
          avatarUrl: null,
          school: '',
          grade: '',
          mode: 'supabase',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await dbPut('profiles', profile);
        set({ loading: false, status: 'authenticated', user: profile });
        return { ok: true, message: 'Akun berhasil dibuat! Selamat datang di TUGASIN!.' };
      }
      set({ loading: false });
      return { ok: true, message: 'Akun terdaftar! Cek emailmu untuk verifikasi sebelum masuk.' };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal mendaftar.';
      set({ loading: false, error: msg });
      return { ok: false, error: msg };
    }
  },

  loginWithGoogle: async () => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { ok: false, error: 'Google Login membutuhkan konfigurasi Supabase Auth & Google OAuth.' };
    }
    if (isAndroidNative()) {
      try {
        const { idToken } = await signInWithNativeGoogle();
        const { error } = await supabase.auth.signInWithIdToken({
          provider: 'google',
          token: idToken,
        });
        if (error) return { ok: false, error: error.message };
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Login Google gagal.';
        return { ok: false, error: msg };
      }
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}` },
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  },

  sendPasswordReset: async (email) => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { ok: false, error: 'Reset password hanya aktif saat Supabase sudah dikonfigurasi.' };
    }
    set({ loading: true, error: null });
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/?reset=1`,
    });
    set({ loading: false });
    if (error) return { ok: false, error: error.message };
    return { ok: true, message: 'Tautan reset password sudah dikirim ke emailmu.' };
  },

  updatePassword: async (newPassword) => {
    const supabase = getSupabaseClient();
    if (!supabase) return { ok: false, error: 'Supabase belum dikonfigurasi.' };
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { ok: false, error: error.message };
    set({ passwordRecoveryMode: false });
    return { ok: true };
  },

  enterGuestMode: async (displayName) => {
    const existing = await dbGet('profiles', GUEST_USER_ID);
    const profile = existing ?? buildGuestProfile(displayName?.trim() || 'Pelajar TUGASIN!');
    if (displayName?.trim() && existing) {
      profile.name = displayName.trim();
      profile.updatedAt = new Date().toISOString();
    }
    await dbPut('profiles', profile);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(GUEST_STORAGE_KEY, 'true');
    }
    set({ status: 'guest', user: profile, error: null });
  },

  updateProfile: async (patch) => {
    const current = get().user;
    if (!current) return;
    const updated: UserProfile = {
      ...current,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    await dbPut('profiles', updated);
    const supabase = getSupabaseClient();
    if (supabase && current.mode === 'supabase') {
      await supabase.auth.updateUser({ data: { full_name: updated.name } }).catch(() => undefined);
    }
    set({ user: updated });
  },

  logout: async () => {
    const current = get().user;
    if (isSupabaseConfigured && current?.mode === 'supabase') {
      await getSupabaseClient()?.auth.signOut().catch(() => undefined);
    }
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(GUEST_STORAGE_KEY);
    }
    await clearNativeWidgetData();
    set({ status: 'unauthenticated', user: null, error: null, passwordRecoveryMode: false });
  },

  deleteAccount: async () => {
    const current = get().user;
    if (!current) return { ok: false, error: 'Tidak ada akun yang aktif.' };
    await dbClearAllUserData(current.id);
    await clearNativeWidgetData();
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(GUEST_STORAGE_KEY);
    }
    if (current.mode === 'supabase') {
      // Penghapusan akun auth Supabase memerlukan admin Edge Function di server
      await getSupabaseClient()?.auth.signOut().catch(() => undefined);
      set({ status: 'unauthenticated', user: null });
      return {
        ok: true,
        error: 'Data lokal sudah dibersihkan & kamu sudah keluar. Untuk menghapus permanen akun di server Supabase, jalankan endpoint Edge Function hapus-akun.',
      };
    }
    set({ status: 'unauthenticated', user: null });
    return { ok: true };
  },
}));

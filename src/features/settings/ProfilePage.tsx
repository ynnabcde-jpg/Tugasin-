import React, { useState } from 'react';
import { Trash2, User } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useDataStore } from '@/stores/useDataStore';
import { useUIStore } from '@/stores/useUIStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';

export const ProfilePage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const deleteAccount = useAuthStore((s) => s.deleteAccount);
  const resetMemoryState = useDataStore((s) => s.resetMemoryState);
  const openConfirm = useUIStore((s) => s.openConfirm);
  const pushToast = useUIStore((s) => s.pushToast);

  const [name, setName] = useState(user?.name || '');
  const [school, setSchool] = useState(user?.school || '');
  const [grade, setGrade] = useState(user?.grade || '');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({ name: name.trim() || user?.name || 'Pelajar', school: school.trim(), grade: grade.trim() });
    pushToast({ title: 'Profil tersimpan', variant: 'success' });
  };

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
        <User className="h-6 w-6 text-[#5B8FE0]" /> Profil Pelajar
      </h1>

      <div className="card-glass rounded-3xl p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-primary)]/40 font-display text-xl font-extrabold">
            {(user?.name || 'P').slice(0, 1).toUpperCase()}
          </div>
          <div>
            <p className="font-display text-lg font-extrabold">{user?.name}</p>
            <p className="text-xs text-[#6B759E] dark:text-[#9CA8CF]">{user?.email}</p>
            <Badge tone={user?.mode === 'guest' ? 'yellow' : 'green'} className="mt-1">
              {user?.mode === 'guest' ? 'Mode Tamu (Lokal)' : 'Akun Cloud Supabase'}
            </Badge>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          <Input label="Nama Lengkap / Panggilan" value={name} onChange={(e) => setName(e.target.value)} />
          <div className="grid sm:grid-cols-2 gap-3">
            <Input label="Sekolah" placeholder="Opsional" value={school} onChange={(e) => setSchool(e.target.value)} />
            <Input label="Kelas" placeholder="Misal: XI IPA 2" value={grade} onChange={(e) => setGrade(e.target.value)} />
          </div>
          <Button type="submit">Simpan Profil</Button>
        </form>
      </div>

      <div className="card-glass rounded-3xl p-5 border-[#F5B9BC] space-y-3">
        <h2 className="font-display text-base font-extrabold text-[#9A2A35] dark:text-[#FFA6AF]">Zona Hapus Akun</h2>
        <p className="text-xs text-[#5A648E] dark:text-[#AAB4DA]">Menghapus semua data lokal di perangkat ini secara permanen. Buat backup JSON terlebih dahulu di Pengaturan jika masih diperlukan.</p>
        <Button
          variant="danger"
          size="sm"
          icon={<Trash2 className="h-4 w-4" />}
          onClick={() =>
            openConfirm({
              title: 'Hapus Akun & Semua Data Lokal?',
              message: 'Tindakan ini tidak dapat dibatalkan. Semua tugas, catatan, streak, dan file lokal akan dibersihkan.',
              confirmLabel: 'Ya, Hapus Permanen',
              danger: true,
              onConfirm: async () => {
                const res = await deleteAccount();
                resetMemoryState();
                pushToast({ title: 'Selesai', description: res.error || 'Data lokal telah dibersihkan.', variant: 'info' });
              },
            })
          }
        >
          Hapus Akun / Data Lokal
        </Button>
      </div>
    </div>
  );
};

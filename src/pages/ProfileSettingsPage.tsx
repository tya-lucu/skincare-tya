import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { CheckCircle2, ImagePlus, LogOut, Moon, Sun } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { UserAvatarVisual } from '../components/SkincareMotionVisuals';
import { useAuth } from '../context/AuthContext';
import { compressImageFile } from '../lib/imageUtils';
import {
  SKINCARE_PREFERENCE_OPTIONS,
  SKIN_TYPES,
  type NotificationSettings,
  type SkinType,
} from '../types/skincare';

export function ProfileSettingsPage() {
  const { user, profile, darkMode, toggleDarkMode, updateUserProfile, logout } = useAuth();

  const [displayName, setDisplayName] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [skinType, setSkinType] = useState<SkinType>('Kombinasi');
  const [preferences, setPreferences] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<NotificationSettings>({
    morning: true,
    night: true,
    exfoliation: true,
    mask: true,
  });

  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || user?.displayName || '');
      setPhotoDataUrl(profile.photoDataUrl || '');
      setSkinType(profile.skinType || 'Kombinasi');
      setPreferences(profile.preferences || []);
      setNotifications(
        profile.notifications || {
          morning: true,
          night: true,
          exfoliation: true,
          mask: true,
        },
      );
    } else if (user) {
      setDisplayName(user.displayName || user.email?.split('@')[0] || '');
    }
  }, [profile, user]);

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage('');
    try {
      const compressed = await compressImageFile(file, 400, 0.75);
      setPhotoDataUrl(compressed);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal memproses foto profil.');
    }
  };

  const togglePreference = (pref: string) => {
    setPreferences((prev) => {
      if (prev.includes(pref)) {
        return prev.filter((item) => item !== pref);
      }
      if (prev.length >= 10) return prev;
      return [...prev, pref];
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    if (displayName.trim().length < 2) {
      setErrorMessage('Nama pengguna minimal 2 karakter.');
      return;
    }

    setSaving(true);
    try {
      await updateUserProfile({
        displayName: displayName.trim(),
        photoDataUrl,
        skinType,
        preferences,
        notifications,
      });
      setStatusMessage('Pengaturan profil berhasil disimpan ke cloud.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.');
    } finally {
      setSaving(false);
    }
  };

  const avatarPreview = photoDataUrl || user?.photoURL || '';

  return (
    <AppLayout
      title="Profil & Pengaturan"
      subtitle="Kelola data pribadi, jenis kulit, preferensi perawatan, notifikasi, dan tema tampilan"
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={(e) => void handleSave(e)}
          className="space-y-6 rounded-2xl border border-sky-100/90 bg-white/90 p-6 lg:col-span-8 dark:border-slate-800 dark:bg-[#151B2C]/95"
        >
          {errorMessage && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
              {errorMessage}
            </div>
          )}

          {statusMessage && (
            <div className="flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-800 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* Profile Avatar & Basic Info */}
          <div className="flex flex-col gap-5 border-b border-slate-100 pb-6 sm:flex-row sm:items-center dark:border-slate-800">
            <UserAvatarVisual
              name={displayName || 'Pengguna'}
              photoSrc={avatarPreview}
              size="lg"
            />
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Foto Profil
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Gunakan inisial bergradasi biru-pink atau unggah foto pribadi Anda.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50/60 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-100/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>Ganti Foto</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleAvatarUpload(e)}
                    className="hidden"
                  />
                </label>
                {photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setPhotoDataUrl('')}
                    className="text-xs text-rose-600 hover:underline dark:text-rose-400"
                  >
                    Gunakan Inisial Bawaan
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Nama Pengguna
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Alamat Email
              </label>
              <input
                type="email"
                readOnly
                value={profile?.email || user?.email || ''}
                className="mt-1 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Jenis Kulit Anda
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {SKIN_TYPES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSkinType(st)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    skinType === st
                      ? 'bg-gradient-to-r from-[#BAE6FD] to-[#FBCFE8] text-slate-900'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-sky-50/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Preferensi & Fokus Perawatan Kulit
            </label>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {SKINCARE_PREFERENCE_OPTIONS.map((pref) => {
                const active = preferences.includes(pref);
                return (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => togglePreference(pref)}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'border-sky-300 bg-gradient-to-r from-[#BAE6FD]/35 to-[#FBCFE8]/35 text-slate-900 dark:border-sky-700 dark:from-[#BAE6FD]/20 dark:to-[#FBCFE8]/20 dark:text-sky-100'
                        : 'border-slate-200 text-slate-600 hover:bg-sky-50/50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>{pref}</span>
                    {active && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-300" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notification Settings */}
          <div>
            <h3 className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Pengaturan Notifikasi & Pengingat
            </h3>
            <div className="mt-2 divide-y divide-slate-100 rounded-xl border border-sky-100/90 dark:divide-slate-800 dark:border-slate-800">
              {(
                [
                  { key: 'morning', label: 'Pengingat Rutinitas Pagi' },
                  { key: 'night', label: 'Pengingat Rutinitas Malam' },
                  { key: 'exfoliation', label: 'Pengingat Jadwal Eksfoliasi' },
                  { key: 'mask', label: 'Pengingat Masker Wajah' },
                ] as const
              ).map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center justify-between px-4 py-3 text-sm"
                >
                  <span className="text-slate-700 dark:text-slate-200">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={notifications[item.key]}
                    onChange={(e) =>
                      setNotifications((prev) => ({
                        ...prev,
                        [item.key]: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-sky-500"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-[#BAE6FD] to-[#FBCFE8] px-6 py-2.5 text-sm font-semibold text-slate-900 shadow-xs transition-transform hover:scale-[1.01] disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
            </button>
          </div>
        </form>

        {/* Appearance & Session Panel */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-2xl border border-sky-100/90 bg-white/90 p-6 dark:border-slate-800 dark:bg-[#151B2C]/95">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Tampilan Tema
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Sesuaikan tampilan terang lembut biru-pink atau Dark Mode yang tenang untuk kenyamanan
              mata di malam hari.
            </p>
            <button
              type="button"
              onClick={() => void toggleDarkMode()}
              className="mt-4 flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-800 transition-colors hover:bg-sky-50/70 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <span className="flex items-center gap-2.5">
                {darkMode ? (
                  <Moon className="h-4 w-4 text-sky-300" />
                ) : (
                  <Sun className="h-4 w-4 text-pink-500" />
                )}
                <span>{darkMode ? 'Dark Mode Aktif' : 'Light Mode Aktif'}</span>
              </span>
              <span className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                Ubah
              </span>
            </button>
          </div>

          <div className="rounded-2xl border border-sky-100/90 bg-white/90 p-6 dark:border-slate-800 dark:bg-[#151B2C]/95">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Sesi Akun
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Keluar dari akun Anda di perangkat ini. Data tetap tersimpan aman di cloud Firebase.
            </p>
            <button
              type="button"
              onClick={() => void logout()}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-2.5 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-400 dark:hover:bg-rose-950/50"
            >
              <LogOut className="h-4 w-4" />
              <span>Keluar (Logout)</span>
            </button>
          </div>
        </aside>
      </div>
    </AppLayout>
  );
}

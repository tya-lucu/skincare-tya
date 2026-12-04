import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Bell,
  CalendarDays,
  CheckCircle2,
  Circle,
  Moon,
  Package,
  Plus,
  Sun,
} from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import {
  isCustomUploadedImage,
  ProductAnimatedIllustration,
} from '../components/SkincareMotionVisuals';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import {
  daysUntilDate,
  formatIndonesianDate,
  getTimeBasedGreeting,
  getTodayKey,
} from '../lib/imageUtils';

export function DashboardPage() {
  const { user, profile } = useAuth();
  const {
    products,
    routines,
    routineLogs,
    schedules,
    skinProgress,
    dataLoading,
    seeding,
    seedDemoData,
    toggleRoutineStepCompleted,
  } = useData();

  const displayName =
    profile?.displayName ||
    user?.displayName ||
    user?.email?.split('@')[0] ||
    'Pengguna';
  const greeting = getTimeBasedGreeting(displayName);
  const todayKey = getTodayKey();

  const morningSteps = useMemo(
    () => routines.filter((r) => r.period === 'morning'),
    [routines],
  );
  const nightSteps = useMemo(
    () => routines.filter((r) => r.period === 'night'),
    [routines],
  );

  const morningCompletedIds = useMemo(() => {
    const log = routineLogs.find((l) => l.dateKey === todayKey && l.period === 'morning');
    return new Set(log?.completedStepIds ?? []);
  }, [routineLogs, todayKey]);

  const nightCompletedIds = useMemo(() => {
    const log = routineLogs.find((l) => l.dateKey === todayKey && l.period === 'night');
    return new Set(log?.completedStepIds ?? []);
  }, [routineLogs, todayKey]);

  const totalStepsToday = morningSteps.length + nightSteps.length;
  const completedStepsToday =
    morningSteps.filter((s) => morningCompletedIds.has(s.id)).length +
    nightSteps.filter((s) => nightCompletedIds.has(s.id)).length;

  const todaySchedules = useMemo(
    () => schedules.filter((s) => s.dateKey === todayKey),
    [schedules, todayKey],
  );

  const nextReminder = useMemo(
    () => schedules.find((s) => !s.completed && s.dateKey >= todayKey) ?? null,
    [schedules, todayKey],
  );

  const attentionProducts = useMemo(
    () =>
      products.filter(
        (p) => p.stockPercent <= 25 || daysUntilDate(p.expiryDate) <= 30,
      ),
    [products],
  );

  const recentActivities = useMemo(() => {
    const items: { id: string; title: string; meta: string; to: string }[] = [];
    if (completedStepsToday > 0) {
      items.push({
        id: 'act-routine',
        title: `${completedStepsToday} langkah rutinitas selesai hari ini`,
        meta: `Hari ini · ${formatIndonesianDate(todayKey)}`,
        to: '/routine',
      });
    }
    const latestProgress = skinProgress[skinProgress.length - 1];
    if (latestProgress) {
      items.push({
        id: `act-prog-${latestProgress.id}`,
        title: `Catatan kondisi kulit: ${latestProgress.conditionLabel} (${latestProgress.skinScore}/10)`,
        meta: `Progres Kulit · ${formatIndonesianDate(latestProgress.dateKey)}`,
        to: '/progress',
      });
    }
    products.slice(0, 2).forEach((p) => {
      items.push({
        id: `act-prod-${p.id}`,
        title: `${p.name} (${p.brand})`,
        meta: `Produk · Stok ${p.stockPercent}%`,
        to: '/products',
      });
    });
    return items.slice(0, 4);
  }, [completedStepsToday, todayKey, skinProgress, products]);

  return (
    <AppLayout
      title={greeting}
      subtitle={`Ringkasan perawatan kulit Anda · ${formatIndonesianDate(todayKey)}`}
      action={
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#BAE6FD] to-[#FBCFE8] px-4 py-2 text-xs font-semibold text-slate-900 shadow-xs transition-transform hover:scale-[1.02] whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Tambah Produk</span>
        </Link>
      }
    >
      {/* Onboarding Demo Data Prompt when collection is empty */}
      {!dataLoading && products.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-sky-200/80 bg-gradient-to-r from-[#BAE6FD]/30 to-[#FBCFE8]/30 p-6 sm:flex-row sm:items-center dark:border-slate-700 dark:from-[#BAE6FD]/12 dark:to-[#FBCFE8]/12"
        >
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Koleksi skincare Anda masih kosong
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Mulai lebih cepat dengan mengisi 6 produk contoh berilustrasi animasi, rutinitas pagi
              & malam, jadwal, serta grafik progres kulit, atau tambahkan produk secara manual.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={seeding}
              onClick={() => void seedDemoData()}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60 dark:bg-[#BAE6FD] dark:text-slate-900"
            >
              {seeding ? 'Menyiapkan Data...' : 'Isi Data Contoh'}
            </button>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah Produk</span>
            </Link>
          </div>
        </motion.div>
      )}

      {/* 4 Summary Metrics */}
      {dataLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-sky-100/70 bg-white/70 dark:border-slate-800 dark:bg-[#151B2C]/70"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-sky-100/90 bg-white/85 p-5 dark:border-slate-800 dark:bg-[#151B2C]/90">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Jumlah Produk</span>
              <Package className="h-4 w-4 text-sky-600 dark:text-sky-300" />
            </div>
            <p className="mt-3 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {products.length}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Tersimpan di koleksi aktif
            </p>
          </div>

          <div className="rounded-2xl border border-sky-100/90 bg-white/85 p-5 dark:border-slate-800 dark:bg-[#151B2C]/90">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Rutinitas Selesai</span>
              <CheckCircle2 className="h-4 w-4 text-pink-500 dark:text-pink-300" />
            </div>
            <p className="mt-3 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {completedStepsToday} / {totalStepsToday}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Langkah pagi & malam hari ini
            </p>
          </div>

          <div className="rounded-2xl border border-sky-100/90 bg-white/85 p-5 dark:border-slate-800 dark:bg-[#151B2C]/90">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Jadwal Hari Ini</span>
              <CalendarDays className="h-4 w-4 text-sky-500 dark:text-sky-300" />
            </div>
            <p className="mt-3 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {todaySchedules.length}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {todaySchedules.filter((s) => s.completed).length} sudah ditandai selesai
            </p>
          </div>

          <div className="rounded-2xl border border-sky-100/90 bg-white/85 p-5 dark:border-slate-800 dark:bg-[#151B2C]/90">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Perlu Perhatian</span>
              <AlertCircle className="h-4 w-4 text-rose-500 dark:text-rose-300" />
            </div>
            <p className="mt-3 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {attentionProducts.length}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Stok menipis atau mendekati kedaluwarsa
            </p>
          </div>
        </div>
      )}

      {/* Morning & Night Routine Checklists */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Morning Routine Card */}
        <section className="rounded-2xl border border-sky-100/90 bg-white/85 p-6 dark:border-slate-800 dark:bg-[#151B2C]/90">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Sun className="h-4 w-4 text-sky-500 dark:text-sky-300" />
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Rutinitas Pagi
              </h2>
            </div>
            <Link
              to="/routine"
              className="text-xs font-medium text-sky-700 hover:underline dark:text-sky-300"
            >
              Atur Langkah
            </Link>
          </div>

          {morningSteps.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              Belum ada langkah rutinitas pagi. Tambahkan dari halaman Rutinitas Saya.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {morningSteps.map((step) => {
                const done = morningCompletedIds.has(step.id);
                return (
                  <li key={step.id} className="py-2.5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => void toggleRoutineStepCompleted('morning', step.id)}
                      className="flex w-full items-center gap-3 text-left transition-opacity hover:opacity-85"
                    >
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-500 dark:text-sky-300" />
                      ) : (
                        <Circle className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-sm font-medium ${
                            done
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {step.stepOrder}. {step.productName}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {step.productCategory}
                          {step.notes ? ` · ${step.notes}` : ''}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Night Routine Card */}
        <section className="rounded-2xl border border-sky-100/90 bg-white/85 p-6 dark:border-slate-800 dark:bg-[#151B2C]/90">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Moon className="h-4 w-4 text-pink-500 dark:text-pink-300" />
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Rutinitas Malam
              </h2>
            </div>
            <Link
              to="/routine"
              className="text-xs font-medium text-sky-700 hover:underline dark:text-sky-300"
            >
              Atur Langkah
            </Link>
          </div>

          {nightSteps.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              Belum ada langkah rutinitas malam. Tambahkan dari halaman Rutinitas Saya.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {nightSteps.map((step) => {
                const done = nightCompletedIds.has(step.id);
                return (
                  <li key={step.id} className="py-2.5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => void toggleRoutineStepCompleted('night', step.id)}
                      className="flex w-full items-center gap-3 text-left transition-opacity hover:opacity-85"
                    >
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-pink-500 dark:text-pink-300" />
                      ) : (
                        <Circle className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-sm font-medium ${
                            done
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {step.stepOrder}. {step.productName}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {step.productCategory}
                          {step.notes ? ` · ${step.notes}` : ''}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Bottom 3-Column Section: Next Reminder, Low Stock, Recent Activity */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Next Reminder */}
        <section className="rounded-2xl border border-sky-100/90 bg-white/85 p-6 dark:border-slate-800 dark:bg-[#151B2C]/90">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-sky-600 dark:text-sky-300" />
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Pengingat Berikutnya
              </h2>
            </div>
            <Link
              to="/schedule"
              className="text-xs font-medium text-sky-700 hover:underline dark:text-sky-300"
            >
              Kalender
            </Link>
          </div>
          {nextReminder ? (
            <div className="mt-4">
              <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                {nextReminder.title}
              </p>
              <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                {formatIndonesianDate(nextReminder.dateKey)} · Pukul {nextReminder.time} ·{' '}
                {nextReminder.repeatRule}
              </p>
              {nextReminder.notes && (
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {nextReminder.notes}
                </p>
              )}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              Tidak ada pengingat tertunda. Buat jadwal eksfoliasi atau masker baru di Kalender.
            </p>
          )}
        </section>

        {/* Low Stock & Expiry Watch with animated product icon */}
        <section className="rounded-2xl border border-sky-100/90 bg-white/85 p-6 dark:border-slate-800 dark:bg-[#151B2C]/90">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Produk Hampir Habis / Exp
            </h2>
            <Link
              to="/products"
              className="text-xs font-medium text-sky-700 hover:underline dark:text-sky-300"
            >
              Semua Produk
            </Link>
          </div>
          {attentionProducts.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              Semua stok dan tanggal kedaluwarsa produk Anda masih dalam kondisi aman.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {attentionProducts.slice(0, 3).map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-sky-100 dark:border-slate-700">
                      {isCustomUploadedImage(p.imageDataUrl) ? (
                        <img
                          src={p.imageDataUrl}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <ProductAnimatedIllustration
                          category={p.category}
                          stockPercent={p.stockPercent}
                          accentHex={p.accentHex}
                          compact
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900 dark:text-white">
                        {p.name}
                      </p>
                      <p className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {p.brand} · Exp {formatIndonesianDate(p.expiryDate)}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-rose-600 dark:text-rose-400">
                    {p.stockPercent}%
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent Activity */}
        <section className="rounded-2xl border border-sky-100/90 bg-white/85 p-6 dark:border-slate-800 dark:bg-[#151B2C]/90">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Aktivitas Terbaru
          </h2>
          {recentActivities.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              Aktivitas terbaru akan muncul setelah Anda menambahkan produk atau checklist rutinitas.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {recentActivities.map((act) => (
                <li key={act.id}>
                  <Link
                    to={act.to}
                    className="group flex items-center justify-between gap-2 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-800 group-hover:text-sky-700 dark:text-slate-200 dark:group-hover:text-sky-300">
                        {act.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{act.meta}</p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-sky-600" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppLayout>
  );
}

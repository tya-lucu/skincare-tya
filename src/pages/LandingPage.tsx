import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Droplets,
  LineChart,
  Moon,
  PackageCheck,
  Sun,
} from 'lucide-react';
import { AuroraBackground } from '../components/AuroraBackground';
import {
  FeatureAnimatedVisual,
  HeroSkincareAnimation,
  RitualAnimatedShowcase,
} from '../components/SkincareMotionVisuals';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    num: '01.',
    title: 'Inventaris Produk & Pelacak Kedaluwarsa',
    desc: 'Catat tanggal beli, sisa stok dalam persentase, kecocokan jenis kulit, serta visual botol animasi agar tidak ada skincare yang terbuang.',
    icon: PackageCheck,
    span: 'lg:col-span-2',
    variant: 'inventory' as const,
  },
  {
    num: '02.',
    title: 'Rutinitas Pagi & Malam Terstruktur',
    desc: 'Susun urutan pemakaian produk dari pembersih hingga sunscreen dengan checklist harian yang tersimpan otomatis.',
    icon: Droplets,
    span: 'lg:col-span-1',
    variant: 'routine' as const,
  },
  {
    num: '03.',
    title: 'Kalender Jadwal & Siklus Eksfoliasi',
    desc: 'Atur pengingat eksfoliasi 2x seminggu, masker mingguan, dan rotasi bahan aktif agar kulit tetap tenang.',
    icon: CalendarClock,
    span: 'lg:col-span-1',
    variant: 'calendar' as const,
  },
  {
    num: '04.',
    title: 'Jurnal & Grafik Progres Kondisi Kulit',
    desc: 'Catat kondisi kulit berkala bersama skor hidrasi dan kejernihan melalui grafik interaktif untuk memantau efektivitas rutinitas.',
    icon: LineChart,
    span: 'lg:col-span-2',
    variant: 'progress' as const,
  },
];

const BENEFITS = [
  {
    metric: '100% Terpantau',
    label: 'Tidak ada lagi serum atau pelembap terbuang melewati tanggal kedaluwarsa.',
  },
  {
    metric: '2x Lebih Konsisten',
    label: 'Checklist pagi dan malam menjaga disiplin perawatan tanpa langkah terlewat.',
  },
  {
    metric: 'Visual Animasi Halus',
    label: 'Pantau sisa stok produk, simulasi ritual, dan grafik kulit lewat ilustrasi animasi lembut.',
  },
];

export function LandingPage() {
  const { user, darkMode, toggleDarkMode } = useAuth();
  const isAuthed = Boolean(user && user.emailVerified);

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100">
      <AuroraBackground />

      {/* Three-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-sky-100/80 bg-white/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0E1320]/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="font-display text-xl font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            TYAA
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#fitur"
              className="transition-colors hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              Fitur
            </a>
            <a
              href="#ritual"
              className="transition-colors hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              Ritual Harian
            </a>
            <a
              href="#keunggulan"
              className="transition-colors hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              Keunggulan
            </a>
            <Link
              to={isAuthed ? '/dashboard' : '/auth?mode=login'}
              className="transition-colors hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              {isAuthed ? 'Dasbor' : 'Masuk'}
            </Link>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void toggleDarkMode()}
              aria-label="Ubah tema gelap atau terang"
              className="rounded-xl p-2 text-slate-600 transition-colors hover:bg-sky-50 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              to={isAuthed ? '/dashboard' : '/auth?mode=register'}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#BAE6FD] to-[#FBCFE8] px-4 py-2 text-xs sm:text-sm font-semibold text-slate-900 shadow-sm transition-transform hover:scale-[1.02] whitespace-nowrap shrink-0"
            >
              <span>{isAuthed ? 'Buka Dasbor' : 'Mulai Sekarang'}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section: Animated Skincare Illustration Showcase */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid items-stretch gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col justify-center lg:col-span-6"
          >
            <p className="text-xs font-semibold tracking-wide text-sky-700 dark:text-sky-300">
              TYAA · Sistem Manajemen Skincare Modern
            </p>
            <h1
              className="mt-3 font-display font-extrabold tracking-tight text-slate-900 dark:text-white"
              style={{
                fontSize: 'clamp(2.25rem, 4vw, 3.65rem)',
                lineHeight: 1.08,
                textWrap: 'balance',
              }}
            >
              Your Skin, Your Routine, Your Glow.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Kelola seluruh produk skincare, susun rutinitas pagi dan malam yang tepat urutan, atur
              jadwal eksfoliasi, pantau tanggal kedaluwarsa, serta dokumentasikan perkembangan kulit
              Anda dalam satu ruang kerja bernuansa biru dan pink yang menenangkan.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to={isAuthed ? '/dashboard' : '/auth?mode=register'}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#BAE6FD] to-[#FBCFE8] px-6 py-3 text-sm font-semibold text-slate-900 shadow-sm transition-transform hover:scale-[1.02] whitespace-nowrap shrink-0"
              >
                <span>{isAuthed ? 'Masuk ke Dasbor' : 'Mulai Sekarang'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#fitur"
                className="inline-flex items-center gap-2 rounded-xl border border-sky-200/80 bg-white/85 px-6 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-white dark:border-slate-700 dark:bg-[#151B2C]/85 dark:text-slate-100 dark:hover:bg-[#1C2438] whitespace-nowrap shrink-0"
              >
                <span>Jelajahi Fitur</span>
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Ilustrasi Animasi Interaktif</span>
              <span aria-hidden="true">·</span>
              <span>Rutinitas Pagi & Malam</span>
              <span aria-hidden="true">·</span>
              <span>Sinkronisasi Cloud</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <HeroSkincareAnimation />
          </motion.div>
        </div>
      </section>

      {/* Bento Grid Features Section */}
      <section id="fitur" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-sky-700 dark:text-sky-300">
            Fitur Unggulan TYAA
          </p>
          <h2
            className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
            style={{ textWrap: 'balance' }}
          >
            Semua kebutuhan perawatan kulit dalam satu sistem terpadu
          </h2>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {FEATURES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.num}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.3, delay: idx * 0.06 }}
                className={`group overflow-hidden rounded-2xl border border-sky-100/90 bg-white/85 p-6 shadow-xs transition-transform duration-200 hover:-translate-y-0.5 dark:border-slate-800 dark:bg-[#151B2C]/90 ${item.span}`}
              >
                <div className="flex h-full flex-col justify-between gap-5">
                  <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        <Icon className="h-4 w-4 text-sky-600 dark:text-sky-300" />
                        <span>{item.num}</span>
                      </div>
                      <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {item.desc}
                      </p>
                    </div>
                    {item.span === 'lg:col-span-2' && (
                      <div className="w-full shrink-0 sm:w-56">
                        <FeatureAnimatedVisual variant={item.variant} />
                      </div>
                    )}
                  </div>

                  {item.span === 'lg:col-span-1' && (
                    <FeatureAnimatedVisual variant={item.variant} />
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* Ritual Harian Section with Interactive Animated Sequence */}
      <section id="ritual" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-8 overflow-hidden rounded-3xl border border-sky-100/90 bg-white/90 p-6 sm:p-10 lg:grid-cols-12 dark:border-slate-800 dark:bg-[#151B2C]/90">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-pink-600 dark:text-pink-300">
                <Droplets className="h-4 w-4" />
                <span>Ritual Pagi & Malam Terjaga</span>
              </div>
              <h2
                className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                Susun langkah skincare Anda dari pembersih hingga pelindung matahari
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Setiap produk tampil dengan ilustrasi botol animasi yang memvisualisasikan sisa
                stok cairannya. Hubungkan langsung ke daftar langkah Pagi & Malam agar rutinitas
                terasa ringan dan konsisten setiap hari.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to={isAuthed ? '/routine' : '/auth?mode=register'}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#BAE6FD] to-[#FBCFE8] px-5 py-2.5 text-sm font-semibold text-slate-900 transition-transform hover:scale-[1.02]"
              >
                <span>{isAuthed ? 'Kelola Rutinitas' : 'Daftar & Mulai'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to={isAuthed ? '/products' : '/auth?mode=login'}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-sky-50/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <span>{isAuthed ? 'Lihat Produk' : 'Sudah Punya Akun'}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <RitualAnimatedShowcase />
          </div>
        </div>
      </section>

      {/* Keunggulan Section */}
      <section id="keunggulan" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold text-sky-700 dark:text-sky-300">
              Mengapa Memilih TYAA
            </p>
            <h2
              className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Dirancang untuk ketenangan rutinitas harian Anda
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Tanpa tampilan penuh gangguan. TYAA memadukan pencatatan dermatologis yang rapi
              dengan palet biru-pink yang lembut dan animasi interaktif yang nyaman dilihat setiap
              pagi dan malam.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
            {BENEFITS.map((b) => (
              <div
                key={b.metric}
                className="rounded-2xl border border-sky-100/90 bg-white/85 p-5 dark:border-slate-800 dark:bg-[#151B2C]/90"
              >
                <CheckCircle2 className="h-4 w-4 text-sky-600 dark:text-sky-300" />
                <p className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
                  {b.metric}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {b.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quiet Modern Footer */}
      <footer className="border-t border-sky-100/80 bg-white/75 dark:border-slate-800 dark:bg-[#121828]/85">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8 dark:text-slate-400">
          <div>
            <span className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
              TYAA
            </span>
            <span className="ml-2">· Sistem Manajemen Skincare Modern</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#fitur" className="hover:text-slate-900 dark:hover:text-white">
              Fitur
            </a>
            <a href="#ritual" className="hover:text-slate-900 dark:hover:text-white">
              Ritual Harian
            </a>
            <Link
              to={isAuthed ? '/dashboard' : '/auth?mode=login'}
              className="hover:text-slate-900 dark:hover:text-white"
            >
              {isAuthed ? 'Dasbor' : 'Masuk'}
            </Link>
            {!isAuthed && (
              <Link
                to="/auth?mode=register"
                className="hover:text-slate-900 dark:hover:text-white"
              >
                Daftar Akun
              </Link>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

import { useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  CalendarDays,
  LayoutDashboard,
  LineChart,
  ListChecks,
  LogOut,
  Menu,
  Moon,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { AuroraBackground } from './AuroraBackground';
import { UserAvatarVisual } from './SkincareMotionVisuals';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Beranda', icon: LayoutDashboard },
  { to: '/products', label: 'Produk Saya', icon: Package },
  { to: '/routine', label: 'Rutinitas Saya', icon: ListChecks },
  { to: '/schedule', label: 'Jadwal', icon: CalendarDays },
  { to: '/progress', label: 'Progres Kulit', icon: LineChart },
  { to: '/settings', label: 'Profil & Pengaturan', icon: Settings },
];

const MOBILE_NAV_ITEMS = [
  { to: '/dashboard', label: 'Beranda', icon: LayoutDashboard },
  { to: '/products', label: 'Produk', icon: Package },
  { to: '/routine', label: 'Rutinitas', icon: ListChecks },
  { to: '/schedule', label: 'Jadwal', icon: CalendarDays },
  { to: '/progress', label: 'Progres', icon: LineChart },
];

export function AppLayout({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const { user, profile, darkMode, toggleDarkMode, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const displayName =
    profile?.displayName ||
    user?.displayName ||
    user?.email?.split('@')[0] ||
    'Pengguna';
  const avatarSrc = profile?.photoDataUrl || user?.photoURL || '';

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100">
      <AuroraBackground subtle />

      <div className="flex min-h-screen">
        {/* Desktop / Tablet Sidebar */}
        <aside
          className={`hidden md:flex shrink-0 flex-col justify-between border-r border-sky-100/90 bg-white/85 backdrop-blur-md transition-[width] duration-200 dark:border-slate-800 dark:bg-[#121828]/90 ${
            collapsed ? 'w-[76px]' : 'w-[256px]'
          }`}
        >
          <div>
            <div className="flex h-16 items-center justify-between border-b border-sky-100/80 px-4 dark:border-slate-800/80">
              <Link
                to="/"
                className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
              >
                {collapsed ? 'T' : 'TYAA'}
              </Link>
              <button
                type="button"
                onClick={() => setCollapsed((v) => !v)}
                aria-label={collapsed ? 'Perluas sidebar' : 'Perkecil sidebar'}
                className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-sky-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                {collapsed ? (
                  <PanelLeftOpen className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )}
              </button>
            </div>

            <nav className="mt-4 space-y-1 px-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-gradient-to-r from-[#BAE6FD]/55 to-[#FBCFE8]/55 text-slate-900 dark:from-[#BAE6FD]/20 dark:to-[#FBCFE8]/20 dark:text-white'
                          : 'text-slate-600 hover:bg-sky-50/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          <div className="border-t border-sky-100/80 p-3 dark:border-slate-800/80">
            <div
              className={`flex items-center gap-3 rounded-xl p-2 ${
                collapsed ? 'justify-center' : ''
              }`}
            >
              <UserAvatarVisual name={displayName} photoSrc={avatarSrc} size="sm" />
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {displayName}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {profile?.skinType ? `Kulit ${profile.skinType}` : 'Akun Aktif'}
                  </p>
                </div>
              )}
            </div>
            {!collapsed && (
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void toggleDarkMode()}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200/80 px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-sky-50/70 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  {darkMode ? (
                    <>
                      <Sun className="h-3.5 w-3.5" />
                      <span>Terang</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5" />
                      <span>Gelap</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-200/80 px-3 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400 dark:hover:bg-rose-950/40 whitespace-nowrap"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Keluar</span>
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-slate-900/40 md:hidden"
              onClick={() => setMobileOpen(false)}
            >
              <motion.div
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ duration: 0.2 }}
                onClick={(e) => e.stopPropagation()}
                className="flex h-full w-72 flex-col justify-between bg-white p-4 dark:bg-[#121828]"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-sky-100 pb-3 dark:border-slate-800">
                    <span className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                      TYAA
                    </span>
                    <button
                      type="button"
                      onClick={() => setMobileOpen(false)}
                      aria-label="Tutup menu"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-sky-50 dark:text-slate-400 dark:hover:bg-slate-800"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                  <nav className="mt-4 space-y-1">
                    {NAV_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          className={({ isActive }) =>
                            `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                              isActive
                                ? 'bg-gradient-to-r from-[#BAE6FD]/55 to-[#FBCFE8]/55 text-slate-900 dark:from-[#BAE6FD]/20 dark:to-[#FBCFE8]/20 dark:text-white'
                                : 'text-slate-600 hover:bg-sky-50 dark:text-slate-300 dark:hover:bg-slate-800'
                            }`
                          }
                        >
                          <Icon className="h-4 w-4" />
                          <span>{item.label}</span>
                        </NavLink>
                      );
                    })}
                  </nav>
                </div>

                <div className="space-y-2 border-t border-sky-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => void toggleDarkMode()}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
                  >
                    {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    <span>{darkMode ? 'Mode Terang' : 'Mode Gelap'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void logout()}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-xs font-medium text-rose-600 dark:border-rose-900 dark:text-rose-400"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Keluar Akun</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content Viewport */}
        <div className="flex min-w-0 flex-1 flex-col pb-16 md:pb-0">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-sky-100/80 bg-white/80 px-4 backdrop-blur-md sm:px-6 lg:px-8 dark:border-slate-800/80 dark:bg-[#121828]/85">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Buka menu navigasi"
                className="rounded-lg p-2 text-slate-600 hover:bg-sky-50 md:hidden dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
                  {title}
                </h1>
                {subtitle && (
                  <p className="hidden truncate text-xs text-slate-500 sm:block dark:text-slate-400">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
            {action && <div className="shrink-0">{action}</div>}
          </header>

          <motion.main
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 lg:px-8"
          >
            {children}
          </motion.main>
        </div>
      </div>

      {/* Compact Mobile Bottom Nav (<= 15% viewport height) */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex h-14 items-center justify-around border-t border-sky-100/90 bg-white/95 px-2 md:hidden dark:border-slate-800 dark:bg-[#121828]/95">
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 px-2 py-1 text-[10px] font-medium whitespace-nowrap ${
                  isActive
                    ? 'text-sky-700 dark:text-sky-300'
                    : 'text-slate-500 dark:text-slate-400'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}

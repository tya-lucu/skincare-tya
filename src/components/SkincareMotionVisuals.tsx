import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  CalendarDays,
  Check,
  Droplets,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { ProductCategory } from '../types/skincare';

export function isCustomUploadedImage(src?: string | null): boolean {
  if (!src) return false;
  return src.startsWith('data:image/') || src.startsWith('https://') || src.startsWith('http://');
}

export function UserAvatarVisual({
  name,
  photoSrc,
  size = 'sm',
}: {
  name: string;
  photoSrc?: string | null;
  size?: 'sm' | 'lg';
}) {
  const dimClass = size === 'lg' ? 'h-20 w-20 text-2xl' : 'h-9 w-9 text-xs';

  if (isCustomUploadedImage(photoSrc)) {
    return (
      <img
        src={photoSrc as string}
        alt={name}
        referrerPolicy="no-referrer"
        className={`${dimClass} shrink-0 rounded-full border border-pink-100 object-cover dark:border-slate-700`}
      />
    );
  }

  const initial = (name.trim().charAt(0) || 'T').toUpperCase();
  return (
    <motion.div
      whileHover={{ scale: 1.04 }}
      transition={{ duration: 0.18 }}
      aria-label={name}
      className={`${dimClass} flex shrink-0 items-center justify-center rounded-full border border-sky-200/80 bg-gradient-to-br from-[#BAE6FD] to-[#FBCFE8] font-display font-bold text-slate-900 shadow-xs dark:border-slate-700`}
    >
      {initial}
    </motion.div>
  );
}

/**
 * Animated skincare bottle illustration tailored by category and live stock percentage.
 */
export function ProductAnimatedIllustration({
  category,
  stockPercent = 75,
  accentHex,
  compact = false,
}: {
  category: ProductCategory | string;
  stockPercent?: number;
  accentHex?: string;
  compact?: boolean;
}) {
  const reduced = useReducedMotion();
  const safeStock = Math.max(8, Math.min(100, stockPercent));

  const isPinkTone =
    accentHex === '#FBCFE8' ||
    accentHex === '#F9A8D4' ||
    category === 'Pembersih' ||
    category === 'Pelembap' ||
    category === 'Masker' ||
    category === 'Eksfoliasi';

  const primaryColor = isPinkTone ? '#F9A8D4' : '#7DD3FC';
  const secondaryColor = isPinkTone ? '#FCE7F3' : '#E0F2FE';
  const bgGradient = isPinkTone
    ? 'from-[#FCE7F3]/85 via-[#F8FAFF] to-[#E0F2FE]/80 dark:from-[#261B2E]/90 dark:via-[#151B2C] dark:to-[#162238]/90'
    : 'from-[#E0F2FE]/85 via-[#F8FAFF] to-[#FCE7F3]/80 dark:from-[#162238]/90 dark:via-[#151B2C] dark:to-[#261B2E]/90';

  const renderShape = () => {
    // Dropper bottle: Serum / Eksfoliasi
    if (category === 'Serum' || category === 'Eksfoliasi') {
      const liquidHeight = Math.round((safeStock / 100) * 44);
      const liquidY = 86 - liquidHeight;
      return (
        <svg viewBox="0 0 100 108" className={compact ? 'h-9 w-9' : 'h-28 w-28'} aria-hidden="true">
          {/* Dropper bulb & collar */}
          <rect x="43" y="10" width="14" height="14" rx="7" fill="#94A3B8" opacity="0.7" />
          <rect x="39" y="23" width="22" height="8" rx="3" fill="#CBD5E1" />
          {/* Glass body */}
          <rect
            x="30"
            y="32"
            width="40"
            height="58"
            rx="12"
            fill={secondaryColor}
            fillOpacity="0.55"
            stroke={primaryColor}
            strokeWidth="2.5"
          />
          {/* Animated liquid fill */}
          <clipPath id={`drop-${category}-${compact ? 's' : 'l'}`}>
            <rect x="32" y="34" width="36" height="54" rx="10" />
          </clipPath>
          <g clipPath={`url(#drop-${category}-${compact ? 's' : 'l'})`}>
            <motion.rect
              x="32"
              y={liquidY}
              width="36"
              height={liquidHeight + 6}
              fill={primaryColor}
              fillOpacity="0.75"
              animate={reduced ? undefined : { y: [liquidY, liquidY - 2, liquidY] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </g>
          {/* Minimalist label */}
          <rect x="38" y="48" width="24" height="22" rx="4" fill="#FFFFFF" fillOpacity="0.85" />
          <line x1="43" y1="56" x2="57" y2="56" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
          <line x1="45" y1="62" x2="55" y2="62" stroke={primaryColor} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    }

    // Jar: Pelembap / Masker
    if (category === 'Pelembap' || category === 'Masker') {
      const liquidHeight = Math.round((safeStock / 100) * 30);
      const liquidY = 82 - liquidHeight;
      return (
        <svg viewBox="0 0 100 108" className={compact ? 'h-9 w-9' : 'h-28 w-28'} aria-hidden="true">
          <rect x="27" y="34" width="46" height="11" rx="5" fill={primaryColor} />
          <rect
            x="23"
            y="45"
            width="54"
            height="42"
            rx="16"
            fill={secondaryColor}
            fillOpacity="0.6"
            stroke={primaryColor}
            strokeWidth="2.5"
          />
          <clipPath id={`jar-${category}-${compact ? 's' : 'l'}`}>
            <rect x="25" y="47" width="50" height="38" rx="14" />
          </clipPath>
          <g clipPath={`url(#jar-${category}-${compact ? 's' : 'l'})`}>
            <motion.rect
              x="25"
              y={liquidY}
              width="50"
              height={liquidHeight + 6}
              fill={primaryColor}
              fillOpacity="0.72"
              animate={reduced ? undefined : { y: [liquidY, liquidY - 1.5, liquidY] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            />
          </g>
          <rect x="36" y="57" width="28" height="16" rx="4" fill="#FFFFFF" fillOpacity="0.85" />
          <line x1="42" y1="65" x2="58" y2="65" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    }

    // Tube: Sunscreen
    if (category === 'Sunscreen') {
      const liquidHeight = Math.round((safeStock / 100) * 44);
      const liquidY = 74 - liquidHeight;
      return (
        <svg viewBox="0 0 100 108" className={compact ? 'h-9 w-9' : 'h-28 w-28'} aria-hidden="true">
          <path
            d="M31 20 L69 20 L63 76 L37 76 Z"
            fill={secondaryColor}
            fillOpacity="0.6"
            stroke={primaryColor}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect x="31" y="16" width="38" height="6" rx="2" fill={primaryColor} />
          <rect x="40" y="76" width="20" height="14" rx="4" fill="#CBD5E1" />
          <clipPath id={`tube-${compact ? 's' : 'l'}`}>
            <path d="M33 23 L67 23 L61 74 L39 74 Z" />
          </clipPath>
          <g clipPath={`url(#tube-${compact ? 's' : 'l'})`}>
            <motion.rect
              x="32"
              y={liquidY}
              width="36"
              height={liquidHeight + 8}
              fill={primaryColor}
              fillOpacity="0.72"
              animate={reduced ? undefined : { y: [liquidY, liquidY - 2, liquidY] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            />
          </g>
          <rect x="40" y="38" width="20" height="18" rx="3" fill="#FFFFFF" fillOpacity="0.86" />
          <line x1="44" y1="45" x2="56" y2="45" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
          <line x1="46" y1="50" x2="54" y2="50" stroke={primaryColor} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    }

    // Pump bottle: Pembersih / Toner / Lainnya
    const liquidHeight = Math.round((safeStock / 100) * 42);
    const liquidY = 86 - liquidHeight;
    return (
      <svg viewBox="0 0 100 108" className={compact ? 'h-9 w-9' : 'h-28 w-28'} aria-hidden="true">
        <path d="M48 14 L62 14 L62 19 L48 19 Z" fill="#94A3B8" />
        <rect x="45" y="18" width="10" height="14" rx="2" fill="#CBD5E1" />
        <rect x="40" y="29" width="20" height="7" rx="3" fill="#94A3B8" opacity="0.65" />
        <rect
          x="31"
          y="36"
          width="38"
          height="54"
          rx="11"
          fill={secondaryColor}
          fillOpacity="0.58"
          stroke={primaryColor}
          strokeWidth="2.5"
        />
        <clipPath id={`pump-${category}-${compact ? 's' : 'l'}`}>
          <rect x="33" y="38" width="34" height="50" rx="9" />
        </clipPath>
        <g clipPath={`url(#pump-${category}-${compact ? 's' : 'l'})`}>
          <motion.rect
            x="33"
            y={liquidY}
            width="34"
            height={liquidHeight + 6}
            fill={primaryColor}
            fillOpacity="0.72"
            animate={reduced ? undefined : { y: [liquidY, liquidY - 2, liquidY] }}
            transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
        <rect x="39" y="50" width="22" height="20" rx="4" fill="#FFFFFF" fillOpacity="0.85" />
        <line x1="44" y1="58" x2="56" y2="58" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
        <line x1="46" y1="63" x2="54" y2="63" stroke={primaryColor} strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  };

  if (compact) {
    return (
      <div
        className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${bgGradient}`}
      >
        {renderShape()}
      </div>
    );
  }

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br ${bgGradient}`}
    >
      <motion.div
        aria-hidden="true"
        animate={reduced ? undefined : { scale: [1, 1.12, 1], opacity: [0.35, 0.6, 0.35] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute h-28 w-28 rounded-full blur-xl"
        style={{ backgroundColor: primaryColor }}
      />
      <motion.div
        animate={reduced ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10"
      >
        {renderShape()}
      </motion.div>
    </div>
  );
}

/**
 * Hero animated showcase for Landing Page (no static photos).
 */
export function HeroSkincareAnimation() {
  const reduced = useReducedMotion();

  return (
    <div className="relative flex h-full min-h-[380px] flex-col justify-between overflow-hidden rounded-3xl border border-sky-100/90 bg-gradient-to-br from-[#E0F2FE]/80 via-white/90 to-[#FCE7F3]/85 p-6 shadow-sm dark:border-slate-800 dark:from-[#162138] dark:via-[#151B2C] dark:to-[#241B30]">
      {/* Animated Soft Aurora Orbs */}
      <motion.div
        aria-hidden="true"
        animate={reduced ? undefined : { x: [0, 18, 0], y: [0, -14, 0], scale: [1, 1.08, 1] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -right-10 -top-10 h-52 w-52 rounded-full bg-[#BAE6FD]/60 blur-2xl dark:bg-[#38BDF8]/20"
      />
      <motion.div
        aria-hidden="true"
        animate={reduced ? undefined : { x: [0, -16, 0], y: [0, 14, 0], scale: [1, 1.1, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -bottom-10 -left-8 h-52 w-52 rounded-full bg-[#FBCFE8]/65 blur-2xl dark:bg-[#F472B6]/20"
      />

      {/* Top Mini Header inside stage */}
      <div className="relative z-10 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span className="font-semibold text-sky-700 dark:text-sky-300">
          Koleksi Skincare Aktif
        </span>
        <span className="tabular-nums">Pagi & Malam</span>
      </div>

      {/* Animated Trio of Skincare Bottles */}
      <div className="relative z-10 my-6 flex items-end justify-center gap-4 sm:gap-7">
        {/* Left: Pink Cleanser */}
        <motion.div
          animate={reduced ? undefined : { y: [0, -8, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
          className="flex flex-col items-center"
        >
          <div className="h-24 w-20 overflow-hidden rounded-2xl border border-pink-100/90 bg-white/80 p-2 shadow-xs backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/70">
            <ProductAnimatedIllustration
              category="Pembersih"
              stockPercent={78}
              accentHex="#FBCFE8"
              compact
            />
          </div>
          <span className="mt-2 text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Cleanser
          </span>
        </motion.div>

        {/* Center: Hero Blue Serum */}
        <motion.div
          animate={reduced ? undefined : { y: [0, -12, 0] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
          className="flex flex-col items-center"
        >
          <div className="h-32 w-28 overflow-hidden rounded-2xl border border-sky-200/90 bg-white/90 p-2 shadow-sm backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/80">
            <ProductAnimatedIllustration
              category="Serum"
              stockPercent={86}
              accentHex="#93C5FD"
            />
          </div>
          <span className="mt-2 text-xs font-semibold text-slate-800 dark:text-slate-100">
            Glow Serum
          </span>
        </motion.div>

        {/* Right: Soft Pink Cream */}
        <motion.div
          animate={reduced ? undefined : { y: [0, -7, 0] }}
          transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          className="flex flex-col items-center"
        >
          <div className="h-24 w-20 overflow-hidden rounded-2xl border border-pink-100/90 bg-white/80 p-2 shadow-xs backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/70">
            <ProductAnimatedIllustration
              category="Pelembap"
              stockPercent={65}
              accentHex="#FBCFE8"
              compact
            />
          </div>
          <span className="mt-2 text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Pelembap
          </span>
        </motion.div>
      </div>

      {/* Bottom Floating Routine Preview Card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.2 }}
        className="relative z-10 rounded-2xl border border-sky-100/90 bg-white/90 p-4 backdrop-blur-md dark:border-slate-700/80 dark:bg-[#121828]/90"
      >
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 font-semibold text-sky-700 dark:text-sky-300">
            <Droplets className="h-3.5 w-3.5" />
            Pratinjau Rutinitas Pagi
          </span>
          <span className="tabular-nums">4 Langkah</span>
        </div>
        <p className="mt-1.5 font-display text-sm font-bold text-slate-900 dark:text-white">
          Hidrasi & Perlindungan Barrier
        </p>
        <div className="mt-2.5 flex items-center gap-2">
          {['Pembersih', 'Toner', 'Serum', 'SPF 50+'].map((step, i) => (
            <motion.div
              key={step}
              animate={reduced ? undefined : { opacity: [0.65, 1, 0.65] }}
              transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.4 }}
              className="flex-1 rounded-lg bg-gradient-to-r from-[#BAE6FD]/45 to-[#FBCFE8]/45 px-2 py-1 text-center text-[10px] font-medium text-slate-800 dark:from-[#BAE6FD]/20 dark:to-[#FBCFE8]/20 dark:text-slate-200"
            >
              {step}
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

/**
 * Animated Bento feature illustrations for Landing Page.
 */
export function FeatureAnimatedVisual({
  variant,
}: {
  variant: 'inventory' | 'routine' | 'calendar' | 'progress';
}) {
  const reduced = useReducedMotion();

  if (variant === 'inventory') {
    const bars = [
      { label: 'Serum', pct: 82, color: 'from-[#7DD3FC] to-[#BAE6FD]' },
      { label: 'Toner', pct: 58, color: 'from-[#F9A8D4] to-[#FBCFE8]' },
      { label: 'SPF 50', pct: 34, color: 'from-[#93C5FD] to-[#FBCFE8]' },
    ];
    return (
      <div className="flex h-40 w-full flex-col justify-center gap-2.5 rounded-xl border border-sky-100/90 bg-gradient-to-br from-[#E0F2FE]/60 to-[#FCE7F3]/60 p-4 dark:border-slate-700/70 dark:from-[#162138]/70 dark:to-[#241B30]/70">
        {bars.map((bar, idx) => (
          <div key={bar.label} className="space-y-1">
            <div className="flex justify-between text-[11px] font-medium text-slate-700 dark:text-slate-200">
              <span>{bar.label}</span>
              <span className="tabular-nums">{bar.pct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/80 dark:bg-slate-800">
              <motion.div
                initial={{ width: '15%' }}
                whileInView={{ width: `${bar.pct}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, delay: idx * 0.15, ease: 'easeOut' }}
                className={`h-full rounded-full bg-gradient-to-r ${bar.color}`}
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'routine') {
    const steps = ['Cleanser', 'Hydrating Toner', 'Barrier Cream'];
    return (
      <div className="flex h-36 w-full flex-col justify-center gap-2 rounded-xl border border-pink-100/90 bg-gradient-to-br from-[#FCE7F3]/65 to-[#E0F2FE]/65 p-3.5 dark:border-slate-700/70 dark:from-[#241B30]/70 dark:to-[#162138]/70">
        {steps.map((s, idx) => (
          <motion.div
            key={s}
            animate={reduced ? undefined : { x: [0, 3, 0] }}
            transition={{ duration: 3, repeat: Infinity, delay: idx * 0.45 }}
            className="flex items-center justify-between rounded-lg bg-white/85 px-3 py-1.5 text-xs font-medium text-slate-800 dark:bg-slate-900/70 dark:text-slate-200"
          >
            <span>
              {idx + 1}. {s}
            </span>
            <Check className="h-3.5 w-3.5 text-sky-600 dark:text-sky-300" />
          </motion.div>
        ))}
      </div>
    );
  }

  if (variant === 'calendar') {
    const days = [12, 13, 14, 15, 16, 17, 18];
    return (
      <div className="flex h-36 w-full flex-col justify-center rounded-xl border border-sky-100/90 bg-gradient-to-br from-[#E0F2FE]/65 to-[#FCE7F3]/65 p-3.5 dark:border-slate-700/70 dark:from-[#162138]/70 dark:to-[#241B30]/70">
        <div className="mb-2.5 flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="h-3.5 w-3.5 text-sky-600 dark:text-sky-300" />
            Jadwal Mingguan
          </span>
          <span>Eksfoliasi 2x</span>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {days.map((d, i) => {
            const highlight = i === 1 || i === 4;
            return (
              <motion.div
                key={d}
                animate={
                  highlight && !reduced
                    ? { scale: [1, 1.08, 1] }
                    : undefined
                }
                transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.2 }}
                className={`flex h-9 items-center justify-center rounded-lg text-xs font-semibold tabular-nums ${
                  highlight
                    ? 'bg-gradient-to-br from-[#BAE6FD] to-[#FBCFE8] text-slate-900'
                    : 'bg-white/75 text-slate-500 dark:bg-slate-900/60 dark:text-slate-400'
                }`}
              >
                {d}
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  // Progress curve SVG animation
  return (
    <div className="flex h-40 w-full flex-col justify-between rounded-xl border border-pink-100/90 bg-gradient-to-br from-[#FCE7F3]/65 to-[#E0F2FE]/65 p-4 dark:border-slate-700/70 dark:from-[#241B30]/70 dark:to-[#162138]/70">
      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-200">
        <span>Tren Hidrasi Kulit</span>
        <span className="tabular-nums text-sky-700 dark:text-sky-300">+32%</span>
      </div>
      <svg viewBox="0 0 220 75" className="h-24 w-full" aria-hidden="true">
        <motion.path
          d="M 10 58 Q 55 52, 85 40 T 150 26 T 210 14"
          fill="none"
          stroke="#0EA5E9"
          strokeWidth="3"
          strokeLinecap="round"
          initial={{ pathLength: 0.1 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
        <motion.path
          d="M 10 64 Q 60 58, 95 48 T 155 34 T 210 22"
          fill="none"
          stroke="#F472B6"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: 0.1 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: 'easeOut' }}
        />
        <circle cx="210" cy="14" r="4" fill="#0EA5E9" />
        <circle cx="210" cy="22" r="3.5" fill="#F472B6" />
      </svg>
    </div>
  );
}

/**
 * Interactive AM / PM Animated Ritual Showcase for Landing Page #ritual section.
 */
export function RitualAnimatedShowcase() {
  const [mode, setMode] = useState<'morning' | 'night'>('morning');
  const reduced = useReducedMotion();

  const items =
    mode === 'morning'
      ? [
          { step: '01', name: 'Gentle Cloud Cleanser', cat: 'Pembersih' as ProductCategory },
          { step: '02', name: 'Aqua Calm Toner', cat: 'Toner' as ProductCategory },
          { step: '03', name: 'Niacinamide Glow Serum', cat: 'Serum' as ProductCategory },
          { step: '04', name: 'Airy UV Veil SPF 50+', cat: 'Sunscreen' as ProductCategory },
        ]
      : [
          { step: '01', name: 'Gentle Cloud Cleanser', cat: 'Pembersih' as ProductCategory },
          { step: '02', name: 'PHA Gentle Polish', cat: 'Eksfoliasi' as ProductCategory },
          { step: '03', name: 'Ceramide Velvet Cream', cat: 'Pelembap' as ProductCategory },
          { step: '04', name: 'Calming Overnight Mask', cat: 'Masker' as ProductCategory },
        ];

  return (
    <div className="flex h-full min-h-[280px] flex-col justify-between rounded-2xl border border-sky-100/90 bg-gradient-to-br from-[#E0F2FE]/70 via-white/90 to-[#FCE7F3]/75 p-5 dark:border-slate-700/70 dark:from-[#162138] dark:via-[#151B2C] dark:to-[#241B30]">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
          <Sparkles className="h-3.5 w-3.5 text-pink-500 dark:text-pink-300" />
          Simulasi Urutan Ritual
        </span>

        <div className="inline-flex rounded-xl bg-white/80 p-1 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={() => setMode('morning')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
              mode === 'morning'
                ? 'bg-gradient-to-r from-[#BAE6FD] to-[#FBCFE8] text-slate-900'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            <Sun className="h-3 w-3" />
            Pagi
          </button>
          <button
            type="button"
            onClick={() => setMode('night')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
              mode === 'night'
                ? 'bg-gradient-to-r from-[#BAE6FD] to-[#FBCFE8] text-slate-900'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            <Moon className="h-3 w-3" />
            Malam
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map((item, idx) => (
          <motion.div
            key={`${mode}-${item.step}`}
            initial={{ opacity: 0, y: 10 }}
            animate={
              reduced
                ? { opacity: 1, y: 0 }
                : { opacity: 1, y: [0, -4, 0] }
            }
            transition={{
              opacity: { duration: 0.25, delay: idx * 0.05 },
              y: { duration: 3.4, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.35 },
            }}
            className="flex flex-col items-center rounded-xl border border-sky-100/80 bg-white/85 p-3 text-center dark:border-slate-700/70 dark:bg-slate-900/70"
          >
            <div className="h-14 w-14 overflow-hidden rounded-xl">
              <ProductAnimatedIllustration
                category={item.cat}
                stockPercent={78 - idx * 10}
                compact
              />
            </div>
            <span className="mt-2 text-[10px] font-semibold tabular-nums text-sky-700 dark:text-sky-300">
              Langkah {item.step}
            </span>
            <span className="mt-0.5 line-clamp-2 text-[11px] font-medium text-slate-800 dark:text-slate-200">
              {item.name}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Camera,
  Edit3,
  ImagePlus,
  LineChart as LineChartIcon,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useData } from '../context/DataContext';
import { compressImageFile, formatIndonesianDate, getTodayKey } from '../lib/imageUtils';
import {
  CONDITION_LABELS,
  type ConditionLabel,
  type SkinProgressEntry,
} from '../types/skincare';

export function SkinProgressPage() {
  const {
    skinProgress,
    dataLoading,
    addSkinProgress,
    updateSkinProgress,
    deleteSkinProgress,
  } = useData();

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<SkinProgressEntry | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  const [dateKey, setDateKey] = useState(getTodayKey());
  const [skinScore, setSkinScore] = useState(8);
  const [hydrationScore, setHydrationScore] = useState(8);
  const [clarityScore, setClarityScore] = useState(8);
  const [conditionLabel, setConditionLabel] = useState<ConditionLabel>('Membaik');
  const [journalNotes, setJournalNotes] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<SkinProgressEntry | null>(null);
  const [deleting, setDeleting] = useState(false);

  const sortedChronological = useMemo(
    () => [...skinProgress].sort((a, b) => a.dateKey.localeCompare(b.dateKey)),
    [skinProgress],
  );

  const sortedNewestFirst = useMemo(
    () => [...sortedChronological].reverse(),
    [sortedChronological],
  );

  const openAddModal = () => {
    setEditingEntry(null);
    setDateKey(getTodayKey());
    setSkinScore(8);
    setHydrationScore(8);
    setClarityScore(8);
    setConditionLabel('Membaik');
    setJournalNotes('');
    setPhotoDataUrl('');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (entry: SkinProgressEntry) => {
    setEditingEntry(entry);
    setDateKey(entry.dateKey);
    setSkinScore(entry.skinScore);
    setHydrationScore(entry.hydrationScore);
    setClarityScore(entry.clarityScore);
    setConditionLabel(entry.conditionLabel);
    setJournalNotes(entry.journalNotes);
    setPhotoDataUrl(entry.photoDataUrl);
    setFormError('');
    setModalOpen(true);
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError('');
    try {
      const compressed = await compressImageFile(file);
      setPhotoDataUrl(compressed);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal memproses foto.');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!dateKey) {
      setFormError('Tanggal dokumentasi wajib dipilih.');
      return;
    }
    if (journalNotes.trim().length < 3) {
      setFormError('Tuliskan catatan kondisi kulit minimal 3 karakter.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        dateKey,
        skinScore,
        hydrationScore,
        clarityScore,
        conditionLabel,
        journalNotes: journalNotes.trim(),
        photoDataUrl,
      };
      if (editingEntry) {
        await updateSkinProgress(editingEntry.id, payload);
      } else {
        await addSkinProgress(payload);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menyimpan dokumentasi.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteSkinProgress(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  // Interactive SVG Chart Geometry
  const chartWidth = 720;
  const chartHeight = 220;
  const padX = 36;
  const padY = 24;
  const innerW = chartWidth - padX * 2;
  const innerH = chartHeight - padY * 2;

  const chartPoints = useMemo(() => {
    if (sortedChronological.length === 0) return [];
    return sortedChronological.map((entry, i) => {
      const x =
        sortedChronological.length === 1
          ? padX + innerW / 2
          : padX + (i / (sortedChronological.length - 1)) * innerW;
      const ySkin = padY + innerH - ((entry.skinScore - 1) / 9) * innerH;
      const yHyd = padY + innerH - ((entry.hydrationScore - 1) / 9) * innerH;
      const yClar = padY + innerH - ((entry.clarityScore - 1) / 9) * innerH;
      return { entry, x, ySkin, yHyd, yClar };
    });
  }, [sortedChronological, innerW, innerH]);

  const toPolyline = (coords: { x: number; y: number }[]) =>
    coords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  const activePoint =
    hoveredIdx !== null
      ? chartPoints[hoveredIdx] ?? null
      : chartPoints[chartPoints.length - 1] ?? null;

  return (
    <AppLayout
      title="Progres Kulit"
      subtitle="Dokumentasikan foto kondisi kulit, jurnal skincare, dan grafik perkembangan"
      action={
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#BAE6FD] to-[#FBCFE8] px-4 py-2 text-xs font-semibold text-slate-900 shadow-xs transition-transform hover:scale-[1.02] whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>Catat Progres</span>
        </button>
      }
    >
      {/* Trend Chart Card */}
      <section className="rounded-2xl border border-sky-100/90 bg-white/90 p-6 dark:border-slate-800 dark:bg-[#151B2C]/95">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Grafik Perkembangan Kondisi Kulit
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Skala 1–10 untuk Skor Kulit, Hidrasi, dan Kejernihan Kulit
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-sky-500" />
              Skor Kulit
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-pink-400" />
              Hidrasi
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-blue-300" />
              Kejernihan
            </span>
          </div>
        </div>

        {sortedChronological.length === 0 ? (
          <div className="py-12 text-center">
            <LineChartIcon className="mx-auto h-8 w-8 text-sky-500 dark:text-sky-300" />
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Grafik akan tampil otomatis setelah Anda menambahkan catatan progres kulit pertama.
            </p>
          </div>
        ) : (
          <div className="mt-5">
            {activePoint && (
              <div className="mb-3 flex flex-wrap items-center gap-3 text-xs tabular-nums text-slate-600 dark:text-slate-300">
                <span className="font-semibold text-slate-900 dark:text-white">
                  {formatIndonesianDate(activePoint.entry.dateKey)}
                </span>
                <span aria-hidden="true">·</span>
                <span>Kondisi: {activePoint.entry.conditionLabel}</span>
                <span aria-hidden="true">·</span>
                <span>Skor {activePoint.entry.skinScore}/10</span>
                <span aria-hidden="true">·</span>
                <span>Hidrasi {activePoint.entry.hydrationScore}/10</span>
                <span aria-hidden="true">·</span>
                <span>Kejernihan {activePoint.entry.clarityScore}/10</span>
              </div>
            )}

            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="h-56 w-full min-w-[480px]"
                role="img"
                aria-label="Grafik tren perkembangan kulit"
              >
                {[2, 4, 6, 8, 10].map((val) => {
                  const y = padY + innerH - ((val - 1) / 9) * innerH;
                  return (
                    <g key={val}>
                      <line
                        x1={padX}
                        y1={y}
                        x2={chartWidth - padX}
                        y2={y}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-800"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={10}
                        y={y + 4}
                        className="fill-slate-400 text-[10px] tabular-nums"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                {chartPoints.length > 1 && (
                  <>
                    <polyline
                      fill="none"
                      stroke="#F472B6"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={toPolyline(chartPoints.map((p) => ({ x: p.x, y: p.yHyd })))}
                    />
                    <polyline
                      fill="none"
                      stroke="#93C5FD"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={toPolyline(chartPoints.map((p) => ({ x: p.x, y: p.yClar })))}
                    />
                    <polyline
                      fill="none"
                      stroke="#0EA5E9"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={toPolyline(chartPoints.map((p) => ({ x: p.x, y: p.ySkin })))}
                    />
                  </>
                )}

                {chartPoints.map((pt, idx) => (
                  <g
                    key={pt.entry.id}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onClick={() => setHoveredIdx(idx)}
                  >
                    <circle cx={pt.x} cy={pt.yHyd} r="4" fill="#F472B6" />
                    <circle cx={pt.x} cy={pt.yClar} r="4" fill="#93C5FD" />
                    <circle
                      cx={pt.x}
                      cy={pt.ySkin}
                      r="5.5"
                      fill="#0EA5E9"
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <text
                      x={pt.x}
                      y={chartHeight - 4}
                      textAnchor="middle"
                      className="fill-slate-400 text-[10px] tabular-nums"
                    >
                      {pt.entry.dateKey.slice(5)}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>
        )}
      </section>

      {/* Journal Timeline */}
      <div className="mt-6">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Riwayat Jurnal & Foto Kulit
        </h2>

        {dataLoading ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-2xl border border-sky-100/70 bg-white/70 dark:border-slate-800 dark:bg-[#151B2C]/70"
              />
            ))}
          </div>
        ) : sortedNewestFirst.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-sky-200 bg-white/70 p-10 text-center dark:border-slate-700 dark:bg-[#151B2C]/70">
            <Camera className="mx-auto h-8 w-8 text-sky-500 dark:text-sky-300" />
            <p className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
              Belum ada dokumentasi perkembangan kulit
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Unggah foto kondisi kulit dan catat respons kulit Anda terhadap produk yang dipakai.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            {sortedNewestFirst.map((entry) => (
              <article
                key={entry.id}
                className="flex flex-col justify-between rounded-2xl border border-sky-100/90 bg-white/90 p-5 dark:border-slate-800 dark:bg-[#151B2C]/95"
              >
                <div className="flex gap-4">
                  {entry.photoDataUrl ? (
                    <button
                      type="button"
                      onClick={() => setPreviewPhoto(entry.photoDataUrl)}
                      className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-sky-100 dark:border-slate-700"
                    >
                      <img
                        src={entry.photoDataUrl}
                        alt={`Kondisi kulit ${entry.dateKey}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ) : (
                    <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-xl border border-sky-100/80 bg-gradient-to-br from-[#BAE6FD]/35 to-[#FBCFE8]/35 text-center dark:border-slate-700">
                      <span className="font-display text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                        {entry.skinScore}
                      </span>
                      <span className="text-[10px] text-slate-600 dark:text-slate-300">
                        Skor /10
                      </span>
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="tabular-nums font-medium text-slate-800 dark:text-slate-200">
                        {formatIndonesianDate(entry.dateKey)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-sky-700 dark:text-sky-300">
                        {entry.conditionLabel}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs tabular-nums text-slate-600 dark:text-slate-300">
                      Skor {entry.skinScore}/10 · Hidrasi {entry.hydrationScore}/10 · Kejernihan{' '}
                      {entry.clarityScore}/10
                    </p>

                    <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {entry.journalNotes}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => openEditModal(entry)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-sky-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(entry)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Progress Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 px-4 backdrop-blur-xs"
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-sky-100 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#151B2C]"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {editingEntry ? 'Edit Catatan Progres Kulit' : 'Catat Progres Kulit Baru'}
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-4">
                {formError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
                    {formError}
                  </div>
                )}

                {/* Photo Upload */}
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Foto Kondisi Kulit (Opsional)
                  </label>
                  <div className="mt-1.5 flex items-center gap-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-sky-100 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                      {photoDataUrl ? (
                        <img
                          src={photoDataUrl}
                          alt="Pratinjau foto kulit"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-400">
                          <ImagePlus className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="cursor-pointer rounded-xl border border-sky-200 bg-sky-50/60 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-100/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
                        <span>Unggah Foto</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => void handlePhotoUpload(e)}
                          className="hidden"
                        />
                      </label>
                      {photoDataUrl && (
                        <button
                          type="button"
                          onClick={() => setPhotoDataUrl('')}
                          className="text-xs text-rose-600 hover:underline dark:text-rose-400"
                        >
                          Hapus Foto
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Tanggal Dokumentasi
                    </label>
                    <input
                      type="date"
                      value={dateKey}
                      onChange={(e) => setDateKey(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 outline-none focus:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Status Kondisi Kulit
                    </label>
                    <select
                      value={conditionLabel}
                      onChange={(e) => setConditionLabel(e.target.value as ConditionLabel)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-sky-500"
                    >
                      {CONDITION_LABELS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Sliders */}
                <div className="space-y-3 rounded-xl border border-sky-100 bg-sky-50/40 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
                  <div>
                    <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                      <span>Skor Kulit Keseluruhan</span>
                      <span className="tabular-nums font-semibold">{skinScore}/10</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={skinScore}
                      onChange={(e) => setSkinScore(Number(e.target.value))}
                      className="mt-1 h-1.5 w-full accent-sky-500"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                      <span>Tingkat Hidrasi</span>
                      <span className="tabular-nums font-semibold">{hydrationScore}/10</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={hydrationScore}
                      onChange={(e) => setHydrationScore(Number(e.target.value))}
                      className="mt-1 h-1.5 w-full accent-pink-400"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                      <span>Kejernihan & Tekstur</span>
                      <span className="tabular-nums font-semibold">{clarityScore}/10</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={clarityScore}
                      onChange={(e) => setClarityScore(Number(e.target.value))}
                      className="mt-1 h-1.5 w-full accent-blue-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Jurnal Kondisi Kulit *
                  </label>
                  <textarea
                    rows={3}
                    maxLength={800}
                    required
                    value={journalNotes}
                    onChange={(e) => setJournalNotes(e.target.value)}
                    placeholder="Catat perubahan tekstur, kelembapan, jerawat, atau reaksi terhadap produk baru..."
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-sky-500"
                  />
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-gradient-to-r from-[#BAE6FD] to-[#FBCFE8] px-5 py-2 text-sm font-semibold text-slate-900"
                  >
                    {saving ? 'Menyimpan...' : 'Simpan Jurnal'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Photo Lightbox */}
      <AnimatePresence>
        {previewPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewPhoto(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          >
            <img
              src={previewPhoto}
              alt="Tampilan penuh kondisi kulit"
              referrerPolicy="no-referrer"
              className="max-h-[85vh] max-w-full rounded-2xl object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Catatan Progres?"
        description={`Jurnal kulit tanggal ${
          deleteTarget ? formatIndonesianDate(deleteTarget.dateKey) : ''
        } akan dihapus permanen.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </AppLayout>
  );
}

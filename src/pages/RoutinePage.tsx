import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Circle,
  Edit3,
  ListChecks,
  Moon,
  Plus,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  isCustomUploadedImage,
  ProductAnimatedIllustration,
} from '../components/SkincareMotionVisuals';
import { useData } from '../context/DataContext';
import { getTodayKey } from '../lib/imageUtils';
import type { ProductCategory, RoutinePeriod, RoutineStep } from '../types/skincare';

export function RoutinePage() {
  const {
    products,
    routines,
    routineLogs,
    dataLoading,
    addRoutineStep,
    updateRoutineStep,
    deleteRoutineStep,
    reorderRoutineSteps,
    toggleRoutineStepCompleted,
  } = useData();

  const [period, setPeriod] = useState<RoutinePeriod>('morning');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStep, setEditingStep] = useState<RoutineStep | null>(null);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<RoutineStep | null>(null);
  const [deleting, setDeleting] = useState(false);

  const todayKey = getTodayKey();

  const productById = useMemo(() => {
    const map = new Map<string, (typeof products)[number]>();
    products.forEach((p) => map.set(p.id, p));
    return map;
  }, [products]);

  const currentSteps = useMemo(
    () =>
      routines
        .filter((r) => r.period === period)
        .sort((a, b) => a.stepOrder - b.stepOrder),
    [routines, period],
  );

  const completedSet = useMemo(() => {
    const log = routineLogs.find((l) => l.dateKey === todayKey && l.period === period);
    return new Set(log?.completedStepIds ?? []);
  }, [routineLogs, todayKey, period]);

  const completedCount = currentSteps.filter((s) => completedSet.has(s.id)).length;
  const progressPct =
    currentSteps.length > 0 ? Math.round((completedCount / currentSteps.length) * 100) : 0;

  const openAddModal = () => {
    setEditingStep(null);
    setSelectedProductId(products[0]?.id ?? '');
    setNotes('');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (step: RoutineStep) => {
    setEditingStep(step);
    setSelectedProductId(step.productId);
    setNotes(step.notes);
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    const chosen = products.find((p) => p.id === selectedProductId);
    if (!chosen) {
      setFormError('Pilih produk skincare dari koleksi Anda terlebih dahulu.');
      return;
    }

    setSaving(true);
    try {
      if (editingStep) {
        await updateRoutineStep(editingStep.id, {
          period,
          stepOrder: editingStep.stepOrder,
          productId: chosen.id,
          productName: chosen.name,
          productCategory: chosen.category,
          notes,
        });
      } else {
        await addRoutineStep({
          period,
          stepOrder: currentSteps.length + 1,
          productId: chosen.id,
          productName: chosen.name,
          productCategory: chosen.category,
          notes,
        });
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menyimpan langkah rutinitas.');
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= currentSteps.length) return;
    const ids = currentSteps.map((s) => s.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(targetIdx, 0, moved);
    await reorderRoutineSteps(period, ids);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteRoutineStep(deleteTarget.id);
      const remaining = currentSteps.filter((s) => s.id !== deleteTarget.id).map((s) => s.id);
      if (remaining.length > 0) {
        await reorderRoutineSteps(period, remaining);
      }
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppLayout
      title="Rutinitas Saya"
      subtitle="Atur urutan pemakaian produk pagi & malam serta simpan checklist harian Anda"
      action={
        <button
          type="button"
          onClick={openAddModal}
          disabled={products.length === 0}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#BAE6FD] to-[#FBCFE8] px-4 py-2 text-xs font-semibold text-slate-900 shadow-xs transition-transform hover:scale-[1.02] disabled:opacity-50 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Langkah</span>
        </button>
      }
    >
      {/* Period Switch & Progress Summary */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-sky-100/90 bg-white/85 p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#151B2C]/90">
        <div className="inline-flex rounded-xl bg-sky-50/80 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setPeriod('morning')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              period === 'morning'
                ? 'bg-gradient-to-r from-[#BAE6FD]/80 to-[#FBCFE8]/70 text-slate-900 shadow-xs dark:from-[#BAE6FD]/25 dark:to-[#FBCFE8]/25 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            <Sun className="h-3.5 w-3.5 text-sky-600 dark:text-sky-300" />
            <span>Rutinitas Pagi</span>
          </button>
          <button
            type="button"
            onClick={() => setPeriod('night')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              period === 'night'
                ? 'bg-gradient-to-r from-[#BAE6FD]/80 to-[#FBCFE8]/70 text-slate-900 shadow-xs dark:from-[#BAE6FD]/25 dark:to-[#FBCFE8]/25 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            <Moon className="h-3.5 w-3.5 text-pink-500 dark:text-pink-300" />
            <span>Rutinitas Malam</span>
          </button>
        </div>

        <div className="min-w-[220px]">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
            <span>Progres Hari Ini</span>
            <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
              {completedCount}/{currentSteps.length} ({progressPct}%)
            </span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#7DD3FC] to-[#F9A8D4] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {products.length === 0 && !dataLoading && (
        <div className="mt-6 rounded-2xl border border-pink-200/80 bg-pink-50/70 p-5 text-sm text-slate-800 dark:border-pink-900/50 dark:bg-pink-950/30 dark:text-pink-100">
          Anda belum memiliki produk skincare di koleksi.{' '}
          <Link to="/products" className="font-semibold text-sky-700 underline dark:text-sky-300">
            Tambahkan produk terlebih dahulu
          </Link>{' '}
          agar dapat menyusun langkah rutinitas.
        </div>
      )}

      {/* Steps List */}
      {dataLoading ? (
        <div className="mt-6 space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-2xl border border-sky-100/70 bg-white/70 dark:border-slate-800 dark:bg-[#151B2C]/70"
            />
          ))}
        </div>
      ) : currentSteps.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-sky-200 bg-white/70 p-10 text-center dark:border-slate-700 dark:bg-[#151B2C]/70">
          <ListChecks className="mx-auto h-8 w-8 text-sky-500 dark:text-sky-300" />
          <h2 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
            Belum ada langkah di {period === 'morning' ? 'Rutinitas Pagi' : 'Rutinitas Malam'}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Tambahkan produk dari koleksi Anda dan atur urutan pemakaian dari langkah ke-1.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {currentSteps.map((step, index) => {
            const done = completedSet.has(step.id);
            const matchedProduct = productById.get(step.productId);
            const hasCustomPhoto = isCustomUploadedImage(matchedProduct?.imageDataUrl);

            return (
              <motion.div
                key={step.id}
                layout
                className="flex flex-col justify-between gap-4 rounded-2xl border border-sky-100/90 bg-white/90 p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#151B2C]/95"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => void toggleRoutineStepCompleted(period, step.id)}
                    aria-label={`Tandai langkah ${step.productName} selesai`}
                    className="shrink-0"
                  >
                    {done ? (
                      <CheckCircle2 className="h-5 w-5 text-sky-500 dark:text-sky-300" />
                    ) : (
                      <Circle className="h-5 w-5 text-slate-300 hover:text-pink-400 dark:text-slate-600" />
                    )}
                  </button>

                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-sky-100 dark:border-slate-700">
                    {hasCustomPhoto && matchedProduct ? (
                      <img
                        src={matchedProduct.imageDataUrl}
                        alt={step.productName}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ProductAnimatedIllustration
                        category={
                          (matchedProduct?.category || step.productCategory || 'Serum') as ProductCategory
                        }
                        stockPercent={matchedProduct?.stockPercent ?? 70}
                        accentHex={matchedProduct?.accentHex}
                        compact
                      />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold tabular-nums text-sky-700 dark:text-sky-300">
                        Langkah {index + 1}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{step.productCategory}</span>
                    </div>
                    <h3
                      className={`mt-0.5 font-display text-base font-bold ${
                        done
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {step.productName}
                    </h3>
                    {step.notes && (
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {step.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-end gap-1.5">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => void handleMove(index, -1)}
                    aria-label="Naikkan urutan"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-sky-50 disabled:opacity-35 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === currentSteps.length - 1}
                    onClick={() => void handleMove(index, 1)}
                    aria-label="Turunkan urutan"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-sky-50 disabled:opacity-35 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(step)}
                    aria-label="Edit langkah"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-sky-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(step)}
                    aria-label="Hapus langkah"
                    className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Step Modal */}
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
              className="w-full max-w-md rounded-2xl border border-sky-100 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#151B2C]"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {editingStep
                    ? 'Edit Langkah Rutinitas'
                    : `Tambah ke ${period === 'morning' ? 'Rutinitas Pagi' : 'Rutinitas Malam'}`}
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

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Pilih Produk dari Koleksi
                  </label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-sky-500"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.brand} · {p.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Catatan Pemakaian
                  </label>
                  <textarea
                    rows={3}
                    maxLength={400}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: Gunakan 2–3 tetes pada wajah lembap, tunggu 1 menit sebelum moisturizer."
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-sky-500"
                  />
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-gradient-to-r from-[#BAE6FD] to-[#FBCFE8] px-5 py-2 text-sm font-semibold text-slate-900"
                  >
                    {saving ? 'Menyimpan...' : 'Simpan Langkah'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Langkah Rutinitas?"
        description={`"${deleteTarget?.productName ?? ''}" akan dihapus dari urutan ${
          period === 'morning' ? 'Rutinitas Pagi' : 'Rutinitas Malam'
        }.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </AppLayout>
  );
}

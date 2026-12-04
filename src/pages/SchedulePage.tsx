import { useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Edit3,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useData } from '../context/DataContext';
import { formatIndonesianDate, getTodayKey } from '../lib/imageUtils';
import {
  REPEAT_RULES,
  SCHEDULE_TYPES,
  type RepeatRule,
  type ScheduleItem,
  type ScheduleType,
} from '../types/skincare';

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function toDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function SchedulePage() {
  const {
    products,
    schedules,
    addSchedule,
    updateSchedule,
    toggleScheduleCompleted,
    deleteSchedule,
  } = useData();

  const todayKey = getTodayKey();
  const initialDate = new Date();
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [activeTab, setActiveTab] = useState<'selected' | 'upcoming' | 'history'>('selected');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ScheduleItem | null>(null);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<ScheduleType>('exfoliation');
  const [dateKey, setDateKey] = useState(todayKey);
  const [time, setTime] = useState('20:30');
  const [productId, setProductId] = useState('');
  const [repeatRule, setRepeatRule] = useState<RepeatRule>('2x Seminggu');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ScheduleItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const monthLabel = new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(viewYear, viewMonth, 1));

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startWeekday = (firstDay.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [viewYear, viewMonth]);

  const schedulesByDate = useMemo(() => {
    const map = new Map<string, ScheduleItem[]>();
    schedules.forEach((s) => {
      const list = map.get(s.dateKey) || [];
      list.push(s);
      map.set(s.dateKey, list);
    });
    return map;
  }, [schedules]);

  const displayedSchedules = useMemo(() => {
    if (activeTab === 'selected') {
      return schedules.filter((s) => s.dateKey === selectedDate);
    }
    if (activeTab === 'upcoming') {
      return schedules.filter((s) => !s.completed && s.dateKey >= todayKey);
    }
    return schedules.filter((s) => s.completed || s.dateKey < todayKey).reverse();
  }, [schedules, activeTab, selectedDate, todayKey]);

  const openCreateModal = (presetType: ScheduleType = 'exfoliation') => {
    const presetLabels: Record<ScheduleType, string> = {
      morning: 'Rutinitas Pagi',
      night: 'Rutinitas Malam',
      exfoliation: 'Jadwal Eksfoliasi Kulit',
      mask: 'Masker Wajah Mingguan',
      product: 'Pemakaian Produk Khusus',
    };
    setEditingItem(null);
    setType(presetType);
    setTitle(presetLabels[presetType]);
    setDateKey(selectedDate);
    setTime(presetType === 'morning' ? '07:00' : '20:30');
    setProductId('');
    setRepeatRule(
      presetType === 'exfoliation'
        ? '2x Seminggu'
        : presetType === 'mask'
          ? 'Mingguan'
          : 'Harian',
    );
    setNotes('');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (item: ScheduleItem) => {
    setEditingItem(item);
    setTitle(item.title);
    setType(item.type);
    setDateKey(item.dateKey);
    setTime(item.time);
    setProductId(item.productId);
    setRepeatRule(item.repeatRule);
    setNotes(item.notes);
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (title.trim().length < 2) {
      setFormError('Judul jadwal minimal 2 karakter.');
      return;
    }
    if (!dateKey || !time) {
      setFormError('Tanggal dan waktu wajib diisi.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        type,
        dateKey,
        time,
        productId,
        repeatRule,
        completed: editingItem ? editingItem.completed : false,
        notes,
      };
      if (editingItem) {
        await updateSchedule(editingItem.id, payload);
      } else {
        await addSchedule(payload);
      }
      setSelectedDate(dateKey);
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menyimpan jadwal.');
    } finally {
      setSaving(false);
    }
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteSchedule(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const typeLabelMap: Record<ScheduleType, string> = {
    morning: 'Rutinitas Pagi',
    night: 'Rutinitas Malam',
    exfoliation: 'Eksfoliasi',
    mask: 'Masker',
    product: 'Produk Khusus',
  };

  return (
    <AppLayout
      title="Jadwal & Pengingat"
      subtitle="Atur kalender bulanan, pengingat eksfoliasi, masker, dan rutinitas harian"
      action={
        <button
          type="button"
          onClick={() => openCreateModal('exfoliation')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#BAE6FD] to-[#FBCFE8] px-4 py-2 text-xs font-semibold text-slate-900 shadow-xs transition-transform hover:scale-[1.02] whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Jadwal</span>
        </button>
      }
    >
      {/* Quick Reminder Preset Buttons */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-medium text-slate-500 dark:text-slate-400">
          Buat Cepat:
        </span>
        {SCHEDULE_TYPES.map((st) => (
          <button
            key={st.value}
            type="button"
            onClick={() => openCreateModal(st.value)}
            className="rounded-xl border border-sky-100/90 bg-white/85 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-sky-300 hover:text-sky-800 dark:border-slate-700 dark:bg-[#151B2C]/90 dark:text-slate-200 dark:hover:border-sky-600"
          >
            + {st.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Monthly Calendar */}
        <section className="rounded-2xl border border-sky-100/90 bg-white/90 p-5 lg:col-span-5 dark:border-slate-800 dark:bg-[#151B2C]/95">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold capitalize text-slate-900 dark:text-white">
              {monthLabel}
            </h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Bulan sebelumnya"
                className="rounded-lg p-1.5 text-slate-600 hover:bg-sky-50 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Bulan berikutnya"
                className="rounded-lg p-1.5 text-slate-600 hover:bg-sky-50 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-1">
                {day}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1">
            {calendarCells.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} className="h-10" />;
              const cellKey = toDateKey(viewYear, viewMonth, day);
              const items = schedulesByDate.get(cellKey) || [];
              const isSelected = selectedDate === cellKey;
              const isToday = todayKey === cellKey;

              return (
                <button
                  key={cellKey}
                  type="button"
                  onClick={() => {
                    setSelectedDate(cellKey);
                    setActiveTab('selected');
                  }}
                  className={`relative flex h-10 flex-col items-center justify-center rounded-xl text-xs font-medium tabular-nums transition-colors ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#BAE6FD] to-[#FBCFE8] font-semibold text-slate-900'
                      : isToday
                        ? 'border border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-700 dark:bg-sky-950/50 dark:text-sky-200'
                        : 'text-slate-700 hover:bg-sky-50/70 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>{day}</span>
                  {items.length > 0 && (
                    <span
                      className={`mt-0.5 text-[9px] leading-none ${
                        isSelected
                          ? 'text-slate-700'
                          : 'text-pink-600 dark:text-pink-300'
                      }`}
                    >
                      {items.length}x
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Schedule List & History */}
        <section className="rounded-2xl border border-sky-100/90 bg-white/90 p-5 lg:col-span-7 dark:border-slate-800 dark:bg-[#151B2C]/95">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="inline-flex rounded-xl bg-sky-50/80 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setActiveTab('selected')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === 'selected'
                    ? 'bg-gradient-to-r from-[#BAE6FD]/80 to-[#FBCFE8]/70 text-slate-900 shadow-xs dark:from-[#BAE6FD]/25 dark:to-[#FBCFE8]/25 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Tanggal Dipilih
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('upcoming')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === 'upcoming'
                    ? 'bg-gradient-to-r from-[#BAE6FD]/80 to-[#FBCFE8]/70 text-slate-900 shadow-xs dark:from-[#BAE6FD]/25 dark:to-[#FBCFE8]/25 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Mendatang
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === 'history'
                    ? 'bg-gradient-to-r from-[#BAE6FD]/80 to-[#FBCFE8]/70 text-slate-900 shadow-xs dark:from-[#BAE6FD]/25 dark:to-[#FBCFE8]/25 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Riwayat
              </button>
            </div>

            {activeTab === 'selected' && (
              <span className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
                {formatIndonesianDate(selectedDate)}
              </span>
            )}
          </div>

          {displayedSchedules.length === 0 ? (
            <div className="py-12 text-center">
              <CalendarDays className="mx-auto h-8 w-8 text-sky-500 dark:text-sky-300" />
              <p className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-white">
                {activeTab === 'selected'
                  ? `Belum ada jadwal pada ${formatIndonesianDate(selectedDate)}`
                  : activeTab === 'upcoming'
                    ? 'Belum ada pengingat mendatang'
                    : 'Belum ada riwayat jadwal selesai'}
              </p>
              <button
                type="button"
                onClick={() => openCreateModal('exfoliation')}
                className="mt-3 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-300"
              >
                + Tambah Jadwal Sekarang
              </button>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {displayedSchedules.map((item) => {
                const linkedProduct = products.find((p) => p.id === item.productId);
                return (
                  <li
                    key={item.id}
                    className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <button
                        type="button"
                        onClick={() => void toggleScheduleCompleted(item.id, !item.completed)}
                        aria-label={`Tandai ${item.title} selesai`}
                        className="mt-0.5 shrink-0"
                      >
                        {item.completed ? (
                          <CheckCircle2 className="h-5 w-5 text-sky-500 dark:text-sky-300" />
                        ) : (
                          <Circle className="h-5 w-5 text-slate-300 hover:text-pink-400 dark:text-slate-600" />
                        )}
                      </button>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <Bell className="h-3 w-3 text-pink-500 dark:text-pink-300" />
                          <span>{typeLabelMap[item.type]}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {formatIndonesianDate(item.dateKey)} · {item.time}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.repeatRule}</span>
                        </div>
                        <p
                          className={`mt-1 font-display text-sm font-bold ${
                            item.completed
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {item.title}
                        </p>
                        {(linkedProduct || item.notes) && (
                          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                            {linkedProduct ? `Produk: ${linkedProduct.name}` : ''}
                            {linkedProduct && item.notes ? ' · ' : ''}
                            {item.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        aria-label="Edit jadwal"
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-sky-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        aria-label="Hapus jadwal"
                        className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Add / Edit Schedule Modal */}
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
                  {editingItem ? 'Edit Jadwal & Pengingat' : 'Tambah Jadwal Baru'}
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
                    Judul Pengingat *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-sky-500"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Jenis Pengingat
                    </label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as ScheduleType)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-sky-500"
                    >
                      {SCHEDULE_TYPES.map((st) => (
                        <option key={st.value} value={st.value}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Pengulangan
                    </label>
                    <select
                      value={repeatRule}
                      onChange={(e) => setRepeatRule(e.target.value as RepeatRule)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-sky-500"
                    >
                      {REPEAT_RULES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Tanggal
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
                      Waktu
                    </label>
                    <input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 outline-none focus:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-sky-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Produk Terkait (Opsional)
                  </label>
                  <select
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-sky-500"
                  >
                    <option value="">Tidak memilih produk spesifik</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.brand})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Catatan
                  </label>
                  <textarea
                    rows={2}
                    maxLength={400}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Instruksi singkat untuk jadwal ini..."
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
                    {saving ? 'Menyimpan...' : 'Simpan Jadwal'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Jadwal?"
        description={`Jadwal "${deleteTarget?.title ?? ''}" akan dihapus dari kalender Anda.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </AppLayout>
  );
}

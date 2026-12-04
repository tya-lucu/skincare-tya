import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Package,
  Plus,
  Search,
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
import {
  addDaysToKey,
  compressImageFile,
  daysUntilDate,
  formatIndonesianDate,
  getProductHealthStatus,
  getTodayKey,
} from '../lib/imageUtils';
import {
  ANIMATED_STYLE_OPTIONS,
  getDefaultProductAppearance,
  PRODUCT_CATEGORIES,
  PRODUCT_SKIN_TYPES,
  type ProductCategory,
  type ProductSkinType,
  type SkincareProduct,
} from '../types/skincare';

interface ProductFormState {
  name: string;
  brand: string;
  category: ProductCategory;
  skinType: ProductSkinType;
  purchaseDate: string;
  expiryDate: string;
  stockPercent: number;
  notes: string;
  imageDataUrl: string;
  accentHex: string;
}

function getEmptyForm(): ProductFormState {
  const defaultCategory: ProductCategory = 'Serum';
  const appearance = getDefaultProductAppearance(defaultCategory);
  return {
    name: '',
    brand: '',
    category: defaultCategory,
    skinType: 'Semua Jenis Kulit',
    purchaseDate: getTodayKey(),
    expiryDate: addDaysToKey(new Date(), 365),
    stockPercent: 100,
    notes: '',
    imageDataUrl: '',
    accentHex: appearance.accentHex,
  };
}

export function ProductsPage() {
  const { products, dataLoading, addProduct, updateProduct, deleteProduct } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'Semua' | ProductCategory>('Semua');
  const [statusFilter, setStatusFilter] = useState<
    'Semua' | 'Aktif' | 'Hampir Habis' | 'Kedaluwarsa'
  >('Semua');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<SkincareProduct | null>(null);
  const [form, setForm] = useState<ProductFormState>(getEmptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<SkincareProduct | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'Semua' && p.category !== categoryFilter) return false;
      const daysLeft = daysUntilDate(p.expiryDate);
      if (statusFilter === 'Hampir Habis' && p.stockPercent > 25) return false;
      if (statusFilter === 'Kedaluwarsa' && daysLeft > 30) return false;
      if (statusFilter === 'Aktif' && (p.stockPercent <= 25 || daysLeft <= 30)) return false;

      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.notes.toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, categoryFilter, statusFilter]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm(getEmptyForm());
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (product: SkincareProduct) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      brand: product.brand,
      category: product.category,
      skinType: product.skinType,
      purchaseDate: product.purchaseDate,
      expiryDate: product.expiryDate,
      stockPercent: product.stockPercent,
      notes: product.notes,
      imageDataUrl: isCustomUploadedImage(product.imageDataUrl) ? product.imageDataUrl : '',
      accentHex: product.accentHex || getDefaultProductAppearance(product.category).accentHex,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError('');
    try {
      const compressed = await compressImageFile(file);
      setForm((prev) => ({ ...prev, imageDataUrl: compressed }));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal memproses gambar.');
    }
  };

  const handleCategoryChange = (nextCategory: ProductCategory) => {
    const appearance = getDefaultProductAppearance(nextCategory);
    setForm((p) => ({
      ...p,
      category: nextCategory,
      accentHex: appearance.accentHex,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (form.name.trim().length < 2) {
      setFormError('Nama produk minimal 2 karakter.');
      return;
    }
    if (form.brand.trim().length < 1) {
      setFormError('Merek / brand produk wajib diisi.');
      return;
    }
    if (!form.purchaseDate || !form.expiryDate) {
      setFormError('Tanggal pembelian dan tanggal kedaluwarsa wajib diisi.');
      return;
    }
    if (form.expiryDate < form.purchaseDate) {
      setFormError('Tanggal kedaluwarsa tidak boleh lebih awal dari tanggal pembelian.');
      return;
    }

    const appearance = getDefaultProductAppearance(form.category);
    const payload = {
      name: form.name,
      brand: form.brand,
      category: form.category,
      skinType: form.skinType,
      purchaseDate: form.purchaseDate,
      expiryDate: form.expiryDate,
      stockPercent: form.stockPercent,
      notes: form.notes,
      imageDataUrl: isCustomUploadedImage(form.imageDataUrl) ? form.imageDataUrl : '',
      bottleShape: appearance.bottleShape,
      accentHex: form.accentHex || appearance.accentHex,
    };

    setSaving(true);
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, payload);
      } else {
        await addProduct(payload);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menyimpan produk.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProduct(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppLayout
      title="Produk Saya"
      subtitle={`Kelola koleksi produk skincare, ilustrasi animasi stok, dan kedaluwarsa (${products.length} produk)`}
      action={
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#BAE6FD] to-[#FBCFE8] px-4 py-2 text-xs font-semibold text-slate-900 shadow-xs transition-transform hover:scale-[1.02] whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Produk</span>
        </button>
      }
    >
      {/* Search & Filter Toolbar */}
      <div className="rounded-2xl border border-sky-100/90 bg-white/85 p-4 dark:border-slate-800 dark:bg-[#151B2C]/90">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama produk, merek, atau catatan..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-sky-300 dark:border-slate-700 dark:bg-slate-900/70 dark:text-white dark:focus:border-sky-500"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            {(['Semua', 'Aktif', 'Hampir Habis', 'Kedaluwarsa'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  statusFilter === status
                    ? 'bg-gradient-to-r from-[#BAE6FD] to-[#FBCFE8] font-semibold text-slate-900'
                    : 'bg-sky-50/70 text-slate-600 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto border-t border-slate-100 pt-3 dark:border-slate-800">
          {(['Semua', ...PRODUCT_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                categoryFilter === cat
                  ? 'bg-sky-100 text-sky-900 dark:bg-sky-900/50 dark:text-sky-100'
                  : 'text-slate-600 hover:bg-sky-50/70 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product List */}
      {dataLoading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-2xl border border-sky-100/70 bg-white/70 dark:border-slate-800 dark:bg-[#151B2C]/70"
            />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-sky-200 bg-white/70 p-10 text-center dark:border-slate-700 dark:bg-[#151B2C]/70">
          <Package className="mx-auto h-8 w-8 text-sky-500 dark:text-sky-300" />
          <h2 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
            {products.length === 0
              ? 'Belum ada produk skincare tersimpan'
              : 'Tidak ada produk yang cocok dengan filter'}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {products.length === 0
              ? 'Klik tombol "Tambah Produk" di atas untuk mencatat produk skincare pertama Anda.'
              : 'Coba ubah kata kunci pencarian atau pilih kategori lain.'}
          </p>
        </div>
      ) : (
        <motion.div
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.04 } },
          }}
          className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredProducts.map((product) => {
            const status = getProductHealthStatus(product.stockPercent, product.expiryDate);
            const hasCustomPhoto = isCustomUploadedImage(product.imageDataUrl);

            return (
              <motion.article
                key={product.id}
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  show: { opacity: 1, y: 0 },
                }}
                className="flex flex-col justify-between rounded-2xl border border-sky-100/90 bg-white/90 p-5 transition-transform duration-150 hover:-translate-y-0.5 dark:border-slate-800 dark:bg-[#151B2C]/95"
              >
                <div>
                  {/* Animated Bottle Illustration or User-Uploaded Photo */}
                  <div className="relative h-44 w-full overflow-hidden rounded-xl border border-sky-100/80 dark:border-slate-800">
                    {hasCustomPhoto ? (
                      <img
                        src={product.imageDataUrl}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ProductAnimatedIllustration
                        category={product.category}
                        stockPercent={product.stockPercent}
                        accentHex={product.accentHex}
                      />
                    )}
                  </div>

                  {/* Clean Unboxed Metadata */}
                  <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                      {product.brand}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{product.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{product.skinType}</span>
                  </div>

                  <h3 className="mt-1.5 font-display text-base font-bold text-slate-900 dark:text-white">
                    {product.name}
                  </h3>

                  {product.notes && (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {product.notes}
                    </p>
                  )}

                  {/* Stock & Expiry Progress */}
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="text-slate-500 dark:text-slate-400">Sisa Stok</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {product.stockPercent}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#7DD3FC] to-[#F9A8D4] transition-all"
                        style={{ width: `${product.stockPercent}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between pt-1 text-xs tabular-nums">
                      <span className="text-slate-500 dark:text-slate-400">
                        Exp {formatIndonesianDate(product.expiryDate)}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          status.tone === 'danger'
                            ? 'text-rose-600 dark:text-rose-400'
                            : status.tone === 'warn'
                              ? 'text-pink-600 dark:text-pink-300'
                              : 'text-sky-700 dark:text-sky-300'
                        }`}
                      >
                        {status.tone === 'ok' ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <AlertCircle className="h-3.5 w-3.5" />
                        )}
                        <span>{status.label}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <span className="text-xs tabular-nums text-slate-400 dark:text-slate-500">
                    Beli {formatIndonesianDate(product.purchaseDate)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-sky-50/70 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(product)}
                      aria-label={`Hapus ${product.name}`}
                      className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-rose-600 transition-colors hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      )}

      {/* Add / Edit Product Modal Drawer */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs"
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl dark:bg-[#151B2C]"
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {editingProduct ? 'Edit Produk Skincare' : 'Tambah Produk Baru'}
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Tutup form"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form
                onSubmit={(e) => void handleSubmit(e)}
                className="flex-1 space-y-4 overflow-y-auto px-6 py-5"
              >
                {formError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
                    {formError}
                  </div>
                )}

                {/* Animated Visual Preview + Optional Custom Upload */}
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Tampilan Visual Produk
                  </label>
                  <div className="mt-1.5 flex items-center gap-4">
                    <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-sky-100 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                      {isCustomUploadedImage(form.imageDataUrl) ? (
                        <img
                          src={form.imageDataUrl}
                          alt="Pratinjau produk"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <ProductAnimatedIllustration
                          category={form.category}
                          stockPercent={form.stockPercent}
                          accentHex={form.accentHex}
                          compact
                        />
                      )}
                    </div>
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="cursor-pointer rounded-xl border border-sky-200 bg-sky-50/60 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
                          <span>Unggah Foto (Opsional)</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => void handleImageUpload(e)}
                            className="hidden"
                          />
                        </label>
                        {isCustomUploadedImage(form.imageDataUrl) && (
                          <button
                            type="button"
                            onClick={() => setForm((p) => ({ ...p, imageDataUrl: '' }))}
                            className="text-xs text-sky-700 hover:underline dark:text-sky-300"
                          >
                            Pakai Ilustrasi Animasi
                          </button>
                        )}
                      </div>

                      {!isCustomUploadedImage(form.imageDataUrl) && (
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            Nuansa animasi:
                          </span>
                          {ANIMATED_STYLE_OPTIONS.map((sw) => (
                            <button
                              key={sw.hex}
                              type="button"
                              title={sw.label}
                              onClick={() => setForm((p) => ({ ...p, accentHex: sw.hex }))}
                              className={`h-5 w-5 rounded-full border-2 transition-transform ${
                                form.accentHex === sw.hex
                                  ? 'scale-110 border-slate-900 dark:border-white'
                                  : 'border-transparent'
                              }`}
                              style={{ backgroundColor: sw.hex }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Nama Produk *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Contoh: Niacinamide Serum"
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-sky-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Brand / Merek *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={form.brand}
                      onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
                      placeholder="Contoh: Somethinc"
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-sky-500"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Kategori Produk
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) => handleCategoryChange(e.target.value as ProductCategory)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-sky-500"
                    >
                      {PRODUCT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Cocok Untuk Jenis Kulit
                    </label>
                    <select
                      value={form.skinType}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, skinType: e.target.value as ProductSkinType }))
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-sky-500"
                    >
                      {PRODUCT_SKIN_TYPES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Tanggal Pembelian
                    </label>
                    <input
                      type="date"
                      value={form.purchaseDate}
                      onChange={(e) => setForm((p) => ({ ...p, purchaseDate: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 outline-none focus:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Tanggal Kedaluwarsa
                    </label>
                    <input
                      type="date"
                      value={form.expiryDate}
                      onChange={(e) => setForm((p) => ({ ...p, expiryDate: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 outline-none focus:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-sky-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                    <span>Sisa Stok Produk</span>
                    <span className="tabular-nums font-semibold">{form.stockPercent}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={form.stockPercent}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, stockPercent: Number(e.target.value) }))
                    }
                    className="mt-2 h-1.5 w-full cursor-pointer accent-sky-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Catatan Produk
                  </label>
                  <textarea
                    rows={3}
                    maxLength={600}
                    value={form.notes}
                    onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                    placeholder="Reaksi di kulit, waktu pemakaian terbaik, atau catatan kandungan aktif..."
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-sky-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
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
                    className="rounded-xl bg-gradient-to-r from-[#BAE6FD] to-[#FBCFE8] px-5 py-2 text-sm font-semibold text-slate-900 shadow-xs transition-transform hover:scale-[1.01] disabled:opacity-60"
                  >
                    {saving
                      ? 'Menyimpan...'
                      : editingProduct
                        ? 'Simpan Perubahan'
                        : 'Simpan Produk'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Produk?"
        description={`Produk "${deleteTarget?.name ?? ''}" akan dihapus permanen dari koleksi Anda.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </AppLayout>
  );
}

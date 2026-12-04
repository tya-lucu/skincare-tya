export async function compressImageFile(
  file: File,
  maxDimension = 560,
  quality = 0.72,
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('File yang dipilih harus berupa gambar (JPG, PNG, atau WebP).');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Gambar tidak dapat diproses.'));
    image.src = dataUrl;
  });

  const ratio = Math.min(1, maxDimension / Math.max(img.width, img.height));
  const targetWidth = Math.max(1, Math.round(img.width * ratio));
  const targetHeight = Math.max(1, Math.round(img.height * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Kanvas browser tidak tersedia.');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  let compressed = canvas.toDataURL('image/jpeg', quality);
  if (compressed.length > 220000) {
    compressed = canvas.toDataURL('image/jpeg', 0.55);
  }
  if (compressed.length > 240000) {
    throw new Error('Ukuran gambar terlalu besar setelah kompresi. Pilih gambar yang lebih kecil.');
  }

  return compressed;
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysToKey(baseDate: Date, deltaDays: number): string {
  const copy = new Date(baseDate.getTime());
  copy.setDate(copy.getDate() + deltaDays);
  const y = copy.getFullYear();
  const m = String(copy.getMonth() + 1).padStart(2, '0');
  const d = String(copy.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatIndonesianDate(dateKey: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return dateKey;
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function daysUntilDate(dateKey: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return 999;
  const [y, m, d] = dateKey.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function getProductHealthStatus(
  stockPercent: number,
  expiryDate: string,
): { label: string; tone: 'ok' | 'warn' | 'danger' } {
  const daysLeft = daysUntilDate(expiryDate);
  if (daysLeft < 0) {
    return { label: 'Kedaluwarsa', tone: 'danger' };
  }
  if (daysLeft <= 30) {
    return { label: `Kedaluwarsa ${daysLeft} hr lagi`, tone: 'warn' };
  }
  if (stockPercent <= 25) {
    return { label: 'Hampir Habis', tone: 'warn' };
  }
  return { label: 'Aktif & Aman', tone: 'ok' };
}

export function getTimeBasedGreeting(name: string): string {
  const hour = new Date().getHours();
  const cleanName = name.trim() || 'Sahabat Kulit';
  if (hour < 11) return `Selamat pagi, ${cleanName}`;
  if (hour < 15) return `Selamat siang, ${cleanName}`;
  if (hour < 19) return `Selamat sore, ${cleanName}`;
  return `Selamat malam, ${cleanName}`;
}

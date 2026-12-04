import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { addDaysToKey, getTodayKey } from './imageUtils';

export async function seedInitialSkincareData(userId: string): Promise<void> {
  const batch = writeBatch(db);
  const now = new Date();
  const today = getTodayKey();

  const productDefs = [
    {
      id: `prod_${userId.slice(0, 8)}_cleanser`,
      name: 'Gentle Amino Cloud Cleanser',
      brand: 'Aurelia Lab',
      category: 'Pembersih',
      skinType: 'Semua Jenis Kulit',
      purchaseDate: addDaysToKey(now, -45),
      expiryDate: addDaysToKey(now, 320),
      stockPercent: 72,
      notes: 'Pembersih ber-pH seimbang 5.5, lembut tanpa rasa ketarik.',
      imageDataUrl: '',
      bottleShape: 'pump',
      accentHex: '#FBCFE8',
    },
    {
      id: `prod_${userId.slice(0, 8)}_toner`,
      name: 'Aqua Calm Hydrating Toner',
      brand: 'Nusa Botanica',
      category: 'Toner',
      skinType: 'Sensitif',
      purchaseDate: addDaysToKey(now, -60),
      expiryDate: addDaysToKey(now, 240),
      stockPercent: 58,
      notes: 'Menenangkan kemerahan dan mengembalikan hidrasi setelah cuci muka.',
      imageDataUrl: '',
      bottleShape: 'pump',
      accentHex: '#BAE6FD',
    },
    {
      id: `prod_${userId.slice(0, 8)}_serum`,
      name: 'Niacinamide 5% + Peptide Glow Serum',
      brand: 'Serein Skin',
      category: 'Serum',
      skinType: 'Kombinasi',
      purchaseDate: addDaysToKey(now, -70),
      expiryDate: addDaysToKey(now, 180),
      stockPercent: 22,
      notes: 'Stok tinggal seperempat botol, membantu meratakan warna kulit.',
      imageDataUrl: '',
      bottleShape: 'dropper',
      accentHex: '#93C5FD',
    },
    {
      id: `prod_${userId.slice(0, 8)}_moisturizer`,
      name: 'Ceramide Barrier Velvet Cream',
      brand: 'Velvet Dew',
      category: 'Pelembap',
      skinType: 'Kering',
      purchaseDate: addDaysToKey(now, -30),
      expiryDate: addDaysToKey(now, 290),
      stockPercent: 84,
      notes: 'Mengunci kelembapan sepanjang malam tanpa menyumbat pori.',
      imageDataUrl: '',
      bottleShape: 'jar',
      accentHex: '#FBCFE8',
    },
    {
      id: `prod_${userId.slice(0, 8)}_sunscreen`,
      name: 'Airy UV Veil SPF 50+ PA++++',
      brand: 'Serein Skin',
      category: 'Sunscreen',
      skinType: 'Semua Jenis Kulit',
      purchaseDate: addDaysToKey(now, -55),
      expiryDate: addDaysToKey(now, 25),
      stockPercent: 38,
      notes: 'Tekstur ringan tanpa white cast. Segera habiskan bulan ini.',
      imageDataUrl: '',
      bottleShape: 'tube',
      accentHex: '#BAE6FD',
    },
    {
      id: `prod_${userId.slice(0, 8)}_exfoliant`,
      name: 'PHA + Mandelic Gentle Polish',
      brand: 'Aurelia Lab',
      category: 'Eksfoliasi',
      skinType: 'Sensitif',
      purchaseDate: addDaysToKey(now, -40),
      expiryDate: addDaysToKey(now, 270),
      stockPercent: 90,
      notes: 'Gunakan 2 kali seminggu pada malam hari, hindari kombinasi retinol.',
      imageDataUrl: '',
      bottleShape: 'dropper',
      accentHex: '#F9A8D4',
    },
  ];

  for (const prod of productDefs) {
    const { id, ...rest } = prod;
    batch.set(doc(db, 'products', id), {
      userId,
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  const routineDefs = [
    {
      id: `rout_${userId.slice(0, 8)}_am_1`,
      period: 'morning',
      stepOrder: 1,
      productId: productDefs[0].id,
      productName: productDefs[0].name,
      productCategory: productDefs[0].category,
      notes: 'Pijat lembut 60 detik lalu bilas air sejuk.',
    },
    {
      id: `rout_${userId.slice(0, 8)}_am_2`,
      period: 'morning',
      stepOrder: 2,
      productId: productDefs[1].id,
      productName: productDefs[1].name,
      productCategory: productDefs[1].category,
      notes: 'Tepuk perlahan ke wajah yang masih lembap.',
    },
    {
      id: `rout_${userId.slice(0, 8)}_am_3`,
      period: 'morning',
      stepOrder: 3,
      productId: productDefs[2].id,
      productName: productDefs[2].name,
      productCategory: productDefs[2].category,
      notes: '2–3 tetes merata ke wajah dan leher.',
    },
    {
      id: `rout_${userId.slice(0, 8)}_am_4`,
      period: 'morning',
      stepOrder: 4,
      productId: productDefs[4].id,
      productName: productDefs[4].name,
      productCategory: productDefs[4].category,
      notes: 'Takaran dua jari, ulangi setiap 3 jam jika beraktivitas di luar.',
    },
    {
      id: `rout_${userId.slice(0, 8)}_pm_1`,
      period: 'night',
      stepOrder: 1,
      productId: productDefs[0].id,
      productName: productDefs[0].name,
      productCategory: productDefs[0].category,
      notes: 'Bersihkan sisa tabir surya dan debu harian.',
    },
    {
      id: `rout_${userId.slice(0, 8)}_pm_2`,
      period: 'night',
      stepOrder: 2,
      productId: productDefs[1].id,
      productName: productDefs[1].name,
      productCategory: productDefs[1].category,
      notes: 'Kompres area pipi selama 1 menit jika terasa hangat.',
    },
    {
      id: `rout_${userId.slice(0, 8)}_pm_3`,
      period: 'night',
      stepOrder: 3,
      productId: productDefs[3].id,
      productName: productDefs[3].name,
      productCategory: productDefs[3].category,
      notes: 'Oleskan secukupnya untuk menjaga skin barrier semalaman.',
    },
  ];

  for (const step of routineDefs) {
    const { id, ...rest } = step;
    batch.set(doc(db, 'routines', id), {
      userId,
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  const scheduleDefs = [
    {
      id: `sched_${userId.slice(0, 8)}_1`,
      title: 'Rutinitas Pagi Lengkap + SPF',
      type: 'morning',
      dateKey: today,
      time: '07:00',
      productId: productDefs[4].id,
      repeatRule: 'Harian',
      completed: false,
      notes: 'Pastikan pemakaian sunscreen merata sebelum keluar ruangan.',
    },
    {
      id: `sched_${userId.slice(0, 8)}_2`,
      title: 'Eksfoliasi Lembut PHA + Mandelic',
      type: 'exfoliation',
      dateKey: addDaysToKey(now, 1),
      time: '20:30',
      productId: productDefs[5].id,
      repeatRule: '2x Seminggu',
      completed: false,
      notes: 'Pakai setelah wajah benar-benar kering, lanjutkan Ceramide Cream.',
    },
    {
      id: `sched_${userId.slice(0, 8)}_3`,
      title: 'Sheet Mask / Calming Mask',
      type: 'mask',
      dateKey: addDaysToKey(now, 3),
      time: '21:00',
      productId: '',
      repeatRule: 'Mingguan',
      completed: false,
      notes: '15 menit relaksasi untuk hidrasi ekstra.',
    },
    {
      id: `sched_${userId.slice(0, 8)}_4`,
      title: 'Rutinitas Malam Pemulihan Barrier',
      type: 'night',
      dateKey: today,
      time: '21:30',
      productId: productDefs[3].id,
      repeatRule: 'Harian',
      completed: false,
      notes: 'Fokus hidrasi dan kunci kelembapan sebelum tidur.',
    },
  ];

  for (const item of scheduleDefs) {
    const { id, ...rest } = item;
    batch.set(doc(db, 'schedules', id), {
      userId,
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  const progressDefs = [
    {
      id: `prog_${userId.slice(0, 8)}_1`,
      dateKey: addDaysToKey(now, -21),
      skinScore: 6,
      hydrationScore: 5,
      clarityScore: 6,
      conditionLabel: 'Sensitif',
      journalNotes: 'Area sekitar hidung dan pipi terasa agak kering setelah cuaca berangin.',
      photoDataUrl: '',
    },
    {
      id: `prog_${userId.slice(0, 8)}_2`,
      dateKey: addDaysToKey(now, -14),
      skinScore: 7,
      hydrationScore: 7,
      clarityScore: 6,
      conditionLabel: 'Stabil',
      journalNotes: 'Mulai rutin pakai Hydrating Toner dan Ceramide Cream, rasa ketarik berkurang.',
      photoDataUrl: '',
    },
    {
      id: `prog_${userId.slice(0, 8)}_3`,
      dateKey: addDaysToKey(now, -7),
      skinScore: 8,
      hydrationScore: 8,
      clarityScore: 8,
      conditionLabel: 'Membaik',
      journalNotes: 'Tekstur pipi terasa lebih halus dan kemerahan mereda secara signifikan.',
      photoDataUrl: '',
    },
    {
      id: `prog_${userId.slice(0, 8)}_4`,
      dateKey: today,
      skinScore: 9,
      hydrationScore: 9,
      clarityScore: 8,
      conditionLabel: 'Sangat Baik',
      journalNotes: 'Kulit tampak kenyal, lembap seharian, dan glow alami terlihat di pagi hari.',
      photoDataUrl: '',
    },
  ];

  for (const entry of progressDefs) {
    const { id, ...rest } = entry;
    batch.set(doc(db, 'skinProgress', id), {
      userId,
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  batch.update(doc(db, 'users', userId), {
    hasSeededDemo: true,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
  }
}

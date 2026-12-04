import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from './AuthContext';
import { seedInitialSkincareData } from '../lib/demoSeed';
import { getTodayKey } from '../lib/imageUtils';
import type {
  RoutineLog,
  RoutinePeriod,
  RoutineStep,
  ScheduleItem,
  SkincareProduct,
  SkinProgressEntry,
} from '../types/skincare';

interface DataContextValue {
  products: SkincareProduct[];
  routines: RoutineStep[];
  routineLogs: RoutineLog[];
  schedules: ScheduleItem[];
  skinProgress: SkinProgressEntry[];
  dataLoading: boolean;
  seeding: boolean;
  seedDemoData: () => Promise<void>;
  addProduct: (
    data: Omit<SkincareProduct, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  updateProduct: (
    id: string,
    data: Omit<SkincareProduct, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addRoutineStep: (
    data: Omit<RoutineStep, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  updateRoutineStep: (
    id: string,
    data: Omit<RoutineStep, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  deleteRoutineStep: (id: string) => Promise<void>;
  reorderRoutineSteps: (period: RoutinePeriod, orderedIds: string[]) => Promise<void>;
  toggleRoutineStepCompleted: (period: RoutinePeriod, stepId: string) => Promise<void>;
  addSchedule: (
    data: Omit<ScheduleItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  updateSchedule: (
    id: string,
    data: Omit<ScheduleItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  toggleScheduleCompleted: (id: string, completed: boolean) => Promise<void>;
  deleteSchedule: (id: string) => Promise<void>;
  addSkinProgress: (
    data: Omit<SkinProgressEntry, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  updateSkinProgress: (
    id: string,
    data: Omit<SkinProgressEntry, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  deleteSkinProgress: (id: string) => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`;
}

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [products, setProducts] = useState<SkincareProduct[]>([]);
  const [routines, setRoutines] = useState<RoutineStep[]>([]);
  const [routineLogs, setRoutineLogs] = useState<RoutineLog[]>([]);
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [skinProgress, setSkinProgress] = useState<SkinProgressEntry[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (!user || !user.emailVerified) {
      setProducts([]);
      setRoutines([]);
      setRoutineLogs([]);
      setSchedules([]);
      setSkinProgress([]);
      setDataLoading(false);
      return;
    }

    setDataLoading(true);
    let readyCount = 0;
    const markReady = () => {
      readyCount += 1;
      if (readyCount >= 5) setDataLoading(false);
    };

    const qProducts = query(collection(db, 'products'), where('userId', '==', user.uid));
    const qRoutines = query(collection(db, 'routines'), where('userId', '==', user.uid));
    const qLogs = query(collection(db, 'routineLogs'), where('userId', '==', user.uid));
    const qSchedules = query(collection(db, 'schedules'), where('userId', '==', user.uid));
    const qProgress = query(collection(db, 'skinProgress'), where('userId', '==', user.uid));

    const u1 = onSnapshot(
      qProducts,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SkincareProduct, 'id'>) }));
        list.sort((a, b) => a.name.localeCompare(b.name));
        setProducts(list);
        markReady();
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'products'),
    );

    const u2 = onSnapshot(
      qRoutines,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RoutineStep, 'id'>) }));
        list.sort((a, b) => a.stepOrder - b.stepOrder);
        setRoutines(list);
        markReady();
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'routines'),
    );

    const u3 = onSnapshot(
      qLogs,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RoutineLog, 'id'>) }));
        setRoutineLogs(list);
        markReady();
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'routineLogs'),
    );

    const u4 = onSnapshot(
      qSchedules,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ScheduleItem, 'id'>) }));
        list.sort((a, b) => `${a.dateKey} ${a.time}`.localeCompare(`${b.dateKey} ${b.time}`));
        setSchedules(list);
        markReady();
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'schedules'),
    );

    const u5 = onSnapshot(
      qProgress,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SkinProgressEntry, 'id'>) }));
        list.sort((a, b) => a.dateKey.localeCompare(b.dateKey));
        setSkinProgress(list);
        markReady();
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'skinProgress'),
    );

    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
    };
  }, [user]);

  const seedDemoData = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      await seedInitialSkincareData(user.uid);
    } finally {
      setSeeding(false);
    }
  };

  const addProduct = async (
    data: Omit<SkincareProduct, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  ) => {
    if (!user) return;
    const id = makeDocId('prod');
    try {
      await setDoc(doc(db, 'products', id), {
        userId: user.uid,
        name: data.name.trim().slice(0, 120),
        brand: data.brand.trim().slice(0, 80),
        category: data.category,
        skinType: data.skinType,
        purchaseDate: data.purchaseDate,
        expiryDate: data.expiryDate,
        stockPercent: Math.max(0, Math.min(100, Math.round(data.stockPercent))),
        notes: data.notes.trim().slice(0, 600),
        imageDataUrl: data.imageDataUrl.slice(0, 250000),
        bottleShape: data.bottleShape,
        accentHex: data.accentHex,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `products/${id}`);
    }
  };

  const updateProduct = async (
    id: string,
    data: Omit<SkincareProduct, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  ) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'products', id), {
        name: data.name.trim().slice(0, 120),
        brand: data.brand.trim().slice(0, 80),
        category: data.category,
        skinType: data.skinType,
        purchaseDate: data.purchaseDate,
        expiryDate: data.expiryDate,
        stockPercent: Math.max(0, Math.min(100, Math.round(data.stockPercent))),
        notes: data.notes.trim().slice(0, 600),
        imageDataUrl: data.imageDataUrl.slice(0, 250000),
        bottleShape: data.bottleShape,
        accentHex: data.accentHex,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${id}`);
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'products', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${id}`);
    }
  };

  const addRoutineStep = async (
    data: Omit<RoutineStep, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  ) => {
    if (!user) return;
    const id = makeDocId('rout');
    try {
      await setDoc(doc(db, 'routines', id), {
        userId: user.uid,
        period: data.period,
        stepOrder: Math.max(1, Math.min(50, Math.round(data.stepOrder))),
        productId: data.productId,
        productName: data.productName.trim().slice(0, 120),
        productCategory: data.productCategory.trim().slice(0, 40),
        notes: data.notes.trim().slice(0, 400),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `routines/${id}`);
    }
  };

  const updateRoutineStep = async (
    id: string,
    data: Omit<RoutineStep, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  ) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'routines', id), {
        period: data.period,
        stepOrder: Math.max(1, Math.min(50, Math.round(data.stepOrder))),
        productId: data.productId,
        productName: data.productName.trim().slice(0, 120),
        productCategory: data.productCategory.trim().slice(0, 40),
        notes: data.notes.trim().slice(0, 400),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `routines/${id}`);
    }
  };

  const deleteRoutineStep = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'routines', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `routines/${id}`);
    }
  };

  const reorderRoutineSteps = async (_period: RoutinePeriod, orderedIds: string[]) => {
    if (!user) return;
    const batch = writeBatch(db);
    orderedIds.forEach((stepId, index) => {
      batch.update(doc(db, 'routines', stepId), {
        stepOrder: index + 1,
        updatedAt: serverTimestamp(),
      });
    });
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'routines/reorder');
    }
  };

  const toggleRoutineStepCompleted = async (period: RoutinePeriod, stepId: string) => {
    if (!user) return;
    const dateKey = getTodayKey();
    const logId = `log_${user.uid.slice(0, 12)}_${dateKey}_${period}`;
    const existingLog = routineLogs.find((l) => l.id === logId);
    const currentSet = new Set(existingLog?.completedStepIds ?? []);

    if (currentSet.has(stepId)) currentSet.delete(stepId);
    else currentSet.add(stepId);

    const nextIds = Array.from(currentSet).slice(0, 30);

    try {
      if (existingLog) {
        await updateDoc(doc(db, 'routineLogs', logId), {
          completedStepIds: nextIds,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'routineLogs', logId), {
          userId: user.uid,
          dateKey,
          period,
          completedStepIds: nextIds,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `routineLogs/${logId}`);
    }
  };

  const addSchedule = async (
    data: Omit<ScheduleItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  ) => {
    if (!user) return;
    const id = makeDocId('sched');
    try {
      await setDoc(doc(db, 'schedules', id), {
        userId: user.uid,
        title: data.title.trim().slice(0, 120),
        type: data.type,
        dateKey: data.dateKey,
        time: data.time,
        productId: data.productId.slice(0, 128),
        repeatRule: data.repeatRule,
        completed: Boolean(data.completed),
        notes: data.notes.trim().slice(0, 400),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `schedules/${id}`);
    }
  };

  const updateSchedule = async (
    id: string,
    data: Omit<ScheduleItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  ) => {
    try {
      await updateDoc(doc(db, 'schedules', id), {
        title: data.title.trim().slice(0, 120),
        type: data.type,
        dateKey: data.dateKey,
        time: data.time,
        productId: data.productId.slice(0, 128),
        repeatRule: data.repeatRule,
        completed: Boolean(data.completed),
        notes: data.notes.trim().slice(0, 400),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `schedules/${id}`);
    }
  };

  const toggleScheduleCompleted = async (id: string, completed: boolean) => {
    try {
      await updateDoc(doc(db, 'schedules', id), {
        completed,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `schedules/${id}`);
    }
  };

  const deleteSchedule = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'schedules', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `schedules/${id}`);
    }
  };

  const addSkinProgress = async (
    data: Omit<SkinProgressEntry, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  ) => {
    if (!user) return;
    const id = makeDocId('prog');
    try {
      await setDoc(doc(db, 'skinProgress', id), {
        userId: user.uid,
        dateKey: data.dateKey,
        skinScore: Math.max(1, Math.min(10, Math.round(data.skinScore))),
        hydrationScore: Math.max(1, Math.min(10, Math.round(data.hydrationScore))),
        clarityScore: Math.max(1, Math.min(10, Math.round(data.clarityScore))),
        conditionLabel: data.conditionLabel,
        journalNotes: data.journalNotes.trim().slice(0, 800),
        photoDataUrl: data.photoDataUrl.slice(0, 250000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `skinProgress/${id}`);
    }
  };

  const updateSkinProgress = async (
    id: string,
    data: Omit<SkinProgressEntry, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  ) => {
    try {
      await updateDoc(doc(db, 'skinProgress', id), {
        dateKey: data.dateKey,
        skinScore: Math.max(1, Math.min(10, Math.round(data.skinScore))),
        hydrationScore: Math.max(1, Math.min(10, Math.round(data.hydrationScore))),
        clarityScore: Math.max(1, Math.min(10, Math.round(data.clarityScore))),
        conditionLabel: data.conditionLabel,
        journalNotes: data.journalNotes.trim().slice(0, 800),
        photoDataUrl: data.photoDataUrl.slice(0, 250000),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `skinProgress/${id}`);
    }
  };

  const deleteSkinProgress = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'skinProgress', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `skinProgress/${id}`);
    }
  };

  return (
    <DataContext.Provider
      value={{
        products,
        routines,
        routineLogs,
        schedules,
        skinProgress,
        dataLoading,
        seeding,
        seedDemoData,
        addProduct,
        updateProduct,
        deleteProduct,
        addRoutineStep,
        updateRoutineStep,
        deleteRoutineStep,
        reorderRoutineSteps,
        toggleRoutineStepCompleted,
        addSchedule,
        updateSchedule,
        toggleScheduleCompleted,
        deleteSchedule,
        addSkinProgress,
        updateSkinProgress,
        deleteSkinProgress,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData harus digunakan di dalam DataProvider');
  return ctx;
}

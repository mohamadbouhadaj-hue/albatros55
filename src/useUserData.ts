import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './AuthContext';
import {
  isFirebaseConfigured,
  saveDailyEntry,
  deleteDailyEntry as fbDeleteEntry,
  loadDailyEntries,
  batchSaveDailyEntries,
  batchDeleteAllEntries,
  type DailyEntryDoc,
} from './firebase';
import {
  loadLocalEntries,
  saveLocalEntries,
  clearLocalEntries,
  type DailyEntryLocal,
} from './localStore';
import {
  computeDailyEntries,
  computeWeeklySummaries,
  computeMonthlySummaries,
  type DailyEntry,
} from './computations';

export function useUserData() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load data when user changes
  useEffect(() => {
    if (!user) {
      setEntries([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    if (isFirebaseConfigured) {
      loadDailyEntries(user.uid)
        .then((docs) => {
          setEntries(docs.map(d => ({
            id: d.id,
            date: d.date,
            newCustomers: d.newCustomers || 0,
            revenue: d.revenue || 0,
            returningCustomers: d.returningCustomers || 0,
            repeatRevenue: d.repeatRevenue || 0,
            adsCost: d.adsCost || 0,
          })));
        })
        .catch((err) => {
          console.error('Failed to load data:', err);
        })
        .finally(() => setLoading(false));
    } else {
      const local = loadLocalEntries(user.uid);
      setEntries(local.map(d => ({
        id: d.id,
        date: d.date,
        newCustomers: d.newCustomers || 0,
        revenue: d.revenue || 0,
        returningCustomers: d.returningCustomers || 0,
        repeatRevenue: d.repeatRevenue || 0,
        adsCost: d.adsCost || 0,
      })));
      setLoading(false);
    }
  }, [user]);

  const toDoc = (entry: DailyEntry): DailyEntryDoc | DailyEntryLocal => ({
    id: entry.id,
    date: entry.date,
    newCustomers: entry.newCustomers,
    revenue: entry.revenue,
    returningCustomers: entry.returningCustomers,
    repeatRevenue: entry.repeatRevenue,
    adsCost: entry.adsCost,
  });

  const persistAll = useCallback((newEntries: DailyEntry[]) => {
    if (!user) return;
    if (!isFirebaseConfigured) {
      saveLocalEntries(user.uid, newEntries.map(toDoc) as DailyEntryLocal[]);
    }
  }, [user]);

  const addEntry = useCallback(async (entry: DailyEntry) => {
    if (!user) return;
    setSaving(true);
    try {
      const newEntries = [...entries, entry];
      setEntries(newEntries);
      if (isFirebaseConfigured) {
        await saveDailyEntry(user.uid, toDoc(entry));
      } else {
        persistAll(newEntries);
      }
    } finally {
      setSaving(false);
    }
  }, [user, entries, persistAll]);

  const deleteEntry = useCallback(async (id: string) => {
    if (!user) return;
    setSaving(true);
    try {
      const newEntries = entries.filter(e => e.id !== id);
      setEntries(newEntries);
      if (isFirebaseConfigured) {
        await fbDeleteEntry(user.uid, id);
      } else {
        persistAll(newEntries);
      }
    } finally {
      setSaving(false);
    }
  }, [user, entries, persistAll]);

  const updateEntry = useCallback(async (id: string, field: keyof DailyEntry, value: number | string) => {
    if (!user) return;
    const newEntries = entries.map(e => e.id === id ? { ...e, [field]: value } : e);
    setEntries(newEntries);
    // Debounced save
    const updated = newEntries.find(e => e.id === id);
    if (updated) {
      if (isFirebaseConfigured) {
        saveDailyEntry(user.uid, toDoc(updated)).catch(console.error);
      } else {
        persistAll(newEntries);
      }
    }
  }, [user, entries, persistAll]);

  const loadSampleData = useCallback(async () => {
    if (!user) return;
    setSaving(true);
    try {
      const sample = generateSampleData();
      setEntries(sample);
      if (isFirebaseConfigured) {
        await batchDeleteAllEntries(user.uid);
        await batchSaveDailyEntries(user.uid, sample.map(toDoc));
      } else {
        persistAll(sample);
      }
    } finally {
      setSaving(false);
    }
  }, [user, persistAll]);

  const clearAllData = useCallback(async () => {
    if (!user) return;
    setSaving(true);
    try {
      setEntries([]);
      if (isFirebaseConfigured) {
        await batchDeleteAllEntries(user.uid);
      } else {
        clearLocalEntries(user.uid);
      }
    } finally {
      setSaving(false);
    }
  }, [user]);

  const importEntries = useCallback(async (imported: DailyEntry[]) => {
    if (!user) return;
    setSaving(true);
    try {
      const newEntries = [...entries, ...imported];
      setEntries(newEntries);
      if (isFirebaseConfigured) {
        await batchSaveDailyEntries(user.uid, imported.map(toDoc));
      } else {
        persistAll(newEntries);
      }
    } finally {
      setSaving(false);
    }
  }, [user, entries, persistAll]);

  // Computed data
  const computed = useMemo(() => computeDailyEntries(entries), [entries]);
  const weeklySummaries = useMemo(() => computeWeeklySummaries(computed), [computed]);
  const monthlySummaries = useMemo(() => computeMonthlySummaries(weeklySummaries), [weeklySummaries]);

  return {
    entries,
    computed,
    weeklySummaries,
    monthlySummaries,
    loading,
    saving,
    addEntry,
    deleteEntry,
    updateEntry,
    loadSampleData,
    clearAllData,
    importEntries,
  };
}

// ============================================================
// SAMPLE DATA GENERATOR
// ============================================================
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

function generateSampleData(): DailyEntry[] {
  const entries: DailyEntry[] = [];
  const baseDate = new Date();
  baseDate.setDate(baseDate.getDate() - 29);

  for (let i = 0; i < 30; i++) {
    const d = new Date(baseDate);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];

    entries.push({
      id: generateId() + i,
      date: dateStr,
      newCustomers: Math.floor(Math.random() * 15) + 2,
      revenue: Math.round((Math.random() * 80 + 20) * 100) / 100,
      returningCustomers: Math.floor(Math.random() * 8),
      repeatRevenue: Math.round((Math.random() * 40) * 100) / 100,
      adsCost: Math.round((Math.random() * 50 + 10) * 100) / 100,
    });
  }
  return entries;
}

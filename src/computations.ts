// ============================================================
// TYPES
// ============================================================

export interface DailyEntry {
  id: string;
  date: string;
  newCustomers: number;
  revenue: number;
  returningCustomers: number;
  repeatRevenue: number;
  adsCost: number;
}

export interface ComputedDailyEntry extends DailyEntry {
  netProfit: number;
  cumulativeProfit: number;
  progressPercent: number;
}

export interface WeeklySummary {
  weekNumber: number;
  newCustomers: number;
  revenue: number;
  returningCustomers: number;
  repeatRevenue: number;
  adsCost: number;
  netProfit: number;
  dateRange: string;
}

export interface MonthlySummary {
  month: string;
  monthNumber: number;
  newCustomers: number;
  revenue: number;
  returningCustomers: number;
  repeatRevenue: number;
  adsCost: number;
  netProfit: number;
}

export type TabType = 'daily' | 'weekly' | 'monthly';

// ============================================================
// CONSTANTS
// ============================================================

export const GOAL_AMOUNT = 1000;

// ============================================================
// COMPUTATIONS
// ============================================================

export function computeDailyEntries(entries: DailyEntry[]): ComputedDailyEntry[] {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  let cumulative = 0;
  return sorted.map(entry => {
    const netProfit = (entry.revenue || 0) + (entry.repeatRevenue || 0) - (entry.adsCost || 0);
    cumulative += netProfit;
    const progressPercent = Math.min((cumulative / GOAL_AMOUNT) * 100, 999);
    return {
      ...entry,
      netProfit,
      cumulativeProfit: cumulative,
      progressPercent,
    };
  });
}

export function computeWeeklySummaries(computed: ComputedDailyEntry[]): WeeklySummary[] {
  if (computed.length === 0) return [];
  const weeks: WeeklySummary[] = [];
  for (let i = 0; i < computed.length; i += 7) {
    const chunk = computed.slice(i, i + 7);
    const weekNum = Math.floor(i / 7) + 1;
    const startDate = chunk[0].date;
    const endDate = chunk[chunk.length - 1].date;
    weeks.push({
      weekNumber: weekNum,
      newCustomers: chunk.reduce((s, e) => s + (e.newCustomers || 0), 0),
      revenue: chunk.reduce((s, e) => s + (e.revenue || 0), 0),
      returningCustomers: chunk.reduce((s, e) => s + (e.returningCustomers || 0), 0),
      repeatRevenue: chunk.reduce((s, e) => s + (e.repeatRevenue || 0), 0),
      adsCost: chunk.reduce((s, e) => s + (e.adsCost || 0), 0),
      netProfit: chunk.reduce((s, e) => s + e.netProfit, 0),
      dateRange: `${formatDateShort(startDate)} – ${formatDateShort(endDate)}`,
    });
  }
  return weeks;
}

export function computeMonthlySummaries(weeks: WeeklySummary[]): MonthlySummary[] {
  if (weeks.length === 0) return [];
  const months: MonthlySummary[] = [];
  for (let i = 0; i < weeks.length; i += 4) {
    const chunk = weeks.slice(i, i + 4);
    const monthNum = Math.floor(i / 4) + 1;
    months.push({
      month: `Month ${monthNum}`,
      monthNumber: monthNum,
      newCustomers: chunk.reduce((s, w) => s + w.newCustomers, 0),
      revenue: chunk.reduce((s, w) => s + w.revenue, 0),
      returningCustomers: chunk.reduce((s, w) => s + w.returningCustomers, 0),
      repeatRevenue: chunk.reduce((s, w) => s + w.repeatRevenue, 0),
      adsCost: chunk.reduce((s, w) => s + w.adsCost, 0),
      netProfit: chunk.reduce((s, w) => s + w.netProfit, 0),
    });
  }
  return months;
}

function formatDateShort(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

export function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

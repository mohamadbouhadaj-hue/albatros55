import { useState, useCallback } from 'react';
import { useAuth } from '../AuthContext';
import { useUserData } from '../useUserData';
import { DailyEntry, TabType, formatCurrency, GOAL_AMOUNT, generateId } from '../computations';
import { DailySheet } from './DailySheet';
import { WeeklySheet } from './WeeklySheet';
import { MonthlySheet } from './MonthlySheet';
import { DailyCharts, WeeklyCharts, MonthlyCharts } from './Charts';
import {
  CalendarDays, BarChart3, TrendingUp, Target,
  DollarSign, Users, ShoppingCart, Download,
  Upload, Sparkles, Trash2, LogOut, Shield,
  Loader2, Database, Cloud, HardDrive,
} from 'lucide-react';

export function Dashboard() {
  const { user, logout, isFirebase } = useAuth();
  const {
    computed, weeklySummaries, monthlySummaries,
    loading, saving,
    addEntry, deleteEntry, updateEntry,
    loadSampleData, clearAllData, importEntries,
  } = useUserData();

  const [activeTab, setActiveTab] = useState<TabType>('daily');
  const [loggingOut, setLoggingOut] = useState(false);

  const totalRevenue = computed.reduce((s, e) => s + e.revenue + e.repeatRevenue, 0);
  const totalAdsCost = computed.reduce((s, e) => s + e.adsCost, 0);
  const totalProfit = computed.length > 0 ? computed[computed.length - 1].cumulativeProfit : 0;
  const totalCustomers = computed.reduce((s, e) => s + e.newCustomers + e.returningCustomers, 0);
  const progressPercent = Math.min((totalProfit / GOAL_AMOUNT) * 100, 100);

  const handleAdd = useCallback((entry: DailyEntry) => {
    addEntry(entry);
  }, [addEntry]);

  const handleDelete = useCallback((id: string) => {
    deleteEntry(id);
  }, [deleteEntry]);

  const handleUpdate = useCallback((id: string, field: keyof DailyEntry, value: number | string) => {
    updateEntry(id, field, value);
  }, [updateEntry]);

  const handleLoadSample = () => {
    loadSampleData();
  };

  const handleClearAll = () => {
    if (confirm('Are you sure you want to delete all data? This cannot be undone.')) {
      clearAllData();
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  const handleExportCSV = () => {
    const headers = ['Date', 'New Customers', 'Revenue', 'Returning Customers', 'Repeat Revenue', 'Ads Cost', 'Net Profit', 'Cumulative Profit', 'Progress %'];
    const rows = computed.map(e => [
      e.date, e.newCustomers, e.revenue.toFixed(2), e.returningCustomers,
      e.repeatRevenue.toFixed(2), e.adsCost.toFixed(2), e.netProfit.toFixed(2),
      e.cumulativeProfit.toFixed(2), e.progressPercent.toFixed(1) + '%',
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `financial-tracker-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportCSV = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv';
    input.onchange = (ev) => {
      const file = (ev.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const lines = text.trim().split('\n').slice(1);
          const imported: DailyEntry[] = lines.map((line, i) => {
            const cols = line.split(',');
            return {
              id: generateId() + '_imp_' + i,
              date: cols[0]?.trim() || '',
              newCustomers: Number(cols[1]) || 0,
              revenue: Number(cols[2]) || 0,
              returningCustomers: Number(cols[3]) || 0,
              repeatRevenue: Number(cols[4]) || 0,
              adsCost: Number(cols[5]) || 0,
            };
          }).filter(e => e.date);
          if (imported.length > 0) importEntries(imported);
        } catch {
          alert('Failed to parse CSV file. Please check the format.');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const tabs: { id: TabType; label: string; icon: React.ReactNode; color: string; activeColor: string }[] = [
    { id: 'daily', label: 'Daily Data', icon: <CalendarDays size={16} />, color: 'text-blue-600', activeColor: 'bg-blue-600' },
    { id: 'weekly', label: 'Weekly Summary', icon: <BarChart3 size={16} />, color: 'text-purple-600', activeColor: 'bg-purple-600' },
    { id: 'monthly', label: 'Monthly Summary', icon: <TrendingUp size={16} />, color: 'text-teal-600', activeColor: 'bg-teal-600' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 size={40} className="animate-spin text-blue-600 mx-auto" />
          <p className="text-gray-600 font-medium">Loading your financial data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-20">
        <div className="max-w-[1400px] mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-emerald-500 to-blue-600 text-white p-2 rounded-xl shadow-md">
                <DollarSign size={22} />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 leading-tight">Financial Performance Tracker</h1>
                <p className="text-xs text-gray-500">Landing Pages & E-Commerce · ${GOAL_AMOUNT.toLocaleString()} Goal</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Storage Mode Indicator */}
              <div className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border ${
                isFirebase
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {isFirebase ? <Cloud size={12} /> : <HardDrive size={12} />}
                {isFirebase ? 'Cloud' : 'Local'}
              </div>

              {/* Save indicator */}
              {saving && (
                <div className="flex items-center gap-1 text-xs text-blue-500 bg-blue-50 px-2 py-1.5 rounded-lg border border-blue-100">
                  <Loader2 size={12} className="animate-spin" />
                  Saving
                </div>
              )}

              <button
                onClick={handleLoadSample}
                className="flex items-center gap-1.5 text-xs bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 px-3 py-1.5 rounded-lg font-medium transition-colors"
                title="Load 30 days of sample data"
              >
                <Sparkles size={13} />
                Sample
              </button>
              <button
                onClick={handleImportCSV}
                className="flex items-center gap-1.5 text-xs bg-gray-50 hover:bg-gray-100 text-gray-600 border border-gray-200 px-3 py-1.5 rounded-lg font-medium transition-colors"
                title="Import CSV"
              >
                <Upload size={13} />
                Import
              </button>
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-1.5 text-xs bg-gray-50 hover:bg-gray-100 text-gray-600 border border-gray-200 px-3 py-1.5 rounded-lg font-medium transition-colors"
                title="Export CSV"
              >
                <Download size={13} />
                Export
              </button>
              {computed.length > 0 && (
                <button
                  onClick={handleClearAll}
                  className="flex items-center gap-1.5 text-xs bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-3 py-1.5 rounded-lg font-medium transition-colors"
                  title="Clear all data"
                >
                  <Trash2 size={13} />
                  Clear
                </button>
              )}

              {/* Divider */}
              <div className="w-px h-6 bg-gray-200 mx-1" />

              {/* User Menu */}
              <div className="flex items-center gap-2">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-medium text-gray-700 truncate max-w-[150px]">{user?.email}</p>
                  <p className="text-[10px] text-gray-400 flex items-center gap-1 justify-end">
                    <Shield size={9} />
                    Secure · Isolated Data
                  </p>
                </div>
                <button
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex items-center gap-1.5 text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1.5 rounded-lg font-medium transition-colors"
                  title="Sign Out"
                >
                  {loggingOut ? <Loader2 size={13} className="animate-spin" /> : <LogOut size={13} />}
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto px-4 py-5 space-y-5">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Progress to Goal */}
          <div className="col-span-2 lg:col-span-1 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-4 text-white shadow-md">
            <div className="flex items-center gap-2 mb-2">
              <Target size={16} className="opacity-80" />
              <span className="text-xs font-medium opacity-80">${GOAL_AMOUNT.toLocaleString()} Goal</span>
            </div>
            <div className="text-2xl font-black">{progressPercent.toFixed(1)}%</div>
            <div className="mt-2 bg-white/20 rounded-full h-2.5 overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-700"
                style={{ width: `${Math.max(progressPercent, 0)}%` }}
              />
            </div>
            <div className="text-xs opacity-70 mt-1">{formatCurrency(Math.max(totalProfit, 0))} earned</div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
            <div className="flex items-center gap-2 mb-1">
              <div className="bg-emerald-100 p-1.5 rounded-lg"><DollarSign size={14} className="text-emerald-600" /></div>
              <span className="text-xs text-gray-500 font-medium">Total Revenue</span>
            </div>
            <div className="text-xl font-bold text-gray-900">{formatCurrency(totalRevenue)}</div>
            <div className="text-xs text-gray-400 mt-0.5">{computed.length} days tracked</div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
            <div className="flex items-center gap-2 mb-1">
              <div className="bg-red-100 p-1.5 rounded-lg"><ShoppingCart size={14} className="text-red-600" /></div>
              <span className="text-xs text-gray-500 font-medium">Total Ads Cost</span>
            </div>
            <div className="text-xl font-bold text-gray-900">{formatCurrency(totalAdsCost)}</div>
            <div className="text-xs text-gray-400 mt-0.5">
              ROAS: {totalAdsCost > 0 ? (totalRevenue / totalAdsCost).toFixed(2) : '—'}x
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
            <div className="flex items-center gap-2 mb-1">
              <div className={`p-1.5 rounded-lg ${totalProfit >= 0 ? 'bg-emerald-100' : 'bg-red-100'}`}>
                <TrendingUp size={14} className={totalProfit >= 0 ? 'text-emerald-600' : 'text-red-600'} />
              </div>
              <span className="text-xs text-gray-500 font-medium">Net Profit</span>
            </div>
            <div className={`text-xl font-bold ${totalProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {formatCurrency(totalProfit)}
            </div>
            <div className="text-xs text-gray-400 mt-0.5">
              Margin: {totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : '0'}%
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
            <div className="flex items-center gap-2 mb-1">
              <div className="bg-blue-100 p-1.5 rounded-lg"><Users size={14} className="text-blue-600" /></div>
              <span className="text-xs text-gray-500 font-medium">Total Customers</span>
            </div>
            <div className="text-xl font-bold text-gray-900">{totalCustomers}</div>
            <div className="text-xs text-gray-400 mt-0.5">
              Avg/day: {computed.length > 0 ? (totalCustomers / computed.length).toFixed(1) : '0'}
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 bg-white rounded-xl border border-gray-200 shadow-sm p-1.5">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? `${tab.activeColor} text-white shadow-md`
                  : `text-gray-500 hover:bg-gray-50 hover:text-gray-700`
              }`}
            >
              {tab.icon}
              {tab.label}
              {tab.id === 'daily' && computed.length > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                  activeTab === tab.id ? 'bg-white/20' : 'bg-gray-100'
                }`}>
                  {computed.length}
                </span>
              )}
              {tab.id === 'weekly' && weeklySummaries.length > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                  activeTab === tab.id ? 'bg-white/20' : 'bg-gray-100'
                }`}>
                  {weeklySummaries.length}
                </span>
              )}
              {tab.id === 'monthly' && monthlySummaries.length > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                  activeTab === tab.id ? 'bg-white/20' : 'bg-gray-100'
                }`}>
                  {monthlySummaries.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'daily' && (
          <div>
            <DailySheet
              entries={computed}
              onAdd={handleAdd}
              onDelete={handleDelete}
              onUpdate={handleUpdate}
              saving={saving}
            />
            <DailyCharts entries={computed} />
          </div>
        )}

        {activeTab === 'weekly' && (
          <div>
            <WeeklySheet summaries={weeklySummaries} />
            <WeeklyCharts summaries={weeklySummaries} />
          </div>
        )}

        {activeTab === 'monthly' && (
          <div>
            <MonthlySheet summaries={monthlySummaries} />
            <MonthlyCharts summaries={monthlySummaries} />
          </div>
        )}

        {/* Footer */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 mt-6">
          <h3 className="text-sm font-bold text-gray-700 mb-3">📋 Architecture & Data Isolation</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
              <div className="flex items-center gap-1.5 mb-1">
                <Shield size={12} className="text-blue-600" />
                <p className="font-bold text-blue-800">Authentication</p>
              </div>
              <p className="text-blue-600">
                {isFirebase ? 'Firebase Auth (Email/Password)' : 'Local Auth (browser-based)'}
              </p>
              <p className="text-blue-500 mt-1">Each user gets a unique UID</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-3 border border-purple-100">
              <div className="flex items-center gap-1.5 mb-1">
                <Database size={12} className="text-purple-600" />
                <p className="font-bold text-purple-800">Data Structure</p>
              </div>
              <p className="text-purple-600 font-mono text-[10px]">
                users/&#123;uid&#125;/daily_data/&#123;id&#125;
              </p>
              <p className="text-purple-500 mt-1">Scoped per user UID</p>
            </div>
            <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-100">
              <div className="flex items-center gap-1.5 mb-1">
                <Shield size={12} className="text-emerald-600" />
                <p className="font-bold text-emerald-800">Security Rules</p>
              </div>
              <p className="text-emerald-600 font-mono text-[10px]">
                auth.uid == userId
              </p>
              <p className="text-emerald-500 mt-1">Read/write own data only</p>
            </div>
            <div className="bg-amber-50 rounded-lg p-3 border border-amber-100">
              <div className="flex items-center gap-1.5 mb-1">
                <TrendingUp size={12} className="text-amber-600" />
                <p className="font-bold text-amber-800">Computations</p>
              </div>
              <p className="text-amber-600">G=C+E-F, H=SUM($G$2:G)</p>
              <p className="text-amber-500 mt-1">I=H/1000 (capped 100%)</p>
            </div>
          </div>

          {/* Security Rules Display */}
          <details className="mt-4">
            <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-700 font-medium">
              📜 View Firestore Security Rules (for production deployment)
            </summary>
            <pre className="mt-2 bg-gray-900 text-green-400 rounded-lg p-4 text-xs overflow-x-auto font-mono">
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Default: deny all access
    match /{document=**} {
      allow read, write: if false;
    }

    // User-scoped data: only authenticated owner
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null
                         && request.auth.uid == userId;
    }
  }
}`}
            </pre>
          </details>

          <div className="mt-3 text-xs text-gray-400 flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1">
              <Shield size={10} />
              Data isolated per user (UID: {user?.uid?.substring(0, 12)}...)
            </span>
            <span>✅ Auto-calculations on every update</span>
            <span>✅ {isFirebase ? 'Cloud Firestore persistence' : 'Local browser persistence'}</span>
            <span>✅ Session persists across page reloads</span>
          </div>
        </div>
      </div>
    </div>
  );
}

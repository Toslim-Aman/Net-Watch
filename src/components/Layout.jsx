import { useState } from 'react';
import {
  BarChart3,
  Database,
  FilePlus2,
  GitCompare,
  Info,
  LayoutDashboard,
  Menu,
  Radio,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { DataSourceBadge } from './StatusBadge';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'insights', label: 'Network Insights', icon: BarChart3 },
  { id: 'report', label: 'Report a Problem', icon: FilePlus2 },
  { id: 'comparison', label: 'Operator Comparison', icon: GitCompare },
  { id: 'about', label: 'About Net Watch', icon: Info },
];

export function Layout({
  activeTab,
  onNavigate,
  isFirebaseConfigured,
  projectId,
  isDemoMode,
  onToggleDemoMode,
  totalActiveReports,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (tabId) => {
    onNavigate(tabId);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#142B4A] text-white">
            <Radio className="h-4 w-4 text-[#06B6D4]" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-[#142B4A]">
              Net Watch
            </div>
            <div className="text-[11px] text-slate-500">Cumilla Network Intel</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main navigation">
        <div className="px-2.5 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
          Platform
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#142B4A] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#142B4A]'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? 'text-[#06B6D4]' : 'text-slate-400'
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer Connection Card */}
      <div className="border-t border-slate-200 p-3.5">
        <button
          type="button"
          onClick={() => handleSelect('about')}
          className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] p-3 text-left transition hover:border-slate-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Firestore Status
            </span>
            {isFirebaseConfigured ? (
              <Wifi className="h-3.5 w-3.5 text-[#16A34A]" />
            ) : (
              <WifiOff className="h-3.5 w-3.5 text-[#F59E0B]" />
            )}
          </div>
          <p className="mt-1 text-xs font-medium text-[#1E293B]">
            {isFirebaseConfigured
              ? `Connected: ${projectId}`
              : 'Not configured (.env)'}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
            Community-reported feedback only. Not official telecom tower telemetry.
          </p>
        </button>
      </div>
    </div>
  );

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[80vw] h-full">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <h1 className="text-base font-semibold text-[#142B4A] sm:text-lg">
                  {currentNav.label}
                </h1>
                <p className="hidden text-xs text-slate-500 sm:block">
                  Know Your Network. Report Problems. Improve Connectivity.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <DataSourceBadge isDemoMode={isDemoMode} />

              <button
                type="button"
                onClick={onToggleDemoMode}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                title={
                  isDemoMode
                    ? 'Switch to live Firestore reports'
                    : 'Preview clearly labeled Demo Data'
                }
              >
                <Database className="h-3.5 w-3.5 text-slate-500" />
                {isDemoMode ? 'View Live Mode' : 'Preview Demo Data'}
              </button>

              {activeTab !== 'report' && (
                <button
                  type="button"
                  onClick={() => onNavigate('report')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-blue-700 active:bg-blue-800"
                >
                  <FilePlus2 className="h-3.5 w-3.5" />
                  Report Problem
                </button>
              )}
            </div>
          </div>

          {/* Transparency Strip */}
          {isDemoMode && (
            <div className="border-t border-amber-200 bg-amber-50/90 px-4 py-1.5 sm:px-6">
              <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
                <span>
                  <strong>DEMO DATA active:</strong> Showing {totalActiveReports} sample
                  reports for Cumilla pilot preview. Switch to Live Mode to inspect real
                  Firestore submissions.
                </span>
                {!isFirebaseConfigured && (
                  <span className="font-medium text-amber-800">
                    Add Firebase config in .env to enable live Firestore writes.
                  </span>
                )}
              </div>
            </div>
          )}
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
          {children}
        </main>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { EXTRACT_WEBHOOK_URL, SAVE_WEBHOOK_URL } from '../config';
import {
  Zap,
  Activity,
  BarChart3,
  Database,
  Bot,
  X,
  Settings,
} from 'lucide-react';
import { RATES } from '../config';

export type ActiveTab = 'audit' | 'analytics' | 'looker' | 'paybuddy';

interface HeaderBarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  isDemoMode: boolean;
  onToggleDemoMode?: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  activeTab,
  onTabChange,
}) => {
  const [showRateModal, setShowRateModal] = useState(false);

  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'audit', label: 'Audit Console', icon: <Activity className="w-4 h-4" /> },
    { id: 'analytics', label: 'Analytics Lab', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'looker', label: 'Looker Studio', icon: <Database className="w-4 h-4" /> },
    { id: 'paybuddy', label: 'PayBuddy AI', icon: <Bot className="w-4 h-4" />, badge: 'AI' },
  ];

  const hasLiveWebhooks =
    (EXTRACT_WEBHOOK_URL && EXTRACT_WEBHOOK_URL.trim() !== '') ||
    (SAVE_WEBHOOK_URL && SAVE_WEBHOOK_URL.trim() !== '');

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#070B14]/90 backdrop-blur-md border-b border-[#1E293B]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Left: Brand Mark & Status Pills */}
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div
                onClick={() => onTabChange('audit')}
                className="flex items-center space-x-2.5 cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 via-indigo-600 to-emerald-400 p-0.5 shadow-lg shadow-sky-500/20 group-hover:scale-105 transition-transform">
                  <div className="w-full h-full bg-[#070B14] rounded-[10px] flex items-center justify-center">
                    <Zap className="w-5 h-5 text-sky-400" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-mono font-extrabold text-base tracking-tight text-white group-hover:text-sky-300 transition-colors">
                      PayCheck<span className="text-sky-400">Gig</span>
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-sky-950/80 text-sky-400 border border-sky-800/60 font-semibold uppercase">
                      v2.0
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono hidden sm:block">
                    AI Payout Auditor & Telemetry Console
                  </div>
                </div>
              </div>

              {/* Status Pill: Live Telemetry Ready */}
              <div className="hidden md:flex items-center space-x-2 bg-[#0E1525] border border-[#1E293B] px-2.5 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[11px] font-mono text-emerald-300 font-medium tracking-wide">
                  Live Telemetry Ready
                </span>
              </div>

              {/* Quick Demo Mode / Live Webhook badge */}
              <button
                type="button"
                onClick={() => setShowRateModal(true)}
                className={`flex items-center space-x-1.5 text-[10px] font-mono px-2 py-0.5 rounded-full border transition-all ${
                  hasLiveWebhooks
                    ? 'bg-emerald-950/50 text-emerald-300 border-emerald-500/40'
                    : 'bg-amber-950/40 text-amber-300 border-amber-500/30'
                }`}
                title="Click to view platform rate cards & webhook configuration"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    hasLiveWebhooks ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                <span>{hasLiveWebhooks ? 'Live Webhooks Configured' : 'Demo Mode (Simulated)'}</span>
              </button>
            </div>

            {/* Right: 4 Navigation Tabs */}
            <nav className="flex items-center space-x-1 sm:space-x-1.5">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id)}
                    className={`relative px-2.5 sm:px-3.5 py-2 rounded-lg text-xs font-mono font-medium transition-all flex items-center space-x-1.5 ${
                      isActive
                        ? 'bg-[#0E1525] text-sky-300 border border-sky-500/30 shadow-md shadow-sky-950/40 font-semibold'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-[#0E1525]/50 border border-transparent'
                    }`}
                  >
                    {tab.icon}
                    <span className="hidden sm:inline">{tab.label}</span>
                    {tab.badge && (
                      <span className="text-[9px] px-1 rounded bg-sky-500/20 text-sky-400 border border-sky-500/30 font-mono">
                        {tab.badge}
                      </span>
                    )}

                    {/* Active Underline Pill */}
                    {isActive && (
                      <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-gradient-to-r from-sky-400 to-emerald-400 rounded-full" />
                    )}
                  </button>
                );
              })}

              {/* Rate Card & System Config button */}
              <button
                type="button"
                onClick={() => setShowRateModal(true)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-[#0E1525] border border-transparent hover:border-[#1E293B] transition-colors"
                title="Rate Cards & Endpoints Info"
              >
                <Settings className="w-4 h-4" />
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* System Config & Platform Rates Modal */}
      {showRateModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#0E1525] border border-[#1E293B] rounded-2xl max-w-xl w-full p-5 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-[#1E293B] mb-4">
              <div className="flex items-center space-x-2">
                <Settings className="w-4 h-4 text-sky-400" />
                <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-200">
                  Rate Cards & Telemetry Config (src/config.ts)
                </h3>
              </div>
              <button
                onClick={() => setShowRateModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-[#141E34]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-400 mb-4 font-sans leading-relaxed">
              All integration endpoints and partner tariff formulas are maintained in a clean, non-sensitive configuration file.
            </p>

            {/* Endpoints Status */}
            <div className="bg-[#070B14] p-3 rounded-xl border border-[#1E293B] mb-4 text-xs font-mono space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">EXTRACT_WEBHOOK_URL:</span>
                <span className="text-slate-300 truncate max-w-[240px]">
                  {EXTRACT_WEBHOOK_URL || '<Empty — Demo Mode Active>'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">SAVE_WEBHOOK_URL:</span>
                <span className="text-slate-300 truncate max-w-[240px]">
                  {SAVE_WEBHOOK_URL || '<Empty — Local Simulated Sync>'}
                </span>
              </div>
            </div>

            {/* Platform Rates Table */}
            <div className="text-xs font-mono mb-4">
              <div className="text-slate-400 mb-2 font-semibold uppercase text-[10px]">
                Active Platform Tariff Cards:
              </div>
              <div className="space-y-1.5">
                {Object.entries(RATES).map(([key, r]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between p-2 rounded-lg bg-[#0A0F1D] border border-[#1E293B]"
                  >
                    <span className="font-bold text-slate-200">{key}</span>
                    <span className="text-slate-400 text-[11px]">{r.label}</span>
                    <div className="text-right">
                      <span className="text-sky-300 font-semibold">₹{r.base} base</span>
                      <span className="text-slate-500 mx-1">•</span>
                      <span className="text-amber-300">₹{r.perKm}/km</span>
                      <span className="text-slate-500 mx-1">•</span>
                      <span className="text-slate-400">₹{r.perMin}/min</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowRateModal(false)}
              className="w-full py-2 bg-sky-600 hover:bg-sky-500 text-white font-mono text-xs font-bold rounded-xl transition-colors"
            >
              Close Config Inspector
            </button>
          </div>
        </div>
      )}
    </>
  );
};

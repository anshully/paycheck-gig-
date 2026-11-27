import React, { useState } from 'react';
import { LOOKER_EMBED_URL } from '../config';
import {
  ExternalLink,
  Database,
  Eye,
  RefreshCw,
} from 'lucide-react';

export const LookerStudioView: React.FC = () => {
  const [embedUrl, setEmbedUrl] = useState(LOOKER_EMBED_URL);
  const [inputUrl, setInputUrl] = useState('');
  const [showSimulatedPreview, setShowSimulatedPreview] = useState(true);

  const activeUrl = embedUrl && embedUrl.trim() !== '' ? embedUrl : null;

  const handleApplyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputUrl.trim()) {
      setEmbedUrl(inputUrl.trim());
    }
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Top Header Card */}
      <div className="telemetry-card rounded-xl p-4 border border-[#1E293B] flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-pulse" />
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-200">
              Enterprise Looker Studio Telemetry Hub
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-950/70 text-indigo-300 border border-indigo-700/50">
              PayCheckGig_DB View
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-sans">
            Live multi-city gig worker payout discrepancy data warehouse and automated BI reporting.
          </p>
        </div>

        {/* Live Embed URL input for immediate testing */}
        <form onSubmit={handleApplyUrl} className="flex items-center space-x-2">
          <input
            type="url"
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            placeholder="Paste custom Looker embed URL..."
            className="bg-[#070B14] border border-[#1E293B] rounded-lg px-3 py-1.5 text-xs text-slate-200 font-mono placeholder-slate-500 focus:outline-none focus:border-indigo-400 w-64"
          />
          <button
            type="submit"
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-semibold rounded-lg transition-colors"
          >
            Load
          </button>
        </form>
      </div>

      {/* If active embed URL is available, render responsive iframe */}
      {activeUrl ? (
        <div className="telemetry-card rounded-xl overflow-hidden border border-[#1E293B] shadow-2xl">
          <div className="p-2 bg-[#0A0F1D] border-b border-[#1E293B] flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="truncate max-w-md">{activeUrl}</span>
            </span>
            <a
              href={activeUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center space-x-1 text-sky-400 hover:underline"
            >
              <span>Open in New Window</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="w-full h-[700px] bg-slate-900">
            <iframe
              src={activeUrl}
              title="PayCheck Gig Looker Studio Dashboard"
              className="w-full h-full border-0"
              allowFullScreen
            />
          </div>
        </div>
      ) : (
        /* Empty State / Architectural Setup Card with Mock Preview Toggle */
        <div className="space-y-4">
          <div className="telemetry-card rounded-xl p-5 border border-[#1E293B]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E293B] pb-3 mb-4">
              <div className="flex items-center space-x-2">
                <Database className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-mono font-bold text-slate-200 uppercase tracking-wide">
                  Looker Studio Architecture & Deployment Guide
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSimulatedPreview(!showSimulatedPreview)}
                className="flex items-center space-x-1.5 text-xs font-mono text-sky-400 hover:text-sky-300 bg-sky-950/40 border border-sky-800/60 px-3 py-1 rounded-lg"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{showSimulatedPreview ? 'Hide Mock Telemetry Preview' : 'Show Mock Telemetry Preview'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {/* Step 1 */}
              <div className="bg-[#0A0F1D] p-3.5 rounded-lg border border-[#1E293B]">
                <div className="w-7 h-7 rounded-full bg-indigo-950 text-indigo-400 font-mono font-bold flex items-center justify-center border border-indigo-800 mb-2.5">
                  1
                </div>
                <h4 className="font-mono font-bold text-slate-200 mb-1">
                  Connect PayCheckGig_DB
                </h4>
                <p className="text-slate-400 font-sans leading-relaxed">
                  Every audit run automatically syncs itemized trips to your Google Sheet or BigQuery table named <code className="text-sky-300">PayCheckGig_DB</code>.
                </p>
              </div>

              {/* Step 2 */}
              <div className="bg-[#0A0F1D] p-3.5 rounded-lg border border-[#1E293B]">
                <div className="w-7 h-7 rounded-full bg-indigo-950 text-indigo-400 font-mono font-bold flex items-center justify-center border border-indigo-800 mb-2.5">
                  2
                </div>
                <h4 className="font-mono font-bold text-slate-200 mb-1">
                  Generate Looker Embed
                </h4>
                <p className="text-slate-400 font-sans leading-relaxed">
                  In Looker Studio, open report &gt; click <strong>File &gt; Embed Report &gt; Enable Embedding</strong> &gt; Copy the iframe <code className="text-sky-300">src</code> URL.
                </p>
              </div>

              {/* Step 3 */}
              <div className="bg-[#0A0F1D] p-3.5 rounded-lg border border-[#1E293B]">
                <div className="w-7 h-7 rounded-full bg-indigo-950 text-indigo-400 font-mono font-bold flex items-center justify-center border border-indigo-800 mb-2.5">
                  3
                </div>
                <h4 className="font-mono font-bold text-slate-200 mb-1">
                  Bind to src/config.ts
                </h4>
                <p className="text-slate-400 font-sans leading-relaxed">
                  Paste into <code className="text-sky-300">LOOKER_EMBED_URL</code> in <code className="text-slate-300">src/config.ts</code> or the quick-load box above for permanent embedded display.
                </p>
              </div>
            </div>

            {/* Schema Table preview */}
            <div className="mt-4 pt-4 border-t border-[#1E293B]">
              <div className="text-[11px] font-mono text-slate-400 mb-2 flex items-center justify-between">
                <span>Synchronized PayCheckGig_DB Data Schema:</span>
                <span className="text-emerald-400">13 telemetry dimensions</span>
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                {[
                  'upload_id',
                  'platform',
                  'trip_code',
                  'date',
                  'trip_hour',
                  'distance_km',
                  'duration_min',
                  'paid_amount',
                  'expected',
                  'shortfall',
                  'flag (UNDERPAID / OK)',
                  'fuel_cost',
                  'net_earning',
                ].map((col) => (
                  <span
                    key={col}
                    className="bg-[#070B14] border border-[#1E293B] text-slate-300 px-2 py-0.5 rounded"
                  >
                    {col}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* High-fidelity Mock Looker Studio Dashboard Preview */}
          {showSimulatedPreview && (
            <div className="telemetry-card rounded-xl overflow-hidden border border-[#1E293B] shadow-2xl">
              {/* Mock Looker Studio Chrome Header */}
              <div className="bg-[#0B1120] border-b border-[#1E293B] px-4 py-2.5 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="flex space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  </div>
                  <div className="border-l border-[#1E293B] pl-3 flex items-center space-x-2">
                    <span className="text-xs font-mono font-bold text-slate-200">
                      Looker Studio: PayCheckGig_Consolidated_Executive_Dashboard
                    </span>
                    <span className="text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-1.5 py-0.5 rounded font-mono">
                      Simulation View
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 text-xs font-mono text-slate-400">
                  <span>Data freshness: 15m ago</span>
                  <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </div>

              {/* Mock Dashboard Canvas */}
              <div className="p-5 bg-[#060912] space-y-4">
                {/* Scorecards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="bg-[#0E1525] p-3 rounded-lg border border-[#1E293B]">
                    <div className="text-[10px] font-mono uppercase text-slate-500">
                      30-Day Total Shortfall
                    </div>
                    <div className="text-xl font-mono font-extrabold text-rose-400 mt-1">
                      ₹48,920.50
                    </div>
                    <div className="text-[10px] font-mono text-rose-400/80 mt-0.5">
                      +14.2% vs last month
                    </div>
                  </div>

                  <div className="bg-[#0E1525] p-3 rounded-lg border border-[#1E293B]">
                    <div className="text-[10px] font-mono uppercase text-slate-500">
                      Audited Trips Monitored
                    </div>
                    <div className="text-xl font-mono font-extrabold text-sky-400 mt-1">
                      1,842
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                      Across 6 platforms
                    </div>
                  </div>

                  <div className="bg-[#0E1525] p-3 rounded-lg border border-[#1E293B]">
                    <div className="text-[10px] font-mono uppercase text-slate-500">
                      Underpayment Flag Rate
                    </div>
                    <div className="text-xl font-mono font-extrabold text-amber-400 mt-1">
                      24.8%
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                      457 trips flagged
                    </div>
                  </div>

                  <div className="bg-[#0E1525] p-3 rounded-lg border border-[#1E293B]">
                    <div className="text-[10px] font-mono uppercase text-slate-500">
                      Dispute Recovery Payouts
                    </div>
                    <div className="text-xl font-mono font-extrabold text-emerald-400 mt-1">
                      ₹31,450.00
                    </div>
                    <div className="text-[10px] font-mono text-emerald-400/80 mt-0.5">
                      64.3% recovery rate
                    </div>
                  </div>
                </div>

                {/* Sub-grid of city breakdown & platforms */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-[#0E1525] p-4 rounded-lg border border-[#1E293B]">
                    <h4 className="text-xs font-mono font-bold text-slate-300 uppercase mb-3">
                      Metro Discrepancy Breakdown by City
                    </h4>
                    <div className="space-y-2 text-xs font-mono">
                      {[
                        { city: 'Bengaluru (BLR)', amount: '₹18,430', pct: 38 },
                        { city: 'Delhi-NCR (DEL)', amount: '₹14,210', pct: 29 },
                        { city: 'Mumbai (BOM)', amount: '₹9,840', pct: 20 },
                        { city: 'Hyderabad (HYD)', amount: '₹6,440', pct: 13 },
                      ].map((item) => (
                        <div key={item.city}>
                          <div className="flex justify-between text-slate-300 mb-1">
                            <span>{item.city}</span>
                            <span className="text-rose-400 font-bold">{item.amount}</span>
                          </div>
                          <div className="w-full h-1.5 bg-[#070B14] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-sky-500 to-rose-500"
                              style={{ width: `${item.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-[#0E1525] p-4 rounded-lg border border-[#1E293B]">
                    <h4 className="text-xs font-mono font-bold text-slate-300 uppercase mb-3">
                      Platform Dispute Settlement SLA
                    </h4>
                    <div className="space-y-2.5 text-xs font-mono">
                      {[
                        { name: 'Zomato Partner Care', time: '14 Hours avg', status: 'High SLA' },
                        { name: 'Swiggy Rider Support', time: '28 Hours avg', status: 'Moderate SLA' },
                        { name: 'Uber Driver Help', time: '42 Hours avg', status: 'Slow SLA' },
                        { name: 'Ola Partner Desk', time: '48 Hours avg', status: 'Slow SLA' },
                        { name: 'Rapido Captain Assist', time: '18 Hours avg', status: 'High SLA' },
                      ].map((s) => (
                        <div
                          key={s.name}
                          className="flex items-center justify-between p-1.5 bg-[#070B14] rounded border border-[#1E293B]"
                        >
                          <span className="text-slate-300">{s.name}</span>
                          <span className="text-slate-400">{s.time}</span>
                          <span className="text-emerald-400 text-[10px]">{s.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
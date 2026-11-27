import React from 'react';
import type { AuditSummary } from '../types';
import { RadialFairnessGauge } from './RadialFairnessGauge';
import { Wallet, Calculator, TrendingDown, Clock } from 'lucide-react';

interface TelemetryKpiRowProps {
  summary: AuditSummary;
}

export const TelemetryKpiRow: React.FC<TelemetryKpiRowProps> = ({ summary }) => {
  const hasShortfall = summary.total_shortfall > 0;
  const shortfallPct =
    summary.total_expected > 0
      ? ((summary.total_shortfall / summary.total_expected) * 100).toFixed(1)
      : '0.0';

  return (
    <div className="telemetry-card rounded-xl p-4 border border-[#1E293B] mb-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        {/* Left: Radial Fairness Gauge (Cols 4) */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-[#1E293B] pb-3 lg:pb-0 lg:pr-3">
          <RadialFairnessGauge score={summary.fairness_score} size={135} strokeWidth={9} />
          <div className="text-[11px] font-mono text-slate-400 text-center mt-0.5">
            {summary.underpaid_count > 0 ? (
              <span className="text-rose-400 font-semibold">
                {summary.underpaid_count} of {summary.trip_count} trips underpaid
              </span>
            ) : (
              <span className="text-emerald-400 font-semibold">
                All {summary.trip_count} trips compliant
              </span>
            )}
          </div>
        </div>

        {/* Right: 4 Crisp KPI Cards (Cols 8) */}
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {/* Card 1: Total Paid */}
          <div className="bg-[#0A0F1D] border border-[#1E293B] hover:border-slate-700 rounded-lg p-2.5 transition-all">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-[10px] font-mono uppercase tracking-wider">Total Paid</span>
              <Wallet className="w-3.5 h-3.5 text-sky-400" />
            </div>
            <div className="text-base sm:text-lg font-mono font-extrabold text-sky-400 tabular-nums">
              ₹{summary.total_paid.toFixed(2)}
            </div>
            <div className="text-[10px] font-mono text-slate-500 mt-0.5 flex items-center">
              <span>{summary.trip_count} rides audited</span>
            </div>
          </div>

          {/* Card 2: Rate-Card Expected */}
          <div className="bg-[#0A0F1D] border border-[#1E293B] hover:border-slate-700 rounded-lg p-2.5 transition-all">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-[10px] font-mono uppercase tracking-wider">Expected</span>
              <Calculator className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-base sm:text-lg font-mono font-extrabold text-slate-200 tabular-nums">
              ₹{summary.total_expected.toFixed(2)}
            </div>
            <div className="text-[10px] font-mono text-slate-500 mt-0.5">
              <span>Tariff contract baseline</span>
            </div>
          </div>

          {/* Card 3: Shortfall / Money Lost */}
          <div
            className={`border rounded-lg p-2.5 transition-all ${
              hasShortfall
                ? 'bg-rose-950/20 border-rose-500/40 shadow-sm shadow-rose-950/40'
                : 'bg-[#0A0F1D] border-[#1E293B]'
            }`}
          >
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-[10px] font-mono uppercase tracking-wider">Shortfall</span>
              <TrendingDown
                className={`w-3.5 h-3.5 ${hasShortfall ? 'text-rose-400' : 'text-slate-500'}`}
              />
            </div>
            <div
              className={`text-base sm:text-lg font-mono font-extrabold tabular-nums ${
                hasShortfall ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              {hasShortfall ? `-₹${summary.total_shortfall.toFixed(2)}` : '₹0.00'}
            </div>
            <div className="text-[10px] font-mono text-rose-400/80 mt-0.5">
              {hasShortfall ? `${shortfallPct}% rate leakage` : 'Zero shortfall'}
            </div>
          </div>

          {/* Card 4: Net Profit / Hr */}
          <div className="bg-[#0A0F1D] border border-[#1E293B] hover:border-slate-700 rounded-lg p-2.5 transition-all">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-[10px] font-mono uppercase tracking-wider">Net / Hr</span>
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-base sm:text-lg font-mono font-extrabold text-emerald-400 tabular-nums">
              ₹{summary.avg_net_per_hour.toFixed(2)}
              <span className="text-xs font-normal text-slate-500">/h</span>
            </div>
            <div className="text-[10px] font-mono text-slate-500 mt-0.5">
              <span>After ₹{summary.total_fuel.toFixed(0)} fuel cost</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

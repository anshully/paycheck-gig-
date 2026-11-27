import React from 'react';
import type { AuditSummary } from '../types';
import { CheckCircle, Info, ShieldAlert } from 'lucide-react';

interface StatusBannerProps {
  summary: AuditSummary;
}

export const StatusBanner: React.FC<StatusBannerProps> = ({ summary }) => {
  const hasShortfall = summary.total_shortfall > 0;

  if (hasShortfall) {
    return (
      <div className="bg-rose-950/25 border border-rose-500/30 rounded-xl p-3.5 mb-4 shadow-sm">
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 rounded-lg bg-rose-900/40 border border-rose-600/40 flex items-center justify-center text-rose-400 shrink-0 mt-0.5">
            <ShieldAlert className="w-4 h-4" />
          </div>

          <div className="flex-1 text-xs font-mono">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-rose-300 uppercase tracking-wide">
                Underpayment Audit Alert
              </span>
              <span className="bg-rose-500/20 text-rose-400 border border-rose-500/30 px-1.5 py-0.2 rounded text-[10px]">
                {summary.underpaid_count} Flagged Trips
              </span>
            </div>

            <p className="text-slate-300 font-sans text-xs mt-1 leading-relaxed">
              Our deterministic rate engine identified a cumulative discrepancy of{' '}
              <strong className="text-rose-400 font-mono">₹{summary.total_shortfall.toFixed(2)}</strong> across{' '}
              {summary.underpaid_count} out of {summary.trip_count} audited orders on {summary.platform}. You were
              paid ₹{summary.total_paid.toFixed(2)}, while the baseline tariff specifies ₹
              {summary.total_expected.toFixed(2)}.
            </p>

            <div className="flex items-center space-x-1.5 text-[11px] text-slate-400 mt-2 pt-2 border-t border-rose-900/40">
              <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="font-sans text-[11px] text-slate-400">
                <strong>Methodology Note:</strong> Baseline rate-card calculations audit distance and duration tariff
                guarantees. They do not model customer tips, toll reimbursements, or discretionary peak surge incentives.
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-emerald-950/25 border border-emerald-500/30 rounded-xl p-3.5 mb-4 shadow-sm">
      <div className="flex items-start space-x-3">
        <div className="w-8 h-8 rounded-lg bg-emerald-900/40 border border-emerald-600/40 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
          <CheckCircle className="w-4 h-4" />
        </div>

        <div className="flex-1 text-xs font-mono">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-emerald-300 uppercase tracking-wide">
              Tariff Compliance Verified
            </span>
            <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.2 rounded text-[10px]">
              100% Fairness Score
            </span>
          </div>

          <p className="text-slate-300 font-sans text-xs mt-1 leading-relaxed">
            All {summary.trip_count} deliveries/rides in this batch meet or exceed the contractual partner rate card
            (₹{summary.rate_card.base} base + ₹{summary.rate_card.perKm}/km + ₹{summary.rate_card.perMin}/min). Zero
            shortfall was detected.
          </p>

          <div className="flex items-center space-x-1.5 text-[11px] text-slate-400 mt-2 pt-2 border-t border-emerald-900/40">
            <Info className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span className="font-sans text-[11px] text-slate-400">
              Your net earnings after estimated fuel expenditure (₹{summary.total_fuel.toFixed(2)}) stand at ₹
              {summary.total_net.toFixed(2)} (₹{summary.avg_net_per_hour.toFixed(2)}/hour).
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

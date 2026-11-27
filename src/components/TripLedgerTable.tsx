import React, { useState, useMemo } from 'react';
import type { AuditedTrip } from '../types';
import { Search, ChevronDown, ChevronUp, MapPin } from 'lucide-react';

interface TripLedgerTableProps {
  trips: AuditedTrip[];
}

const getTripRowKey = (trip: any, index: number): string => {
  const base = String(
    trip?.id ?? trip?.trip_code ?? trip?.tripCode ?? trip?.trip_id ?? ''
  ).trim();
  return base ? `${base}-${index}` : `trip-row-${index}`;
};

const toNum = (val: unknown, fallback = 0): number => {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
};

export const TripLedgerTable: React.FC<TripLedgerTableProps> = ({ trips }) => {
  const [filter, setFilter] = useState<'ALL' | 'UNDERPAID' | 'OK'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedRowKey, setExpandedRowKey] = useState<string | null>(null);

  const safeTrips = Array.isArray(trips) ? trips : [];

  const underpaidCount = safeTrips.filter((t) => t?.flag === 'UNDERPAID').length;
  const okCount = safeTrips.filter((t) => t?.flag === 'OK').length;

  const filteredTrips = useMemo(() => {
    return safeTrips
      .map((trip, index) => ({ trip: trip as any, rowKey: getTripRowKey(trip, index) }))
      .filter(({ trip }) => {
        if (filter === 'UNDERPAID' && trip?.flag !== 'UNDERPAID') return false;
        if (filter === 'OK' && trip?.flag !== 'OK') return false;

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const code = String(trip?.trip_code ?? trip?.tripCode ?? trip?.trip_id ?? trip?.id ?? '').toLowerCase();
          const pickup = String(trip?.pickup_location ?? '').toLowerCase();
          const drop = String(trip?.drop_location ?? '').toLowerCase();
          const cust = String(trip?.customer_name ?? '').toLowerCase();
          return code.includes(q) || pickup.includes(q) || drop.includes(q) || cust.includes(q);
        }

        return true;
      });
  }, [safeTrips, filter, searchQuery]);

  const toggleExpand = (rowKey: string) => {
    setExpandedRowKey((prev) => (prev === rowKey ? null : rowKey));
  };

  return (
    <div className="telemetry-card rounded-xl overflow-hidden border border-[#1E293B]">
      {/* Table Top Controls Bar */}
      <div className="p-3.5 bg-[#0A0F1D] border-b border-[#1E293B] flex flex-wrap items-center justify-between gap-3">
        {/* Filter Pills */}
        <div className="flex items-center space-x-1.5">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1 rounded-md text-xs font-mono font-medium transition-all ${
              filter === 'ALL'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-sm shadow-sky-500/20'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            All Trips ({safeTrips.length})
          </button>
          <button
            onClick={() => setFilter('UNDERPAID')}
            className={`px-3 py-1 rounded-md text-xs font-mono font-medium transition-all flex items-center space-x-1.5 ${
              filter === 'UNDERPAID'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm shadow-rose-500/20'
                : 'text-slate-400 hover:text-rose-300 border border-transparent'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            <span>Underpaid ({underpaidCount})</span>
          </button>
          <button
            onClick={() => setFilter('OK')}
            className={`px-3 py-1 rounded-md text-xs font-mono font-medium transition-all flex items-center space-x-1.5 ${
              filter === 'OK'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm shadow-emerald-500/20'
                : 'text-slate-400 hover:text-emerald-300 border border-transparent'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>OK ({okCount})</span>
          </button>
        </div>

        {/* Quick Search Input */}
        <div className="relative min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search trip ID, stop..."
            className="w-full bg-[#070B14] border border-[#1E293B] rounded-md pl-8 pr-3 py-1 text-xs text-slate-200 placeholder-slate-500 font-mono focus:outline-none focus:border-sky-500 transition-colors"
          />
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-[#0A0F1D] text-[10px] font-mono uppercase text-slate-400 tracking-wider border-b border-[#1E293B] z-10">
            <tr>
              <th className="py-2.5 px-3">Trip ID / Date</th>
              <th className="py-2.5 px-2">Hour</th>
              <th className="py-2.5 px-2">Dist</th>
              <th className="py-2.5 px-2">Time</th>
              <th className="py-2.5 px-2 text-right">Paid</th>
              <th className="py-2.5 px-2 text-right">Expected</th>
              <th className="py-2.5 px-2 text-right">Shortfall</th>
              <th className="py-2.5 px-2 text-right">Fuel</th>
              <th className="py-2.5 px-2 text-right">Net</th>
              <th className="py-2.5 px-3 text-center">Status</th>
              <th className="py-2.5 px-2 w-8"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E293B]/60 text-xs font-mono">
            {filteredTrips.length === 0 ? (
              <tr>
                <td colSpan={11} className="py-8 text-center text-slate-500 font-mono text-xs">
                  No trips match the current filter criteria
                </td>
              </tr>
            ) : (
              filteredTrips.map(({ trip, rowKey }, idx) => {
                const isUnderpaid = trip?.flag === 'UNDERPAID';
                const isExpanded = expandedRowKey === rowKey;
                const tripCode = String(
                  trip?.trip_code ?? trip?.tripCode ?? trip?.trip_id ?? trip?.id ?? `TRIP-${idx + 1}`
                );
                const tripDate = String(trip?.date ?? trip?.trip_date ?? '—');
                const tripHour = toNum(trip?.trip_hour, 0);
                const distanceKm = toNum(trip?.distance_km, 0);
                const durationMin = toNum(trip?.duration_min, 0);
                const paidAmount = toNum(trip?.paid_amount, 0);
                const expectedAmount = toNum(trip?.expected, 0);
                const shortfallAmount = toNum(trip?.shortfall, 0);
                const fuelCost = toNum(trip?.fuel_cost, 0);
                const netEarning = toNum(trip?.net_earning, 0);

                return (
                  <React.Fragment key={rowKey}>
                    <tr
                      onClick={() => toggleExpand(rowKey)}
                      className={`hover:bg-[#141E34]/80 transition-colors cursor-pointer ${
                        isUnderpaid ? 'bg-rose-950/10' : ''
                      }`}
                    >
                      {/* Trip ID / Date */}
                      <td className="py-2 px-3 font-semibold text-slate-200">
                        <div className="flex flex-col">
                          <span>{tripCode}</span>
                          <span className="text-[10px] text-slate-500 font-normal">
                            {tripDate}
                          </span>
                        </div>
                      </td>

                      {/* Hour */}
                      <td className="py-2 px-2 text-slate-400 tabular-nums">
                        {String(tripHour).padStart(2, '0')}:00
                      </td>

                      {/* Distance */}
                      <td className="py-2 px-2 text-slate-300 tabular-nums">
                        {distanceKm} <span className="text-[10px] text-slate-500">km</span>
                      </td>

                      {/* Duration */}
                      <td className="py-2 px-2 text-slate-300 tabular-nums">
                        {durationMin} <span className="text-[10px] text-slate-500">m</span>
                      </td>

                      {/* Paid */}
                      <td className="py-2 px-2 text-right text-sky-400 font-semibold tabular-nums">
                        ₹{paidAmount.toFixed(2)}
                      </td>

                      {/* Expected */}
                      <td className="py-2 px-2 text-right text-slate-300 tabular-nums">
                        ₹{expectedAmount.toFixed(2)}
                      </td>

                      {/* Shortfall */}
                      <td className="py-2 px-2 text-right font-bold tabular-nums">
                        {isUnderpaid ? (
                          <span className="text-rose-400">-₹{shortfallAmount.toFixed(2)}</span>
                        ) : (
                          <span className="text-slate-600">₹0.00</span>
                        )}
                      </td>

                      {/* Fuel */}
                      <td className="py-2 px-2 text-right text-slate-400 text-[11px] tabular-nums">
                        ₹{fuelCost.toFixed(2)}
                      </td>

                      {/* Net */}
                      <td className="py-2 px-2 text-right text-emerald-400 font-bold tabular-nums">
                        ₹{netEarning.toFixed(2)}
                      </td>

                      {/* Status Badge */}
                      <td className="py-2 px-3 text-center">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase border ${
                            isUnderpaid
                              ? 'bg-rose-500/15 text-rose-400 border-rose-500/40 shadow-sm shadow-rose-500/20'
                              : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40'
                          }`}
                        >
                          {isUnderpaid ? (
                            <>
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mr-1 animate-pulse" />
                              UNDERPAID
                            </>
                          ) : (
                            <>
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1" />
                              OK
                            </>
                          )}
                        </span>
                      </td>

                      {/* Expand Arrow */}
                      <td className="py-2 px-2 text-slate-500 text-center">
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-slate-600" />
                        )}
                      </td>
                    </tr>

                    {/* Expandable Route & Audit Notes Row */}
                    {isExpanded && (
                      <tr className="bg-[#0A0F1D]/90 border-b border-[#1E293B]">
                        <td colSpan={11} className="py-3 px-4 text-xs font-sans">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-300">
                            <div className="flex items-start space-x-2">
                              <MapPin className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                              <div>
                                <div className="text-[11px] font-mono text-slate-500 uppercase">
                                  Route Breakdown
                                </div>
                                <div className="text-slate-200">
                                  <span className="text-slate-400">From: </span>
                                  {trip?.pickup_location || 'Pickup Point'}
                                </div>
                                <div className="text-slate-200">
                                  <span className="text-slate-400">To: </span>
                                  {trip?.drop_location || 'Destination'}
                                </div>
                                {trip?.customer_name && (
                                  <div className="text-[11px] text-slate-400 mt-1">
                                    Customer: <span className="text-slate-300">{trip.customer_name}</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="border-l border-[#1E293B] pl-3">
                              <div className="text-[11px] font-mono text-slate-500 uppercase">
                                Auditor Diagnosis
                              </div>
                              <p className="text-slate-300 text-xs mt-0.5 leading-relaxed">
                                {trip?.notes ||
                                  (isUnderpaid
                                    ? `Discrepancy of ₹${shortfallAmount.toFixed(2)} detected against baseline rate card. Payout failed to compensate for actual GPS duration/distance.`
                                    : 'All fare components matched or exceeded the contractual base, per-km, and per-min rates.')}
                              </p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import type { AuditedTrip } from '../types';

interface PaidVsExpectedChartProps {
  trips: AuditedTrip[];
}

export const PaidVsExpectedChart: React.FC<PaidVsExpectedChartProps> = ({ trips }) => {
  if (!Array.isArray(trips) || trips.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-slate-500 font-mono text-xs">
        No trip telemetry loaded for visualization
      </div>
    );
  }

  const chartData = trips.map((t: any, idx: number) => {
    const rawCode = String(
      t?.trip_code ?? t?.tripCode ?? t?.trip_id ?? t?.id ?? `TRIP-${idx + 1}`
    ).trim();
    const cleanName = rawCode.replace(/^[A-Z]+-/, '#') || `#${idx + 1}`;

    return {
      name: cleanName,
      fullCode: rawCode || `TRIP-${idx + 1}`,
      paid: Number(t?.paid_amount ?? t?.paid ?? 0) || 0,
      expected: Number(t?.expected ?? t?.expected_amount ?? 0) || 0,
      shortfall: Number(t?.shortfall ?? 0) || 0,
      fuel: Number(t?.fuel_cost ?? t?.fuel ?? 0) || 0,
      net: Number(t?.net_earning ?? t?.net ?? 0) || 0,
      distance: Number(t?.distance_km ?? t?.distance ?? 0) || 0,
      duration: Number(t?.duration_min ?? t?.duration ?? 0) || 0,
      flag: String(t?.flag ?? 'OK'),
      route: `${String(t?.pickup_location ?? '').split(',')[0] || 'Pickup'} → ${String(t?.drop_location ?? '').split(',')[0] || 'Drop'}`,
    };
  });

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const isUnderpaid = data.flag === 'UNDERPAID';
      const paidVal = Number(data.paid ?? 0) || 0;
      const expectedVal = Number(data.expected ?? 0) || 0;
      const shortfallVal = Number(data.shortfall ?? 0) || 0;
      const fuelVal = Number(data.fuel ?? 0) || 0;
      const netVal = Number(data.net ?? 0) || 0;

      return (
        <div className="bg-[#0E1525]/95 backdrop-blur-md border border-[#1E293B] rounded-lg p-3 text-xs shadow-2xl z-50 min-w-[210px]">
          <div className="flex items-center justify-between border-b border-[#1E293B] pb-1.5 mb-2">
            <span className="font-mono font-bold text-slate-200">{data.fullCode}</span>
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold uppercase ${
                isUnderpaid
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
              }`}
            >
              {data.flag}
            </span>
          </div>

          <div className="text-[11px] text-slate-400 mb-2 truncate max-w-[220px]">
            {data.route}
          </div>

          <div className="space-y-1 font-mono text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-400">Paid by App:</span>
              <span className="text-sky-300 font-semibold tabular-nums">₹{paidVal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Rate-Card Expected:</span>
              <span className="text-amber-300 font-semibold tabular-nums">₹{expectedVal.toFixed(2)}</span>
            </div>
            {isUnderpaid && (
              <div className="flex justify-between text-rose-400 font-bold border-t border-rose-900/50 pt-1 mt-1">
                <span>Shortfall Gap:</span>
                <span className="tabular-nums">-₹{shortfallVal.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-400 border-t border-slate-800/80 pt-1 mt-1 text-[10px]">
              <span>Fuel Cost:</span>
              <span className="text-slate-300 tabular-nums">₹{fuelVal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[10px]">
              <span className="text-slate-400">Net Take-Home:</span>
              <span className="text-emerald-400 font-bold tabular-nums">₹{netVal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-64 select-none">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
          barGap={4}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'monospace' }}
            axisLine={{ stroke: '#1E293B' }}
            tickLine={{ stroke: '#1E293B' }}
          />
          <YAxis
            tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'monospace' }}
            axisLine={{ stroke: '#1E293B' }}
            tickLine={{ stroke: '#1E293B' }}
            tickFormatter={(val) => `₹${val}`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="top"
            align="right"
            iconType="circle"
            iconSize={8}
            wrapperStyle={{
              paddingBottom: 10,
              fontSize: 11,
              fontFamily: 'monospace',
            }}
          />
          <Bar
            dataKey="paid"
            name="Paid (₹)"
            fill="#38BDF8"
            radius={[4, 4, 0, 0]}
            maxBarSize={32}
          />
          <Bar
            dataKey="expected"
            name="Expected (₹)"
            fill="#F59E0B"
            radius={[4, 4, 0, 0]}
            maxBarSize={32}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
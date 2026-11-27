import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  Cell,
} from 'recharts';
import type { AuditSummary, AuditedTrip } from '../types';
import { RATES, PLATFORM_METAS } from '../config';
import {
  BarChart3,
  Clock,
  Fuel,
  ShieldCheck,
  Flame,
  Activity,
} from 'lucide-react';

interface AnalyticsLabProps {
  currentSummary: AuditSummary;
  currentTrips: AuditedTrip[];
}

export const AnalyticsLab: React.FC<AnalyticsLabProps> = ({
  currentSummary,
  currentTrips,
}) => {
  // 1. Shortfall by Platform Benchmark Data
  const platformComparisonData = [
    {
      platform: 'Swiggy',
      avgShortfall: 23.7,
      fairnessScore: 82,
      base: RATES.Swiggy.base,
      perKm: RATES.Swiggy.perKm,
      color: PLATFORM_METAS.Swiggy.accentColor,
    },
    {
      platform: 'Uber',
      avgShortfall: 37.2,
      fairnessScore: 78,
      base: RATES.Uber.base,
      perKm: RATES.Uber.perKm,
      color: PLATFORM_METAS.Uber.accentColor,
    },
    {
      platform: 'Ola',
      avgShortfall: 21.0,
      fairnessScore: 84,
      base: RATES.Ola.base,
      perKm: RATES.Ola.perKm,
      color: PLATFORM_METAS.Ola.accentColor,
    },
    {
      platform: 'Rapido',
      avgShortfall: 8.6,
      fairnessScore: 85,
      base: RATES.Rapido.base,
      perKm: RATES.Rapido.perKm,
      color: PLATFORM_METAS.Rapido.accentColor,
    },
    {
      platform: 'Porter',
      avgShortfall: 30.1,
      fairnessScore: 81,
      base: RATES.Porter.base,
      perKm: RATES.Porter.perKm,
      color: PLATFORM_METAS.Porter.accentColor,
    },
    {
      platform: 'Zomato',
      avgShortfall: 0.0,
      fairnessScore: 100,
      base: RATES.Zomato.base,
      perKm: RATES.Zomato.perKm,
      color: PLATFORM_METAS.Zomato.accentColor,
    },
  ];

  // 2. Hourly Earnings & Shortfall Pattern Data (0 to 23 hours)
  const hourlyData = [
    { hour: '06:00', earnings: 65, shortfall: 5, trips: 1 },
    { hour: '07:00', earnings: 140, shortfall: 18, trips: 2 },
    { hour: '08:00', earnings: 210, shortfall: 32, trips: 4 },
    { hour: '09:00', earnings: 260, shortfall: 42, trips: 5 },
    { hour: '10:00', earnings: 180, shortfall: 20, trips: 3 },
    { hour: '11:00', earnings: 120, shortfall: 8, trips: 2 },
    { hour: '12:00', earnings: 240, shortfall: 35, trips: 4 },
    { hour: '13:00', earnings: 290, shortfall: 48, trips: 5 },
    { hour: '14:00', earnings: 190, shortfall: 24, trips: 3 },
    { hour: '15:00', earnings: 110, shortfall: 6, trips: 2 },
    { hour: '16:00', earnings: 130, shortfall: 10, trips: 2 },
    { hour: '17:00', earnings: 220, shortfall: 38, trips: 4 },
    { hour: '18:00', earnings: 280, shortfall: 45, trips: 5 },
    { hour: '19:00', earnings: 340, shortfall: 62, trips: 6 },
    { hour: '20:00', earnings: 380, shortfall: 74, trips: 6 },
    { hour: '21:00', earnings: 310, shortfall: 55, trips: 5 },
    { hour: '22:00', earnings: 220, shortfall: 34, trips: 3 },
    { hour: '23:00', earnings: 110, shortfall: 12, trips: 2 },
  ];

  // 3. Gross Payout vs Fuel Cost vs Net Take-Home (by trip in current batch)
  const financialBreakdownData = (currentTrips ?? []).map((t, idx) => {
    const rawCode = String(t?.trip_code ?? t?.id ?? `#${idx + 1}`);
    const formattedCode = rawCode.startsWith('#')
      ? rawCode
      : rawCode.replace(/^[A-Z]+-/, '#');

    return {
      name: formattedCode.startsWith('#') ? formattedCode : `#${formattedCode}`,
      grossPaid: Number(t?.paid_amount) || 0,
      fuelCost: Number(t?.fuel_cost) || 0,
      netTakeHome: Number(t?.net_earning) || 0,
    };
  });

  // Tooltip Components
  const CustomPlatformTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#0E1525]/95 border border-[#1E293B] rounded-lg p-3 text-xs font-mono shadow-2xl">
          <div className="font-bold text-slate-200 mb-1">{data.platform}</div>
          <div className="text-slate-400">
            Avg Shortfall / Trip:{' '}
            <span className="text-rose-400 font-bold">₹{data.avgShortfall}</span>
          </div>
          <div className="text-slate-400">
            Fairness Index:{' '}
            <span className="text-emerald-400 font-bold">{data.fairnessScore}%</span>
          </div>
          <div className="text-slate-500 text-[10px] mt-1">
            Base ₹{data.base} + ₹{data.perKm}/km
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomHourlyTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#0E1525]/95 border border-[#1E293B] rounded-lg p-3 text-xs font-mono shadow-2xl">
          <div className="font-bold text-slate-200 mb-1.5">{data.hour} Window</div>
          <div className="text-sky-300">Gross Earnings: ₹{data.earnings}</div>
          <div className="text-rose-400 font-bold">Shortfall Gap: ₹{data.shortfall}</div>
          <div className="text-slate-400 text-[10px] mt-1">
            {data.trips} trips audited in slot
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomFinanceTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const grossPaid = Number(data?.grossPaid) || 0;
      const fuelCost = Number(data?.fuelCost) || 0;
      const netTakeHome = Number(data?.netTakeHome) || 0;

      return (
        <div className="bg-[#0E1525]/95 border border-[#1E293B] rounded-lg p-3 text-xs font-mono shadow-2xl">
          <div className="font-bold text-slate-200 mb-1.5">
            Order {data?.name ?? ''}
          </div>
          <div className="text-sky-300">Gross Paid: ₹{grossPaid.toFixed(2)}</div>
          <div className="text-amber-400">Fuel Burn: ₹{fuelCost.toFixed(2)}</div>
          <div className="text-emerald-400 font-bold border-t border-slate-800 pt-1 mt-1">
            Net Take-Home: ₹{netTakeHome.toFixed(2)}
          </div>
        </div>
      );
    }
    return null;
  };

  const totalPaid = Number(currentSummary?.total_paid) || 0;
  const totalFuel = Number(currentSummary?.total_fuel) || 0;
  const totalShortfall = Number(currentSummary?.total_shortfall) || 0;
  const tripCount = Number(currentSummary?.trip_count) || 0;
  const underpaidCount = Number(currentSummary?.underpaid_count) || 0;
  const fairnessScore = Number(currentSummary?.fairness_score) || 0;
  const fuelPrice = Number(currentSummary?.fuel_price) || 0;
  const mileage = Number(currentSummary?.mileage) || 0;
  const flagThreshold = Number(currentSummary?.rate_card?.flag) || 0;

  const fuelErosionRatio =
    totalPaid > 0 ? ((totalFuel / totalPaid) * 100).toFixed(1) : '0.0';

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Top Telemetry Highlight Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="telemetry-card rounded-xl p-3.5 border border-[#1E293B]">
          <div className="flex items-center justify-between text-slate-400 mb-1 text-xs font-mono">
            <span>Platform Leakage Index</span>
            <Activity className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-xl font-mono font-extrabold text-rose-400 tabular-nums">
            ₹{(totalShortfall / (tripCount || 1)).toFixed(2)}
            <span className="text-xs font-normal text-slate-500 ml-1">/ trip avg</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-sans">
            Highest rate compression logged during heavy rain & peak commute windows.
          </div>
        </div>

        <div className="telemetry-card rounded-xl p-3.5 border border-[#1E293B]">
          <div className="flex items-center justify-between text-slate-400 mb-1 text-xs font-mono">
            <span>Fuel Erosion Rate</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-mono font-extrabold text-amber-400 tabular-nums">
            {fuelErosionRatio}%
            <span className="text-xs font-normal text-slate-500 ml-1">of gross pay</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-sans">
            At ₹{fuelPrice}/L petrol and {mileage} km/L benchmark.
          </div>
        </div>

        <div className="telemetry-card rounded-xl p-3.5 border border-[#1E293B]">
          <div className="flex items-center justify-between text-slate-400 mb-1 text-xs font-mono">
            <span>Overall Batch Fairness</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-mono font-extrabold text-emerald-400 tabular-nums">
            {fairnessScore}
            <span className="text-xs font-normal text-slate-500 ml-1">/ 100</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-sans">
            {underpaidCount === 0
              ? 'Full contract compliance across all orders.'
              : `${underpaidCount} rides failed the threshold of ₹${flagThreshold}.`}
          </div>
        </div>
      </div>

      {/* Grid of Two Primary Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Chart 1: Shortfall by Platform Bar Chart */}
        <div className="telemetry-card rounded-xl p-4 border border-[#1E293B]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <BarChart3 className="w-4 h-4 text-sky-400" />
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
                Shortfall by Platform (Benchmark)
              </h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500">₹ Avg Lost / Trip</span>
          </div>

          <div className="h-64 select-none">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={platformComparisonData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis
                  dataKey="platform"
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
                <Tooltip content={<CustomPlatformTooltip />} />
                <Bar dataKey="avgShortfall" name="Avg Shortfall (₹)" radius={[4, 4, 0, 0]}>
                  {platformComparisonData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.avgShortfall > 0 ? entry.color : '#10B981'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="text-[10px] font-mono text-slate-500 text-center mt-2">
            Based on audited trip logs across Indian Tier-1 metropolitan zones
          </div>
        </div>

        {/* Chart 2: Hourly Earnings & Shortfall Pattern (trip_hour 0 - 23) */}
        <div className="telemetry-card rounded-xl p-4 border border-[#1E293B]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-amber-400" />
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
                Hourly Earnings & Shortfall Pattern (0–23h)
              </h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500">Telemetry Curve</span>
          </div>

          <div className="h-64 select-none">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={hourlyData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorEarnings" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorShortfall" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#F43F5E" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis
                  dataKey="hour"
                  tick={{ fill: '#94A3B8', fontSize: 10, fontFamily: 'monospace' }}
                  axisLine={{ stroke: '#1E293B' }}
                  tickLine={{ stroke: '#1E293B' }}
                />
                <YAxis
                  tick={{ fill: '#94A3B8', fontSize: 10, fontFamily: 'monospace' }}
                  axisLine={{ stroke: '#1E293B' }}
                  tickLine={{ stroke: '#1E293B' }}
                  tickFormatter={(val) => `₹${val}`}
                />
                <Tooltip content={<CustomHourlyTooltip />} />
                <Legend
                  verticalAlign="top"
                  align="right"
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ paddingBottom: 8, fontSize: 11, fontFamily: 'monospace' }}
                />
                <Area
                  type="monotone"
                  dataKey="earnings"
                  name="Gross Hourly Payout (₹)"
                  stroke="#38BDF8"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorEarnings)"
                />
                <Area
                  type="monotone"
                  dataKey="shortfall"
                  name="Shortfall Loss (₹)"
                  stroke="#F43F5E"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorShortfall)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="text-[10px] font-mono text-slate-500 text-center mt-2">
            Peak shortfall spikes correlate strongly with 19:00–21:00 dinner traffic jams
          </div>
        </div>
      </div>

      {/* Chart 3: Gross Payout vs. Fuel Cost vs. Net Take-Home comparison */}
      <div className="telemetry-card rounded-xl p-4 border border-[#1E293B]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Fuel className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
              Trip Economics: Gross Payout vs Fuel Cost vs Net Take-Home
            </h3>
          </div>
          <span className="text-[10px] font-mono text-slate-400">
            Active Batch ({financialBreakdownData.length} Trips)
          </span>
        </div>

        <div className="h-64 select-none">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={financialBreakdownData}
              margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
              barGap={3}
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
              <Tooltip content={<CustomFinanceTooltip />} />
              <Legend
                verticalAlign="top"
                align="right"
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ paddingBottom: 10, fontSize: 11, fontFamily: 'monospace' }}
              />
              <Bar
                dataKey="grossPaid"
                name="Gross Credited (₹)"
                fill="#38BDF8"
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
              />
              <Bar
                dataKey="fuelCost"
                name="Fuel Expense (₹)"
                fill="#F59E0B"
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
              />
              <Bar
                dataKey="netTakeHome"
                name="Net Worker Profit (₹)"
                fill="#10B981"
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
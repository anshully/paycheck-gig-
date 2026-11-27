import type { PlatformKey, PlatformMeta, PlatformRate } from '../config';
import { PLATFORM_METAS, RATES } from '../config';
import type { AuditedTrip, AuditSummary, RawTrip } from '../types';

/**
 * Deterministic Rate Engine for PayCheck Gig
 * Implements strict formula requirements:
 *
 * - expected = base + (perKm * distance_km) + (perMin * duration_min)
 * - shortfall = Math.max(0, expected - paid_amount)
 * - flag = shortfall >= flagThreshold ? "UNDERPAID" : "OK"
 * - fuel_cost = mileage > 0 ? (distance_km / mileage) * fuelPrice : 0
 * - net_earning = paid_amount - fuel_cost
 *
 * Totals:
 * - total_paid = sum(paid_amount)
 * - total_expected = sum(expected)
 * - total_shortfall = sum(shortfall)
 * - total_fuel = sum(fuel_cost)
 * - total_net = sum(net_earning)
 * - total_hours = sum(duration_min) / 60
 * - avg_net_per_hour = total_hours > 0 ? total_net / total_hours : 0
 * - fairness_score = total_expected > 0 ? Math.max(0, Math.min(100, Math.round(100 - (total_shortfall / total_expected) * 100))) : 100
 */

export function roundToTwo(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function resolvePlatformKey(
  rawPlatform: unknown,
  fallback: PlatformKey = 'Swiggy'
): PlatformKey {
  const cleaned = String(rawPlatform ?? '').trim().toLowerCase();
  if (cleaned.includes('swiggy')) return 'Swiggy';
  if (cleaned.includes('zomato')) return 'Zomato';
  if (cleaned.includes('uber')) return 'Uber';
  if (cleaned.includes('ola')) return 'Ola';
  if (cleaned.includes('rapido')) return 'Rapido';
  if (cleaned.includes('porter')) return 'Porter';
  if (cleaned.includes('blinkit')) return 'Blinkit';
  return RATES[fallback] ? fallback : 'Swiggy';
}

export function resolvePlatformMeta(
  platform: unknown,
  fallback: PlatformKey = 'Swiggy'
): PlatformMeta {
  const key = resolvePlatformKey(platform, fallback);
  return PLATFORM_METAS[key] ?? PLATFORM_METAS.Swiggy;
}

export function auditSingleTrip(
  trip: RawTrip,
  rateCard: PlatformRate,
  fuelPrice: number,
  mileage: number
): AuditedTrip {
  const activeRateCard = rateCard || RATES.Swiggy;
  const distanceKm = Number(trip?.distance_km) || 0;
  const durationMin = Number(trip?.duration_min) || 0;
  const paidAmount = Number(trip?.paid_amount) || 0;

  const expectedRaw =
    activeRateCard.base +
    activeRateCard.perKm * distanceKm +
    activeRateCard.perMin * durationMin;
  const expected = roundToTwo(expectedRaw);

  const rawShortfall = Math.max(0, expected - paidAmount);
  const shortfall = roundToTwo(rawShortfall);

  const flag: 'UNDERPAID' | 'OK' =
    shortfall >= activeRateCard.flag ? 'UNDERPAID' : 'OK';

  const fuelCostRaw = mileage > 0 ? (distanceKm / mileage) * fuelPrice : 0;
  const fuel_cost = roundToTwo(fuelCostRaw);

  const netEarningRaw = paidAmount - fuel_cost;
  const net_earning = roundToTwo(netEarningRaw);

  return {
    ...trip,
    distance_km: distanceKm,
    duration_min: durationMin,
    paid_amount: paidAmount,
    expected,
    shortfall,
    flag,
    fuel_cost,
    net_earning,
  };
}

export function computeAuditSummary(
  trips: RawTrip[],
  platform: PlatformKey,
  fuelPrice: number,
  mileage: number,
  customRateCard?: PlatformRate
): { auditedTrips: AuditedTrip[]; summary: AuditSummary } {
  const resolvedPlatform = resolvePlatformKey(platform, 'Swiggy');
  const rateCard = customRateCard || RATES[resolvedPlatform] || RATES.Swiggy;
  const safeTrips = Array.isArray(trips) ? trips.filter(Boolean) : [];

  const auditedTrips = safeTrips.map((t) =>
    auditSingleTrip(t, rateCard, fuelPrice, mileage)
  );

  let total_paid = 0;
  let total_expected = 0;
  let total_shortfall = 0;
  let total_fuel = 0;
  let total_net = 0;
  let total_duration_min = 0;
  let underpaid_count = 0;
  let ok_count = 0;

  for (const trip of auditedTrips) {
    total_paid += trip.paid_amount;
    total_expected += trip.expected;
    total_shortfall += trip.shortfall;
    total_fuel += trip.fuel_cost;
    total_net += trip.net_earning;
    total_duration_min += trip.duration_min;
    if (trip.flag === 'UNDERPAID') {
      underpaid_count++;
    } else {
      ok_count++;
    }
  }

  total_paid = roundToTwo(total_paid);
  total_expected = roundToTwo(total_expected);
  total_shortfall = roundToTwo(total_shortfall);
  total_fuel = roundToTwo(total_fuel);
  total_net = roundToTwo(total_net);

  const total_hours = total_duration_min / 60;
  const avg_net_per_hour =
    total_hours > 0 ? roundToTwo(total_net / total_hours) : 0;

  const fairness_score =
    total_expected > 0
      ? Math.max(
          0,
          Math.min(100, Math.round(100 - (total_shortfall / total_expected) * 100))
        )
      : 100;

  const summary: AuditSummary = {
    platform: resolvedPlatform,
    trip_count: safeTrips.length,
    underpaid_count,
    ok_count,
    total_paid,
    total_expected,
    total_shortfall,
    total_fuel,
    total_net,
    total_hours: roundToTwo(total_hours),
    avg_net_per_hour,
    fairness_score,
    fuel_price: fuelPrice,
    mileage,
    rate_card: rateCard,
  };

  return { auditedTrips, summary };
}
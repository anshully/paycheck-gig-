import type { PlatformKey, PlatformRate } from '../config';

export interface RawTrip {
  id: string;
  trip_code: string;
  date: string;
  trip_hour: number; // 0 - 23
  distance_km: number;
  duration_min: number;
  paid_amount: number;
  customer_name?: string;
  pickup_location?: string;
  drop_location?: string;
  platform: PlatformKey;
  notes?: string;
}

export interface AuditedTrip extends RawTrip {
  expected: number;
  shortfall: number;
  flag: 'UNDERPAID' | 'OK';
  fuel_cost: number;
  net_earning: number;
}

export interface AuditSummary {
  platform: PlatformKey;
  trip_count: number;
  underpaid_count: number;
  ok_count: number;
  total_paid: number;
  total_expected: number;
  total_shortfall: number;
  total_fuel: number;
  total_net: number;
  total_hours: number;
  avg_net_per_hour: number;
  fairness_score: number; // 0 - 100
  fuel_price: number;
  mileage: number;
  rate_card: PlatformRate;
}

export interface PipelineStep {
  id: number;
  name: string;
  label: string;
  status: 'idle' | 'running' | 'completed' | 'error';
  timingMs?: number;
  detail?: string;
}

export interface PresetScenario {
  id: string;
  name: string;
  tagline: string;
  description: string;
  platform: PlatformKey;
  tripCount: number;
  expectedShortfall: string;
  trips: RawTrip[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  category?: string;
}

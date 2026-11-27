// PayCheck Gig - Central Configuration File
// All integration endpoints and editable platform rate cards in one clean file.
// No API keys ever appear in frontend code.

export const EXTRACT_WEBHOOK_URL: string = "https://hook.us2.make.com/n9hkmlcop1p5zi2mefybgr5mgf7qewij";
export const SAVE_WEBHOOK_URL: string = "https://hook.us2.make.com/gm8es0idgmiizdf6o4z6pbzxlhyptpgx";
export const LOOKER_EMBED_URL: string = "";
export const BOTPRESS_EMBED_URL: string = "";

export const DEFAULT_FUEL_PRICE: number = 105; // INR per litre
export const DEFAULT_MILEAGE: number = 45;    // km per litre

export type PlatformKey = 'Swiggy' | 'Zomato' | 'Uber' | 'Ola' | 'Rapido' | 'Porter'  | 'Blinkit';

export interface PlatformRate {
  base: number;
  perKm: number;
  perMin: number;
  flag: number; // shortfall threshold (in INR) to flag as UNDERPAID
  label: string;
}

export interface PlatformMeta {
  name: PlatformKey;
  label: string;
  category: string;
  accentColor: string;
  accentBorder: string;
  accentBg: string;
  glowColor: string;
  tagColor: string;
  iconName: string;
  badgeText: string;
}

export const RATES: Record<PlatformKey, PlatformRate> = {
  Swiggy:  { base: 20, perKm: 7.0, perMin: 0.5, flag: 5, label: "Food & Quick Delivery" },
  Zomato:  { base: 20, perKm: 7.5, perMin: 0.5, flag: 5, label: "Food Delivery" },
  Uber:    { base: 35, perKm: 11.0, perMin: 1.2, flag: 10, label: "Cab & Moto" },
  Ola:     { base: 30, perKm: 10.5, perMin: 1.0, flag: 10, label: "Cab & Auto" },
  Rapido:  { base: 15, perKm: 5.5, perMin: 0.4, flag: 5, label: "Bike Taxi" },
  Porter:  { base: 40, perKm: 12.0, perMin: 1.0, flag: 15, label: "Mini Truck / 2W Parcel" },
  Blinkit: { base: 18, perKm: 6.5, perMin: 0.5, flag: 5, label: "Quick Commerce Delivery" }
};

export const PLATFORM_METAS: Record<PlatformKey, PlatformMeta> = {
  Swiggy: {
    name: 'Swiggy',
    label: 'Swiggy Instamart & Food',
    category: 'Food & Quick Commerce',
    accentColor: '#F97316', // warm tangerine
    accentBorder: 'rgba(249, 115, 22, 0.4)',
    accentBg: 'rgba(249, 115, 115, 0.12)',
    glowColor: 'rgba(249, 115, 22, 0.25)',
    tagColor: 'text-orange-400 border-orange-500/30 bg-orange-500/10',
    iconName: 'Utensils',
    badgeText: 'Tangerine Telemetry'
  },
  Zomato: {
    name: 'Zomato',
    label: 'Zomato Delivery',
    category: 'Food Delivery',
    accentColor: '#EF4444', // crimson-coral
    accentBorder: 'rgba(239, 68, 68, 0.4)',
    accentBg: 'rgba(239, 68, 68, 0.12)',
    glowColor: 'rgba(239, 68, 68, 0.25)',
    tagColor: 'text-rose-400 border-rose-500/30 bg-rose-500/10',
    iconName: 'Soup',
    badgeText: 'Crimson-Coral Hub'
  },
  Uber: {
    name: 'Uber',
    label: 'Uber Rides & Moto',
    category: 'Cab & Moto',
    accentColor: '#38BDF8', // crisp alabaster / sky
    accentBorder: 'rgba(56, 189, 248, 0.4)',
    accentBg: 'rgba(56, 189, 248, 0.12)',
    glowColor: 'rgba(56, 189, 248, 0.25)',
    tagColor: 'text-sky-300 border-sky-400/30 bg-sky-500/10',
    iconName: 'Car',
    badgeText: 'Alabaster / Sky Mesh'
  },
  Ola: {
    name: 'Ola',
    label: 'Ola Cabs & Autos',
    category: 'Cab & Auto',
    accentColor: '#10B981', // electric lime-emerald
    accentBorder: 'rgba(16, 185, 129, 0.4)',
    accentBg: 'rgba(16, 185, 129, 0.12)',
    glowColor: 'rgba(16, 185, 129, 0.25)',
    tagColor: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
    iconName: 'Zap',
    badgeText: 'Lime-Emerald Grid'
  },
  Rapido: {
    name: 'Rapido',
    label: 'Rapido Bike Taxi & Auto',
    category: 'Bike Taxi',
    accentColor: '#F59E0B', // golden-amber
    accentBorder: 'rgba(245, 158, 11, 0.4)',
    accentBg: 'rgba(245, 158, 11, 0.12)',
    glowColor: 'rgba(245, 158, 11, 0.25)',
    tagColor: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
    iconName: 'Bike',
    badgeText: 'Golden-Amber Line'
  },
  Porter: {
    name: 'Porter',
    label: 'Porter Logistics',
    category: 'Mini Truck / 2W Parcel',
    accentColor: '#D97706', // deep golden-amber
    accentBorder: 'rgba(217, 119, 6, 0.4)',
    accentBg: 'rgba(217, 119, 6, 0.12)',
    glowColor: 'rgba(217, 119, 6, 0.25)',
    tagColor: 'text-amber-300 border-amber-600/30 bg-amber-600/10',
    iconName: 'Truck',
    badgeText: 'Logistics Matrix'
  },
  Blinkit: {
    name: 'Blinkit',
    label: 'Blinkit Delivery Log',
    category: 'Quick Commerce',
    accentColor: '#F8CB46', // signature blinkit yellow
    accentBorder: 'rgba(248, 203, 70, 0.4)',
    accentBg: 'rgba(248, 203, 70, 0.12)',
    glowColor: 'rgba(248, 203, 70, 0.25)',
    tagColor: 'text-yellow-300 border-yellow-400/30 bg-yellow-400/10',
    iconName: 'Package',
    badgeText: 'Quick-Commerce Grid'
  }
};
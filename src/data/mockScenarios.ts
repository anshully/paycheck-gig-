import type { PresetScenario, RawTrip } from '../types';

export const PRESET_SCENARIOS: PresetScenario[] = [
  {
    id: 'swiggy-rain-surge',
    name: 'Swiggy Rain Surge Shortfall',
    tagline: '6 trips • High weather delays • Heavy underpayments detected',
    description: 'During a monsoon Friday evening in Bengaluru (Koramangala to Indiranagar), traffic doubled trip durations from 18 to 44 mins, but platform base pay failed to scale per-minute compensation, resulting in significant money lost.',
    platform: 'Swiggy',
    tripCount: 6,
    expectedShortfall: '₹142.50',
    trips: [
      {
        id: 'sw-101',
        trip_code: 'SWG-88210',
        date: '2026-11-20',
        trip_hour: 19,
        distance_km: 4.8,
        duration_min: 38,
        paid_amount: 42.0, // expected: 20 + 4.8*7 (33.6) + 38*0.5 (19) = 72.6 -> Shortfall: 30.6
        customer_name: 'Ananya S.',
        pickup_location: 'Meghana Foods, Koramangala 5th Blk',
        drop_location: 'Sony World Junction, Ejipura',
        platform: 'Swiggy',
        notes: 'Monsoon surge claimed by customer app, zero surge added to rider invoice'
      },
      {
        id: 'sw-102',
        trip_code: 'SWG-88219',
        date: '2026-11-20',
        trip_hour: 20,
        distance_km: 6.2,
        duration_min: 44,
        paid_amount: 48.0, // expected: 20 + 6.2*7 (43.4) + 44*0.5 (22) = 85.4 -> Shortfall: 37.4
        customer_name: 'Vikram K.',
        pickup_location: 'Truffles, St. Marks Road',
        drop_location: 'Domlur Flyover Apt',
        platform: 'Swiggy',
        notes: 'Waterlogged road detour (+1.4km), app locked payment to straight-line distance'
      },
      {
        id: 'sw-103',
        trip_code: 'SWG-88224',
        date: '2026-11-20',
        trip_hour: 21,
        distance_km: 3.1,
        duration_min: 22,
        paid_amount: 52.0, // expected: 20 + 3.1*7 (21.7) + 22*0.5 (11) = 52.7 -> Shortfall: 0.70 (< flag 5 -> OK)
        customer_name: 'Priya R.',
        pickup_location: 'Corner House Ice Cream',
        drop_location: '100 Feet Rd, Indiranagar',
        platform: 'Swiggy',
        notes: 'Standard delivery, minor delay at kitchen'
      },
      {
        id: 'sw-104',
        trip_code: 'SWG-88231',
        date: '2026-11-21',
        trip_hour: 13,
        distance_km: 5.5,
        duration_min: 40,
        paid_amount: 45.0, // expected: 20 + 5.5*7 (38.5) + 40*0.5 (20) = 78.5 -> Shortfall: 33.5
        customer_name: 'Rahul M.',
        pickup_location: 'Empire Restaurant, Central',
        drop_location: 'Richmond Circle Tech Park',
        platform: 'Swiggy',
        notes: 'Customer gate security hold 14 mins; wait time uncredited'
      },
      {
        id: 'sw-105',
        trip_code: 'SWG-88238',
        date: '2026-11-21',
        trip_hour: 14,
        distance_km: 2.4,
        duration_min: 15,
        paid_amount: 44.5, // expected: 20 + 2.4*7 (16.8) + 15*0.5 (7.5) = 44.3 -> Shortfall: 0 -> OK
        customer_name: 'Tanvi G.',
        pickup_location: 'Chai Point, MG Road',
        drop_location: 'Brigade Towers',
        platform: 'Swiggy',
        notes: 'Quick delivery within standard ETA'
      },
      {
        id: 'sw-106',
        trip_code: 'SWG-88245',
        date: '2026-11-21',
        trip_hour: 22,
        distance_km: 7.0,
        duration_min: 52,
        paid_amount: 54.0, // expected: 20 + 7*7 (49) + 52*0.5 (26) = 95.0 -> Shortfall: 41.0
        customer_name: 'Gaurav B.',
        pickup_location: 'Bhartiya Jalpan, HSR Sector 2',
        drop_location: 'Bellandur Central Gate',
        platform: 'Swiggy',
        notes: 'Outer Ring Road jam; heavy payout compression observed'
      }
    ]
  },
  {
    id: 'uber-peak-airport',
    name: 'Uber Peak Airport & City Mix',
    tagline: '5 trips • High distance cab & moto • Toll & wait mismatch',
    description: 'Driver completed 2 airport highway runs and 3 city arterial rides. Airport route toll was deducted correctly but per-minute highway crawl through Hebbal toll plaza omitted 28 minutes of dwell time.',
    platform: 'Uber',
    tripCount: 5,
    expectedShortfall: '₹186.20',
    trips: [
      {
        id: 'ub-201',
        trip_code: 'UBR-90112',
        date: '2026-11-22',
        trip_hour: 7,
        distance_km: 34.5,
        duration_min: 78,
        paid_amount: 415.0, // expected: 35 + 34.5*11 (379.5) + 78*1.2 (93.6) = 508.1 -> Shortfall: 93.1
        customer_name: 'Sameer D.',
        pickup_location: 'Indiranagar Metro Station',
        drop_location: 'Kempegowda International Airport T2',
        platform: 'Uber',
        notes: 'Airport toll lane bottleneck: 24 mins stationary not factored into duration payout'
      },
      {
        id: 'ub-202',
        trip_code: 'UBR-90124',
        date: '2026-11-22',
        trip_hour: 10,
        distance_km: 12.0,
        duration_min: 35,
        paid_amount: 210.0, // expected: 35 + 12*11 (132) + 35*1.2 (42) = 209.0 -> Shortfall: 0 -> OK
        customer_name: 'Kavita N.',
        pickup_location: 'Yelahanka New Town',
        drop_location: 'Manyata Tech Park Gate 4',
        platform: 'Uber',
        notes: 'Smooth highway transfer, met standard rate baseline'
      },
      {
        id: 'ub-203',
        trip_code: 'UBR-90135',
        date: '2026-11-22',
        trip_hour: 12,
        distance_km: 8.4,
        duration_min: 30,
        paid_amount: 135.0, // expected: 35 + 8.4*11 (92.4) + 30*1.2 (36) = 163.4 -> Shortfall: 28.4
        customer_name: 'Deepak T.',
        pickup_location: 'Kalyan Nagar Ring Road',
        drop_location: 'Hebbal Flyover Junction',
        platform: 'Uber',
        notes: 'Trip ended under elevated flyover with degraded GPS fix'
      },
      {
        id: 'ub-204',
        trip_code: 'UBR-90146',
        date: '2026-11-22',
        trip_hour: 17,
        distance_km: 18.2,
        duration_min: 55,
        paid_amount: 236.5, // expected: 35 + 18.2*11 (200.2) + 55*1.2 (66) = 301.2 -> Shortfall: 64.7
        customer_name: 'Rohan V.',
        pickup_location: 'Whitefield ITPL Main Gate',
        drop_location: 'MG Road Metro Station',
        platform: 'Uber',
        notes: 'Peak evening commute; extreme disparity between promised rate & payout'
      },
      {
        id: 'ub-205',
        trip_code: 'UBR-90158',
        date: '2026-11-22',
        trip_hour: 20,
        distance_km: 6.0,
        duration_min: 18,
        paid_amount: 124.0, // expected: 35 + 6*11 (66) + 18*1.2 (21.6) = 122.6 -> Shortfall: 0 -> OK
        customer_name: 'Sneha P.',
        pickup_location: 'Church Street',
        drop_location: 'Koramangala 1st Block',
        platform: 'Uber',
        notes: 'Off-peak city transit, paid in full'
      }
    ]
  },
  {
    id: 'zomato-clean-week',
    name: 'Zomato Clean Payout Week',
    tagline: '4 trips • Fully compliant payments • 100 Fairness Score',
    description: 'Gold-tier courier completed off-peak lunch & snack routes with zero customer waiting delays. Every single delivery strictly met or exceeded Zomato base and distance guarantees.',
    platform: 'Zomato',
    tripCount: 4,
    expectedShortfall: '₹0.00',
    trips: [
      {
        id: 'zm-301',
        trip_code: 'ZOM-44101',
        date: '2026-11-23',
        trip_hour: 12,
        distance_km: 3.5,
        duration_min: 16,
        paid_amount: 55.0, // expected: 20 + 3.5*7.5 (26.25) + 16*0.5 (8) = 54.25 -> Shortfall: 0
        customer_name: 'Aditi J.',
        pickup_location: 'Subway, HSR Layout Sector 1',
        drop_location: 'Sobha Silicon Oasis',
        platform: 'Zomato',
        notes: 'On-time pickup, perfect match to tariff'
      },
      {
        id: 'zm-302',
        trip_code: 'ZOM-44108',
        date: '2026-11-23',
        trip_hour: 13,
        distance_km: 4.2,
        duration_min: 20,
        paid_amount: 62.0, // expected: 20 + 4.2*7.5 (31.5) + 20*0.5 (10) = 61.5 -> Shortfall: 0
        customer_name: 'Manoj S.',
        pickup_location: 'Leon Grill, 27th Main',
        drop_location: 'Kudlu Gate Apt',
        platform: 'Zomato',
        notes: 'Compliant rate calculation'
      },
      {
        id: 'zm-303',
        trip_code: 'ZOM-44115',
        date: '2026-11-23',
        trip_hour: 16,
        distance_km: 2.8,
        duration_min: 14,
        paid_amount: 50.0, // expected: 20 + 2.8*7.5 (21.0) + 14*0.5 (7) = 48.0 -> Shortfall: 0
        customer_name: 'Pooja K.',
        pickup_location: 'Starbucks, 14th Main',
        drop_location: 'Teachers Colony',
        platform: 'Zomato',
        notes: 'Quick snack drop, slight tip/bonus reflected'
      },
      {
        id: 'zm-304',
        trip_code: 'ZOM-44122',
        date: '2026-11-23',
        trip_hour: 18,
        distance_km: 5.0,
        duration_min: 24,
        paid_amount: 72.0, // expected: 20 + 5.0*7.5 (37.5) + 24*0.5 (12) = 69.5 -> Shortfall: 0
        customer_name: 'Naveen C.',
        pickup_location: 'KFC, Agara Lake Junction',
        drop_location: 'Green Glen Layout, Bellandur',
        platform: 'Zomato',
        notes: 'Clean run, 100% transparent audit'
      }
    ]
  },
  {
    id: 'ola-rapido-commuter',
    name: 'Ola + Rapido Commuter Split',
    tagline: '5 trips • High fuel sensitivity • Tight margins on short hops',
    description: 'A multi-apping commuter driver running bike-taxi and auto hops. Highlights severe fuel erosion on short hops under ₹40 where petrol prices above ₹105/L wipe out 45% of gross earnings.',
    platform: 'Rapido',
    tripCount: 5,
    expectedShortfall: '₹34.40',
    trips: [
      {
        id: 'rp-401',
        trip_code: 'RPD-55011',
        date: '2026-11-24',
        trip_hour: 8,
        distance_km: 4.5,
        duration_min: 18,
        paid_amount: 38.0, // expected: 15 + 4.5*5.5 (24.75) + 18*0.4 (7.2) = 46.95 -> Shortfall: 8.95
        customer_name: 'Karthik S.',
        pickup_location: 'BTM Layout 2nd Stage',
        drop_location: 'Silk Board Bus Stand',
        platform: 'Rapido',
        notes: 'High morning commuter demand, sub-minimum base fare'
      },
      {
        id: 'rp-402',
        trip_code: 'RPD-55019',
        date: '2026-11-24',
        trip_hour: 9,
        distance_km: 6.8,
        duration_min: 26,
        paid_amount: 49.0, // expected: 15 + 6.8*5.5 (37.4) + 26*0.4 (10.4) = 62.8 -> Shortfall: 13.8
        customer_name: 'Meera U.',
        pickup_location: 'Jayanagar 4th Block',
        drop_location: 'Bannerghatta Road Tech Park',
        platform: 'Rapido',
        notes: 'Flyover maintenance detour not credited'
      },
      {
        id: 'rp-403',
        trip_code: 'RPD-55027',
        date: '2026-11-24',
        trip_hour: 11,
        distance_km: 3.2,
        duration_min: 12,
        paid_amount: 38.0, // expected: 15 + 3.2*5.5 (17.6) + 12*0.4 (4.8) = 37.4 -> Shortfall: 0 -> OK
        customer_name: 'Arun P.',
        pickup_location: 'Forum Mall, Koramangala',
        drop_location: 'Madiwala Market',
        platform: 'Rapido',
        notes: 'Fair rate payout'
      },
      {
        id: 'rp-404',
        trip_code: 'RPD-55034',
        date: '2026-11-24',
        trip_hour: 15,
        distance_km: 5.1,
        duration_min: 21,
        paid_amount: 39.5, // expected: 15 + 5.1*5.5 (28.05) + 21*0.4 (8.4) = 51.45 -> Shortfall: 11.95
        customer_name: 'Devika T.',
        pickup_location: 'Christ University Main Gate',
        drop_location: 'Dairy Circle Flyover',
        platform: 'Rapido',
        notes: 'Wait time outside gate ignored in fare'
      },
      {
        id: 'rp-405',
        trip_code: 'RPD-55042',
        date: '2026-11-24',
        trip_hour: 18,
        distance_km: 2.2,
        duration_min: 9,
        paid_amount: 32.0, // expected: 15 + 2.2*5.5 (12.1) + 9*0.4 (3.6) = 30.7 -> Shortfall: 0 -> OK
        customer_name: 'Shankar G.',
        pickup_location: 'Koramangala Club',
        drop_location: 'Sony World Signal',
        platform: 'Rapido',
        notes: 'Short sprint ride'
      }
    ]
  }
];

// Helper to generate sample fallback data for any platform when user uploads an image
export function generatePlatformSampleTrips(platform: string): RawTrip[] {
  const p = platform as any;
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];

  switch (p) {
    case 'Ola':
      return [
        {
          id: 'ola-501',
          trip_code: 'OLA-71201',
          date: dateStr,
          trip_hour: 9,
          distance_km: 11.4,
          duration_min: 34,
          paid_amount: 155.0, // expected: 30 + 11.4*10.5 (119.7) + 34*1.0 (34) = 183.7 -> Shortfall 28.7
          customer_name: 'Raghavan K.',
          pickup_location: 'Indiranagar 12th Main',
          drop_location: 'Ecospace, Outer Ring Road',
          platform: 'Ola',
          notes: 'Auto commute rush hour'
        },
        {
          id: 'ola-502',
          trip_code: 'OLA-71209',
          date: dateStr,
          trip_hour: 11,
          distance_km: 7.2,
          duration_min: 22,
          paid_amount: 130.0, // expected: 30 + 7.2*10.5 (75.6) + 22*1.0 (22) = 127.6 -> Shortfall 0 -> OK
          customer_name: 'Sushma B.',
          pickup_location: 'HSR BDA Complex',
          drop_location: 'Sarjapur Main Signal',
          platform: 'Ola',
          notes: 'Normal route'
        },
        {
          id: 'ola-503',
          trip_code: 'OLA-71216',
          date: dateStr,
          trip_hour: 14,
          distance_km: 15.0,
          duration_min: 45,
          paid_amount: 198.0, // expected: 30 + 15*10.5 (157.5) + 45*1.0 (45) = 232.5 -> Shortfall 34.5
          customer_name: 'Imran A.',
          pickup_location: 'MG Road Trinity Metro',
          drop_location: 'Electronic City Phase 1',
          platform: 'Ola',
          notes: 'Toll plaza delay unbilled'
        },
        {
          id: 'ola-504',
          trip_code: 'OLA-71223',
          date: dateStr,
          trip_hour: 19,
          distance_km: 5.6,
          duration_min: 19,
          paid_amount: 110.0, // expected: 30 + 5.6*10.5 (58.8) + 19*1.0 (19) = 107.8 -> Shortfall 0 -> OK
          customer_name: 'Rashmi N.',
          pickup_location: 'Koramangala Police Station',
          drop_location: 'Forum South Mall',
          platform: 'Ola',
          notes: 'Standard fare'
        }
      ];

    case 'Porter':
      return [
        {
          id: 'por-601',
          trip_code: 'POR-30101',
          date: dateStr,
          trip_hour: 10,
          distance_km: 14.5,
          duration_min: 55,
          paid_amount: 225.0, // expected: 40 + 14.5*12 (174) + 55*1.0 (55) = 269 -> Shortfall 44
          customer_name: 'Metro Furniture Mart',
          pickup_location: 'Shivajinagar Commercial St',
          drop_location: 'Whitefield Prestige Tech Cloud',
          platform: 'Porter',
          notes: 'Heavy parcel cargo, slow transit through market'
        },
        {
          id: 'por-602',
          trip_code: 'POR-30112',
          date: dateStr,
          trip_hour: 13,
          distance_km: 9.0,
          duration_min: 32,
          paid_amount: 185.0, // expected: 40 + 9*12 (108) + 32*1.0 (32) = 180 -> Shortfall 0 -> OK
          customer_name: 'Apex Hardware Supplies',
          pickup_location: 'SP Road Electronics Market',
          drop_location: 'Rajajinagar Industrial Area',
          platform: 'Porter',
          notes: 'Standard 2W parcel delivery'
        },
        {
          id: 'por-603',
          trip_code: 'POR-30125',
          date: dateStr,
          trip_hour: 16,
          distance_km: 18.2,
          duration_min: 68,
          paid_amount: 280.0, // expected: 40 + 18.2*12 (218.4) + 68*1.0 (68) = 326.4 -> Shortfall 46.4
          customer_name: 'Zenith Retail Warehousing',
          pickup_location: 'Peenya 2nd Stage',
          drop_location: 'Bommasandra Industrial Area',
          platform: 'Porter',
          notes: 'NICE Road transit; customer loading wait omitted'
        }
      ];

    case 'Uber':
      return PRESET_SCENARIOS[1].trips;

    case 'Zomato':
      return PRESET_SCENARIOS[2].trips;

    case 'Rapido':
      return PRESET_SCENARIOS[3].trips;

    case 'Swiggy':
    default:
      return PRESET_SCENARIOS[0].trips;
  }
}

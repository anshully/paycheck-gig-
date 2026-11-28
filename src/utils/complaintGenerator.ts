import type { AuditedTrip, AuditSummary } from '../types';

export interface ComplaintSyncPayload {
  upload_id: string;
  m: string;
  platform: string;
  week: string;
  trip_date: string;
  total_expected: number;
  total_paid: number;
  total_shortfall: number;
  fairness_score: number;
  language: 'English' | 'Hindi';
  complaint_text: string;
  created_at: string;
}

export function generateComplaintDraft(
  language: 'en' | 'hi',
  summary: AuditSummary,
  trips: AuditedTrip[]
): string {
  const underpaidTrips = trips.filter(t => t.flag === 'UNDERPAID');

  if (underpaidTrips.length === 0) {
    return language === 'hi'
      ? 'इस बैच में कोई भी कम भुगतान (Shortfall) नहीं पाया गया। सभी ट्रिप दर-सूची के अनुसार सही हैं।'
      : 'No shortfall found for this batch. All audited trips match or exceed the standard rate card.';
  }

  const platform = summary.platform;
  const rateCard = summary.rate_card;
  const tripCodes = underpaidTrips.map(t => t.trip_code).join(', ');
  const dateStr = underpaidTrips[0]?.date || new Date().toISOString().split('T')[0];

  if (language === 'hi') {
    const tripLines = underpaidTrips
      .slice(0, 4)
      .map(
        t =>
          `• ${t.trip_code}: दूरी ${t.distance_km}km, समय ${t.duration_min}m | अपेक्षित ₹${t.expected}, मिला ₹${t.paid_amount} (अभाव ₹${t.shortfall})`
      )
      .join('\n');

    const moreText =
      underpaidTrips.length > 4 ? `\n(और ${underpaidTrips.length - 4} अन्य ट्रिप)` : '';

    return `प्रिय ${platform} पार्टनर सहायता टीम,

विषय: ट्रिप भुगतान विसंगति समीक्षा अनुरोध (${dateStr})

मैं पूर्ण की गई ${underpaidTrips.length} ट्रिपों के भुगतान की समीक्षा का अनुरोध करता हूँ। दर-सूची (बेस ₹${rateCard.base}, ₹${rateCard.perKm}/किमी, ₹${rateCard.perMin}/मिनट) के अनुसार:

- कुल अपेक्षित देय: ₹${summary.total_expected}
- प्राप्त भुगतान: ₹${summary.total_paid}
- कुल बकाया अंतर (Shortfall): ₹${summary.total_shortfall}

प्रभावित ट्रिप:
${tripLines}${moreText}

कृपया रिकॉर्ड की जांच कर शेष राशि ₹${summary.total_shortfall} मेरे पार्टनर वॉलेट में जमा करने की कृपा करें।

सधन्यवाद,
पार्टनर आईडी: GIG-${Math.abs(hashString(tripCodes)).toString().slice(0, 6)}`;
  }

  const tripLinesEn = underpaidTrips
    .slice(0, 4)
    .map(
      t =>
        `• ${t.trip_code}: ${t.distance_km}km, ${t.duration_min}m | Expected ₹${t.expected}, Credited ₹${t.paid_amount} (Gap: ₹${t.shortfall})`
    )
    .join('\n');

  const moreTextEn =
    underpaidTrips.length > 4
      ? `\n(plus ${underpaidTrips.length - 4} additional flagged trips)`
      : '';

  return `Dear ${platform} Partner Support Team,

Subject: Fare discrepancy review for ${underpaidTrips.length} trips on ${dateStr}

I am requesting a manual review for orders: ${tripCodes}.
Based on the published partner tariff (Base ₹${rateCard.base}, ₹${rateCard.perKm}/km, ₹${rateCard.perMin}/min):

- Total Expected Fare: ₹${summary.total_expected}
- Total Amount Paid: ₹${summary.total_paid}
- Unsettled Shortfall: ₹${summary.total_shortfall}

Flagged Trip Summary:
${tripLinesEn}${moreTextEn}

All trips were completed as logged. Kindly verify GPS trip telemetry and credit the ₹${summary.total_shortfall} difference to my partner account.

Thank you for your assistance.
Partner ID: GIG-${Math.abs(hashString(tripCodes)).toString().slice(0, 6)}`;
}

export function buildComplaintSyncPayload(
  language: 'en' | 'hi',
  summary: AuditSummary,
  trips: AuditedTrip[],
  extraFields: Partial<ComplaintSyncPayload> & Record<string, unknown> = {}
): ComplaintSyncPayload & Record<string, unknown> {
  const complaintText = generateComplaintDraft(language, summary, trips);
  const firstTrip = trips[0] as (AuditedTrip & { upload_id?: string; week?: string }) | undefined;
  const resolvedUploadId = String(firstTrip?.upload_id ?? extraFields.upload_id ?? '');
  const resolvedWeek = String(firstTrip?.week ?? extraFields.week ?? '');

  return {
    ...extraFields,
    upload_id: resolvedUploadId,
    m: String(extraFields.m ?? resolvedUploadId),
    platform: summary.platform,
    week: resolvedWeek,
    trip_date: firstTrip?.date || new Date().toISOString().split('T')[0],
    total_expected: Number(summary.total_expected ?? 0),
    total_paid: Number(summary.total_paid ?? 0),
    total_shortfall: Number(summary.total_shortfall ?? 0),
    fairness_score: Number(summary.fairness_score ?? 0),
    language: language === 'hi' ? 'Hindi' : 'English',
    complaint_text: complaintText,
    created_at: new Date().toISOString(),
  };
}

export function generateEvidenceFileContent(
  summary: AuditSummary,
  trips: AuditedTrip[]
): string {
  const timestamp = new Date().toISOString();
  const divider = '='.repeat(68);
  const subDivider = '-'.repeat(68);

  const underpaidTrips = trips.filter(t => t.flag === 'UNDERPAID');

  const rows = trips
    .map((t, idx) => {
      return [
        `#${idx + 1} [${t.trip_code}] Date: ${t.date} ${t.trip_hour}:00`,
        `    Route: ${t.pickup_location || 'N/A'} -> ${t.drop_location || 'N/A'}`,
        `    Distance: ${t.distance_km} km | Duration: ${t.duration_min} min`,
        `    Paid: INR ${t.paid_amount.toFixed(2)} | Expected: INR ${t.expected.toFixed(2)} | Shortfall: INR ${t.shortfall.toFixed(2)}`,
        `    Fuel Cost (@INR ${summary.fuel_price}/L, ${summary.mileage}km/L): INR ${t.fuel_cost.toFixed(2)} | Net Earning: INR ${t.net_earning.toFixed(2)}`,
        `    Status: ${t.flag}${t.notes ? ` | Note: ${t.notes}` : ''}`,
      ].join('\n');
    })
    .join('\n\n');

  return `
${divider}
PAYCHECK GIG - AUDIT TELEMETRY & EVIDENCE DOSSIER
Generated At: ${timestamp}
Platform: ${summary.platform}
Rate Card: Base ₹${summary.rate_card.base} | Per Km ₹${summary.rate_card.perKm} | Per Min ₹${summary.rate_card.perMin} | Flag Thresh ₹${summary.rate_card.flag}
${divider}

AUDIT EXECUTIVE SUMMARY:
- Total Trips Audited: ${summary.trip_count}
- Underpaid Trips Flagged: ${summary.underpaid_count} (${((summary.underpaid_count / (summary.trip_count || 1)) * 100).toFixed(1)}%)
- Fair / OK Trips: ${summary.ok_count}
- Total Credited Amount: INR ${summary.total_paid.toFixed(2)}
- Total Rate-Card Expected: INR ${summary.total_expected.toFixed(2)}
- Total Discrepancy / Shortfall: INR ${summary.total_shortfall.toFixed(2)}
- Cumulative Fuel Cost: INR ${summary.total_fuel.toFixed(2)} (Fuel: ₹${summary.fuel_price}/L, Mileage: ${summary.mileage}km/L)
- Net Worker Take-Home: INR ${summary.total_net.toFixed(2)}
- Average Net Earnings Per Hour: INR ${summary.avg_net_per_hour.toFixed(2)}/hr
- Algorithmic Fairness Score: ${summary.fairness_score} / 100

${subDivider}
UNDERPAID TRIP CITATION LIST:
${
  underpaidTrips.length === 0
    ? 'None. All trips met standard expectations.'
    : underpaidTrips
        .map(
          t =>
            `- ${t.trip_code}: Shortfall INR ${t.shortfall.toFixed(2)} (Paid INR ${t.paid_amount.toFixed(2)} vs Expected INR ${t.expected.toFixed(2)})`
        )
        .join('\n')
}

${subDivider}
FULL ITEMIZED TRIP LEDGER:
${rows}

${divider}
DISCLAIMER:
Calculations follow deterministic rate-card metrics provided by platform partner agreements.
Incentive surges, customer tips, toll reimbursements, and platform penalties are audited separately.
PayCheck Gig Open Source Telemetry.
${divider}
`;
}

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return hash;
}
import type { AuditSummary, AuditedTrip } from "../types";

export interface ComplaintSyncPayload {
  record_type: "complaint_batch";
  upload_id: string;
  m: string;
  platform: string;
  week: string;
  total_shortfall: number;
  fairness_score: number;
  language: "en" | "hi";
  complaint_text: string;
  created_at: string;
}

export interface BuildComplaintSyncOptions {
  record_type?: "complaint_batch";
  upload_id?: string;
  m?: string;
  week?: string;
  complaint_text?: string;
  created_at?: string;
}

export function generateComplaintText(
  language: "en" | "hi",
  summary: AuditSummary,
  trips: AuditedTrip[] = [],
  uploadId?: string,
  week?: string
): string {
  const platform = String(summary?.platform ?? "Platform");
  const period = week ?? "Current Week";
  const batchId = uploadId ?? "BATCH";
  const totalPaid = Number(summary?.total_paid ?? 0) || 0;
  const totalExpected = Number(summary?.total_expected ?? 0) || 0;
  const totalShortfall = Number(summary?.total_shortfall ?? 0) || 0;
  const fairnessScore = Number(summary?.fairness_score ?? 100) || 0;
  const underpaidCount =
    Number(summary?.underpaid_count ?? 0) ||
    trips.filter((t) => t?.flag === "UNDERPAID").length;

  if (language === "hi") {
    return (
      `${platform} पर बैच ${batchId} (${period}) के लिए भुगतान अंतर पाया गया है। ` +
      `वास्तविक भुगतान INR ${totalPaid.toFixed(2)} बनाम अपेक्षित INR ${totalExpected.toFixed(2)}, ` +
      `कुल कमी INR ${totalShortfall.toFixed(2)} (${underpaidCount} कम भुगतान वाली ट्रिप्स)। ` +
      `फेयरनेस स्कोर: ${fairnessScore}/100।`
    );
  }

  return (
    `Payout discrepancy detected for batch ${batchId} (${period}). ` +
    `Actual payout was INR ${totalPaid.toFixed(2)} vs expected INR ${totalExpected.toFixed(2)}, ` +
    `with total shortfall of INR ${totalShortfall.toFixed(2)} across ${underpaidCount} underpaid trips. ` +
    `Fairness score: ${fairnessScore}/100.`
  );
}

export function generateComplaintDraft(
  language: "en" | "hi" = "en",
  summary: AuditSummary,
  trips: AuditedTrip[] = [],
  uploadId?: string,
  week?: string
): string {
  const platform = String(summary?.platform ?? "Platform");
  const period = week ?? "Current Week";
  const batchId = uploadId ?? "BATCH";
  const totalPaid = Number(summary?.total_paid ?? 0) || 0;
  const totalExpected = Number(summary?.total_expected ?? 0) || 0;
  const totalShortfall = Number(summary?.total_shortfall ?? 0) || 0;
  const fairnessScore = Number(summary?.fairness_score ?? 100) || 0;
  const underpaidTrips = trips.filter((t) => t?.flag === "UNDERPAID");

  if (language === "hi") {
    return [
      `विषय: ${platform} (${period}) — भुगतान कमी शिकायत (${batchId})`,
      "",
      "नमस्ते सपोर्ट टीम,",
      "",
      `${generateComplaintText("hi", summary, trips, uploadId, week)}`,
      "",
      `कुल ट्रिप्स: ${trips.length} | कम भुगतान वाली ट्रिप्स: ${underpaidTrips.length} | फेयरनेस स्कोर: ${fairnessScore}/100।`,
      "कृपया ऑडिट किए गए रिकॉर्ड के अनुसार बकाया राशि का समायोजन करें।",
      "",
      "धन्यवाद।",
    ].join("\n");
  }

  return [
    `Subject: Payout Shortfall Dispute — ${platform} (${period}) [${batchId}]`,
    "",
    "Hello Support Team,",
    "",
    `${generateComplaintText("en", summary, trips, uploadId, week)}`,
    "",
    `Audited Trips: ${trips.length} | Underpaid Trips: ${underpaidTrips.length} | Expected: INR ${totalExpected.toFixed(2)} | Paid: INR ${totalPaid.toFixed(2)} | Shortfall: INR ${totalShortfall.toFixed(2)}.`,
    "Please review the trip-level audit log and credit the shortfall amount.",
    "",
    "Regards.",
  ].join("\n");
}

export function generateEvidenceFileContent(
  summary: AuditSummary,
  trips: AuditedTrip[] = [],
  uploadId?: string,
  week?: string
): string {
  const rows = [
    [
      "trip_code",
      "upload_id",
      "platform",
      "week",
      "trip_date",
      "distance_km",
      "duration_min",
      "paid_amount",
      "expected_amount",
      "shortfall",
      "fuel_cost",
      "net_earning",
      "flag",
    ].join(","),
    ...trips.map((trip: any, index: number) =>
      [
        trip?.trip_code ?? `TRIP-${index + 1}`,
        trip?.upload_id ?? uploadId ?? "",
        trip?.platform ?? summary?.platform ?? "",
        trip?.week ?? week ?? "",
        trip?.trip_date ?? trip?.date ?? "",
        Number(trip?.distance_km ?? 0) || 0,
        Number(trip?.duration_min ?? 0) || 0,
        Number(trip?.paid_amount ?? trip?.paid ?? 0) || 0,
        Number(trip?.expected_amount ?? trip?.expected ?? 0) || 0,
        Number(trip?.shortfall ?? 0) || 0,
        Number(trip?.fuel_cost ?? trip?.fuel ?? 0) || 0,
        Number(trip?.net_earning ?? trip?.net ?? 0) || 0,
        trip?.flag ?? "OK",
      ]
        .map((val) => `"${String(val).replace(/"/g, '""')}"`)
        .join(",")
    ),
  ];

  return rows.join("\n");
}

export function buildComplaintSyncPayload(
  language: "en" | "hi" = "en",
  summary: AuditSummary,
  trips: AuditedTrip[] = [],
  options: BuildComplaintSyncOptions = {}
): ComplaintSyncPayload {
  const platform = String(summary?.platform ?? "Swiggy");
  const prefix = platform.slice(0, 3).toUpperCase() || "TRK";
  const now = new Date();
  const dateStamp = now.toISOString().slice(0, 10).replace(/-/g, "");
  const uploadId =
    options.upload_id || options.m || `UPL-${prefix}-${dateStamp}-01`;
  const week = options.week || "Nov 26 - Nov 27, 2026";
  const totalShortfall = Number(
    Number(summary?.total_shortfall ?? 0).toFixed(2)
  );
  const fairnessScore = Number(summary?.fairness_score ?? 100) || 0;
  const complaintText =
    options.complaint_text ||
    generateComplaintText(language, summary, trips, uploadId, week);

  return {
    record_type: "complaint_batch",
    upload_id: uploadId,
    m: options.m || uploadId,
    platform,
    week,
    total_shortfall: totalShortfall,
    fairness_score: fairnessScore,
    language,
    complaint_text: complaintText,
    created_at: options.created_at || now.toISOString(),
  };
}
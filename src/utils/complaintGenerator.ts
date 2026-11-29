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
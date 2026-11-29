import { SAVE_WEBHOOK_URL, type PlatformKey } from "../config";
import type { AuditSummary, AuditedTrip } from "../types";
import { buildComplaintSyncPayload } from "./complaintGenerator";

export interface LogAuditedTripsParams {
  platform: PlatformKey | string;
  week?: string;
  uploadId?: string;
  trips: any[];
  summary?: AuditSummary;
  language?: "en" | "hi";
  complaintText?: string;
}

export async function logAuditedTripsToSheet({
  platform,
  week = "Nov 26 - Nov 27, 2026",
  uploadId,
  trips,
  summary,
  language = "en",
  complaintText,
}: LogAuditedTripsParams): Promise<void> {
  if (!SAVE_WEBHOOK_URL || !Array.isArray(trips) || trips.length === 0) {
    return;
  }

  const resolvedPlatform = ((String(platform || "Swiggy").trim() || "Swiggy") as PlatformKey);
  const prefix = String(resolvedPlatform).slice(0, 3).toUpperCase() || "TRK";
  const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const batchUploadId = uploadId || `UPL-${prefix}-${dateStamp}-01`;

  // 1. Log individual trips to the Trips sheet
  const tripRequests = trips.map((trip: any, index: number) =>
    fetch(SAVE_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({
        record_type: "trip",
        upload_id: trip?.upload_id ?? batchUploadId,
        platform: trip?.platform ?? resolvedPlatform,
        week: trip?.week ?? week,
        trip_date:
          trip?.trip_date ?? trip?.date ?? new Date().toISOString().slice(0, 10),
        trip_hour: Number(trip?.trip_hour ?? 0) || 0,
        distance_km: Number(trip?.distance_km ?? 0) || 0,
        duration_min: Number(trip?.duration_min ?? 0) || 0,
        paid_amount: Number(trip?.paid_amount ?? trip?.paid ?? 0) || 0,
        expected_amount:
          Number(trip?.expected_amount ?? trip?.expected ?? 0) || 0,
        shortfall: Number(trip?.shortfall ?? 0) || 0,
        flag: String(trip?.flag ?? "OK"),
        fuel_cost: Number(trip?.fuel_cost ?? trip?.fuel ?? 0) || 0,
        net_earning: Number(trip?.net_earning ?? trip?.net ?? 0) || 0,
        trip_code: trip?.trip_code ?? `TRIP-${index + 1}`,
      }),
    })
  );

  // 2. Build one aggregated batch payload for the Complaints sheet
  const totalExpected =
    summary?.total_expected ??
    trips.reduce(
      (sum: number, t: any) =>
        sum + (Number(t?.expected_amount ?? t?.expected ?? 0) || 0),
      0
    );
  const totalPaid =
    summary?.total_paid ??
    trips.reduce(
      (sum: number, t: any) =>
        sum + (Number(t?.paid_amount ?? t?.paid ?? 0) || 0),
      0
    );
  const totalShortfall =
    summary?.total_shortfall ??
    trips.reduce(
      (sum: number, t: any) => sum + (Number(t?.shortfall ?? 0) || 0),
      0
    );
  const fairnessScore =
    summary?.fairness_score ??
    (totalExpected > 0
      ? Math.max(0, Math.min(100, Math.round((totalPaid / totalExpected) * 100)))
      : 100);

  const fallbackSummary: AuditSummary =
    summary ??
    ({
      platform: resolvedPlatform,
      rate_card: { base: 20, perKm: 7, perMin: 0.5, flag: 0 },
      trip_count: trips.length,
      underpaid_count: trips.filter((t: any) => t?.flag === "UNDERPAID").length,
      ok_count: trips.filter((t: any) => t?.flag !== "UNDERPAID").length,
      total_paid: totalPaid,
      total_expected: totalExpected,
      total_shortfall: totalShortfall,
      total_fuel: trips.reduce(
        (sum: number, t: any) =>
          sum + (Number(t?.fuel_cost ?? t?.fuel ?? 0) || 0),
        0
      ),
      total_net: trips.reduce(
        (sum: number, t: any) =>
          sum + (Number(t?.net_earning ?? t?.net ?? 0) || 0),
        0
      ),
      avg_net_per_hour: 0,
      fairness_score: fairnessScore,
      fuel_price: 100,
      mileage: 40,
    } as unknown as AuditSummary);

  const complaintPayload = buildComplaintSyncPayload(
    language,
    {
      ...fallbackSummary,
      platform: resolvedPlatform,
      total_expected: totalExpected,
      total_paid: totalPaid,
      total_shortfall: totalShortfall,
      fairness_score: fairnessScore,
    },
    trips as AuditedTrip[],
    {
      record_type: "complaint_batch",
      upload_id: batchUploadId,
      m: batchUploadId,
      week,
      ...(complaintText ? { complaint_text: complaintText } : {}),
    }
  );

  const complaintRequest = fetch(SAVE_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=UTF-8" },
    body: JSON.stringify(complaintPayload),
  });

  await Promise.allSettled([...tripRequests, complaintRequest]);
}
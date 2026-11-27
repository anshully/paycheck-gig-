import { SAVE_WEBHOOK_URL, type PlatformKey } from "../config";

export interface LogAuditedTripsParams {
  platform: PlatformKey | string;
  week?: string;
  uploadId?: string;
  trips: any[];
}

export async function logAuditedTripsToSheet({
  platform,
  week = "Nov 26 - Nov 27, 2026",
  uploadId,
  trips,
}: LogAuditedTripsParams): Promise<void> {
  if (!SAVE_WEBHOOK_URL || !Array.isArray(trips) || trips.length === 0) {
    return;
  }

  const cleanPlatform = String(platform || "Swiggy").trim();
  const prefix = cleanPlatform.slice(0, 3).toUpperCase() || "TRK";
  const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const batchUploadId = uploadId || `UPL-${prefix}-${dateStamp}-01`;

  const requests = trips.map((trip: any, index: number) =>
    fetch(SAVE_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        upload_id: trip?.upload_id ?? batchUploadId,
        platform: trip?.platform ?? cleanPlatform,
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

  await Promise.allSettled(requests);
}
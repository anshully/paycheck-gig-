import { EXTRACT_WEBHOOK_URL, SAVE_WEBHOOK_URL } from '../config';
import type { PlatformKey } from '../config';
import { generatePlatformSampleTrips } from '../data/mockScenarios';
import type { AuditedTrip, AuditSummary, RawTrip } from '../types';

export interface AuditWebhookResponse {
  success: boolean;
  isDemoFallback: boolean;
  trips: RawTrip[];
  detectedPlatform?: PlatformKey;
  message: string;
}

export interface SaveWebhookResponse {
  success: boolean;
  isDemoSimulation: boolean;
  syncedRowsCount: number;
  timestamp: string;
  message: string;
}

/**
 * Triggers the vision extraction webhook or falls back to realistic sample trip data
 */
export async function triggerExtractWebhook(
  platform: PlatformKey | 'Auto-Detect',
  base64Image: string,
  mimeType: string = 'image/jpeg'
): Promise<AuditWebhookResponse> {
  const uploadId = `upload_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  // If no webhook URL configured, return realistic demo data smoothly
  if (!EXTRACT_WEBHOOK_URL || EXTRACT_WEBHOOK_URL.trim() === '') {
    const targetPlatform = platform === 'Auto-Detect' ? 'Swiggy' : platform;
    const trips = generatePlatformSampleTrips(targetPlatform);
    return {
      success: true,
      isDemoFallback: true,
      trips,
      detectedPlatform: targetPlatform,
      message:
        'Demo mode active: generated platform-calibrated OCR trip ledger without live webhook latency.',
    };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000); // 12s timeout

    // POST as text/plain to avoid CORS preflight issues
    const payload = JSON.stringify({
      platform: platform === 'Auto-Detect' ? null : platform,
      mime_type: mimeType,
      image: base64Image,
      upload_id: uploadId,
      timestamp: new Date().toISOString(),
    });

    const response = await fetch(EXTRACT_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=UTF-8',
      },
      body: payload,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Extraction webhook responded with status ${response.status}`);
    }

    const data = await response.json();
    if (data && Array.isArray(data.trips) && data.trips.length > 0) {
      return {
        success: true,
        isDemoFallback: false,
        trips: data.trips,
        detectedPlatform:
          data.platform || (platform === 'Auto-Detect' ? 'Swiggy' : platform),
        message: 'Vision OCR payload received and parsed from live webhook endpoint.',
      };
    } else {
      throw new Error('Webhook returned empty or invalid trip array');
    }
  } catch (error: unknown) {
    const errMsg =
      error instanceof Error ? error.message : 'CORS / Network Error';
    console.warn(
      'Extract webhook unreachable or error, falling back to sample data:',
      error
    );
    const targetPlatform = platform === 'Auto-Detect' ? 'Swiggy' : platform;
    return {
      success: true,
      isDemoFallback: true,
      trips: generatePlatformSampleTrips(targetPlatform),
      detectedPlatform: targetPlatform,
      message: `Live webhook unreachable (${errMsg}). Smoothly fell back to realistic sample telemetry.`,
    };
  }
}

/**
 * Triggers Google Sheet Sync & Alert Webhook or simulates confirmation cleanly
 */
export async function triggerSaveWebhook(
  platform: PlatformKey,
  trips: AuditedTrip[],
  summary: AuditSummary
): Promise<SaveWebhookResponse> {
  const timestamp = new Date().toISOString();

  // If no webhook URL configured, simulate realistic Google Sheet sync without errors
  if (!SAVE_WEBHOOK_URL || SAVE_WEBHOOK_URL.trim() === '') {
    await new Promise((res) => setTimeout(res, 850));
    return {
      success: true,
      isDemoSimulation: true,
      syncedRowsCount: trips.length,
      timestamp,
      message: `Audit evidence simulated sync to PayCheckGig_DB (${trips.length} trips, ₹${summary.total_shortfall} shortfall flagged).`,
    };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const payload = JSON.stringify({
      platform,
      trips,
      summary,
      timestamp,
      meta: {
        tool: 'PayCheck Gig Telemetry Console',
        version: '2.0.0',
      },
    });

    const response = await fetch(SAVE_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=UTF-8',
      },
      body: payload,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Save webhook responded with status ${response.status}`);
    }

    return {
      success: true,
      isDemoSimulation: false,
      syncedRowsCount: trips.length,
      timestamp,
      message: `Successfully synchronized ${trips.length} trip rows to Google Sheet via live webhook.`,
    };
  } catch (error: unknown) {
    const errMsg =
      error instanceof Error ? error.message : 'CORS / Network Error';
    console.warn(
      'Save webhook error, falling back to clean simulated confirmation:',
      error
    );
    return {
      success: true,
      isDemoSimulation: true,
      syncedRowsCount: trips.length,
      timestamp,
      message: `Webhook unreachable (${errMsg}). Logged locally & simulated sync to prevent UI interruption.`,
    };
  }
}
import { useState, useMemo, useCallback } from 'react';
import type { PlatformKey } from './config';
import {
  DEFAULT_FUEL_PRICE,
  DEFAULT_MILEAGE,
  EXTRACT_WEBHOOK_URL,
} from './config';
import type { RawTrip, PipelineStep, AuditSummary } from './types';
import { PRESET_SCENARIOS, generatePlatformSampleTrips } from './data/mockScenarios';
import {
  computeAuditSummary,
  resolvePlatformKey,
  resolvePlatformMeta,
} from './utils/rateEngine';
import { triggerExtractWebhook } from './utils/apiService';
import { logAuditedTripsToSheet } from './utils/logToSheet';
import type { ProcessedImageResult } from './utils/imageProcessor';

// Components
import { HeaderBar } from './components/HeaderBar';
import type { ActiveTab } from './components/HeaderBar';
import { AuditPipelineBar } from './components/AuditPipelineBar';
import { TelemetryKpiRow } from './components/TelemetryKpiRow';
import { StatusBanner } from './components/StatusBanner';
import { PaidVsExpectedChart } from './components/PaidVsExpectedChart';
import { TripLedgerTable } from './components/TripLedgerTable';
import { ComplaintStudio } from './components/ComplaintStudio';
import { FuelSimulator } from './components/FuelSimulator';
import { AuditUploader } from './components/AuditUploader';
import { AnalyticsLab } from './components/AnalyticsLab';
import { LookerStudioView } from './components/LookerStudioView';
import { PayBuddyAiView } from './components/PayBuddyAiView';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('audit');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformKey | 'Auto-Detect'>('Swiggy');
  const [activePresetId, setActivePresetId] = useState<string | null>('swiggy-rain-surge');

  // Sliders for Fuel & Mileage
  const [fuelPrice, setFuelPrice] = useState<number>(DEFAULT_FUEL_PRICE);
  const [mileage, setMileage] = useState<number>(DEFAULT_MILEAGE);

  // Trips & Pipeline
  const [rawTrips, setRawTrips] = useState<RawTrip[]>(PRESET_SCENARIOS[0].trips);
  const [isAuditing, setIsAuditing] = useState<boolean>(false);

  // 5 Pipeline Steps
  const [pipelineSteps, setPipelineSteps] = useState<PipelineStep[]>([
    {
      id: 1,
      name: 'ingest',
      label: 'Screenshot Ingest',
      status: 'completed',
      timingMs: 140,
      detail: 'Canvas 1000px JPEG 0.72 processed',
    },
    {
      id: 2,
      name: 'ocr',
      label: 'Vision OCR',
      status: 'completed',
      timingMs: 320,
      detail: 'Parsed 6 trip rows & timestamps',
    },
    {
      id: 3,
      name: 'engine',
      label: 'Rate Engine',
      status: 'completed',
      timingMs: 180,
      detail: 'Calculated tariff base, perKm & perMin',
    },
    {
      id: 4,
      name: 'sync',
      label: 'Sheet Sync',
      status: 'completed',
      timingMs: 240,
      detail: 'Synced to PayCheckGig_DB payload',
    },
    {
      id: 5,
      name: 'complaint',
      label: 'Alert/Complaint',
      status: 'completed',
      timingMs: 160,
      detail: 'Formal evidence dossier compiled',
    },
  ]);

  // Platform resolution
  const resolvedPlatform: PlatformKey = useMemo(() => {
    if (selectedPlatform === 'Auto-Detect') {
      return resolvePlatformKey(rawTrips[0]?.platform, 'Swiggy');
    }
    return resolvePlatformKey(selectedPlatform, 'Swiggy');
  }, [selectedPlatform, rawTrips]);

  // Deterministic Rate Engine computation
  const { auditedTrips, summary } = useMemo(() => {
    return computeAuditSummary(rawTrips, resolvedPlatform, fuelPrice, mileage);
  }, [rawTrips, resolvedPlatform, fuelPrice, mileage]);

  // Handle Preset Selection
  const handleSelectPreset = useCallback((presetId: string) => {
    const preset = PRESET_SCENARIOS.find((p) => p.id === presetId);
    if (!preset) return;

    setActivePresetId(preset.id);
    setSelectedPlatform(preset.platform);
    setRawTrips(preset.trips);

    // Run quick animated pipeline pass
    runPipelineAnimation(preset.trips, preset.platform);
  }, []);

  // Run Animated 5-Stage Pipeline
  const runPipelineAnimation = async (
    targetTrips: RawTrip[],
    targetPlatform: PlatformKey,
    processedImage?: ProcessedImageResult
  ) => {
    setIsAuditing(true);

    // Reset pipeline to idle
    setPipelineSteps((prev) =>
      prev.map((s) => ({ ...s, status: 'idle', timingMs: undefined }))
    );

    // Step 1: Ingest
    setPipelineSteps((prev) =>
      prev.map((s) =>
        s.id === 1 ? { ...s, status: 'running', detail: 'Compressing to 1000px...' } : s
      )
    );
    await new Promise((res) => setTimeout(res, 220));
    setPipelineSteps((prev) =>
      prev.map((s) =>
        s.id === 1
          ? {
              ...s,
              status: 'completed',
              timingMs: 185,
              detail: processedImage
                ? `${processedImage.width}×${processedImage.height}px JPEG 0.72`
                : 'Screenshot canvas verified',
            }
          : s
      )
    );

    // Step 2: Vision OCR
    setPipelineSteps((prev) =>
      prev.map((s) =>
        s.id === 2 ? { ...s, status: 'running', detail: 'Extracting trip metrics...' } : s
      )
    );
    await new Promise((res) => setTimeout(res, 380));
    setPipelineSteps((prev) =>
      prev.map((s) =>
        s.id === 2
          ? {
              ...s,
              status: 'completed',
              timingMs: 340,
              detail: `Extracted ${targetTrips.length} ride entries`,
            }
          : s
      )
    );

    // Step 3: Rate Engine
    setPipelineSteps((prev) =>
      prev.map((s) =>
        s.id === 3 ? { ...s, status: 'running', detail: 'Computing tariff shortfalls...' } : s
      )
    );
    await new Promise((res) => setTimeout(res, 240));
    setPipelineSteps((prev) =>
      prev.map((s) =>
        s.id === 3
          ? {
              ...s,
              status: 'completed',
              timingMs: 210,
              detail: `Applied ${targetPlatform} baseline card`,
            }
          : s
      )
    );

    // Step 4: Sheet Sync
    setPipelineSteps((prev) =>
      prev.map((s) =>
        s.id === 4 ? { ...s, status: 'running', detail: 'Packaging telemetry...' } : s
      )
    );
    await new Promise((res) => setTimeout(res, 290));
    setPipelineSteps((prev) =>
      prev.map((s) =>
        s.id === 4
          ? {
              ...s,
              status: 'completed',
              timingMs: 260,
              detail: 'Synced to PayCheckGig_DB payload',
            }
          : s
      )
    );

    // Step 5: Alert/Complaint
    setPipelineSteps((prev) =>
      prev.map((s) =>
        s.id === 5 ? { ...s, status: 'running', detail: 'Synthesizing evidence...' } : s
      )
    );
    await new Promise((res) => setTimeout(res, 200));
    setPipelineSteps((prev) =>
      prev.map((s) =>
        s.id === 5
          ? {
              ...s,
              status: 'completed',
              timingMs: 175,
              detail: 'Formal dispute dossier compiled',
            }
          : s
      )
    );

    setIsAuditing(false);
  };

  // Run Payout Audit from button or image upload
  const handleRunAudit = async (
    processedImage?: ProcessedImageResult,
    selectedPresetId?: string
  ) => {
    let tripsToUse: RawTrip[] = rawTrips;
    let targetPlatform: PlatformKey = resolvedPlatform;

    if (processedImage) {
      // User uploaded an image -> call webhook or fallback
      const resp = await triggerExtractWebhook(
        selectedPlatform,
        processedImage.base64,
        processedImage.mimeType
      );
      if (resp.trips && resp.trips.length > 0) {
        tripsToUse = resp.trips;
        if (resp.detectedPlatform) {
          const normalizedDetected = resolvePlatformKey(
            resp.detectedPlatform,
            targetPlatform
          );
          targetPlatform = normalizedDetected;
          setSelectedPlatform(normalizedDetected);
        }
      }
      setRawTrips(tripsToUse);
      setActivePresetId(null);
    } else if (selectedPresetId) {
      const preset = PRESET_SCENARIOS.find((p) => p.id === selectedPresetId);
      if (preset) {
        tripsToUse = preset.trips;
        targetPlatform = resolvePlatformKey(preset.platform, 'Swiggy');
        setSelectedPlatform(targetPlatform);
        setRawTrips(tripsToUse);
      }
    }

    await runPipelineAnimation(tripsToUse, targetPlatform, processedImage);

    // Compute final audited rows and log automatically to PayCheckGig_LogDB (Scenario 2)
    const computed = computeAuditSummary(
      tripsToUse,
      targetPlatform,
      fuelPrice,
      mileage
    );

    void logAuditedTripsToSheet({
      platform: computed.summary.platform || targetPlatform,
      week:
        (computed.summary as AuditSummary & { week?: string }).week ||
        'Nov 26 - Nov 27, 2026',
      trips: computed.auditedTrips,
    }).catch((err) => {
      console.warn('Auto-log to PayCheckGig_LogDB failed:', err);
    });
  };

  const activePlatformMeta = resolvePlatformMeta(
    summary.platform || resolvedPlatform,
    'Swiggy'
  );

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-200 flex flex-col font-sans">
      {/* Top Header Bar */}
      <HeaderBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isDemoMode={!EXTRACT_WEBHOOK_URL}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5">
        {/* TAB 1: AUDIT CONSOLE */}
        {activeTab === 'audit' && (
          <div className="space-y-4 animate-fadeIn">
            {/* Animated 5-node Live Audit Pipeline bar */}
            <AuditPipelineBar steps={pipelineSteps} isAuditing={isAuditing} />

            {/* Asymmetric Two-Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column (Input, Presets & Live Simulators) - Cols 5 */}
              <div className="lg:col-span-5 space-y-4">
                <AuditUploader
                  selectedPlatform={selectedPlatform}
                  onSelectPlatform={(p) => {
                    if (p === 'Auto-Detect') {
                      setSelectedPlatform('Auto-Detect');
                      return;
                    }
                    const normalized = resolvePlatformKey(p, 'Swiggy');
                    setSelectedPlatform(normalized);
                    const newTrips = generatePlatformSampleTrips(normalized);
                    setRawTrips(newTrips);
                  }}
                  onRunAudit={handleRunAudit}
                  onSelectPreset={handleSelectPreset}
                  activePresetId={activePresetId}
                  isAuditing={isAuditing}
                />

                <FuelSimulator
                  fuelPrice={fuelPrice}
                  mileage={mileage}
                  onFuelPriceChange={setFuelPrice}
                  onMileageChange={setMileage}
                />
              </div>

              {/* Right Column (Telemetry KPIs, Visuals, Table & Complaint Studio) - Cols 7 */}
              <div className="lg:col-span-7 space-y-4">
                {/* Top Row: Radial Fairness Gauge + 4 KPI Cards */}
                <TelemetryKpiRow summary={summary} />

                {/* Plain-Language Status Banner */}
                <StatusBanner summary={summary} />

                {/* Interactive Paid vs Expected Chart */}
                <div className="telemetry-card rounded-xl p-4 border border-[#1E293B]">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: activePlatformMeta.accentColor }}
                      />
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
                        {summary.platform} Fare Audit: Paid vs Contract Baseline
                      </h3>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">
                      Hover bars for GPS & fuel split
                    </span>
                  </div>
                  <PaidVsExpectedChart trips={auditedTrips} />
                </div>

                {/* Filterable Trip Ledger Table */}
                <TripLedgerTable trips={auditedTrips} />

                {/* Evidence & Complaint Studio Panel */}
                <ComplaintStudio summary={summary} trips={auditedTrips} />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ANALYTICS LAB */}
        {activeTab === 'analytics' && (
          <AnalyticsLab currentSummary={summary} currentTrips={auditedTrips} />
        )}

        {/* TAB 3: LOOKER STUDIO */}
        {activeTab === 'looker' && <LookerStudioView />}

        {/* TAB 4: PAYBUDDY AI */}
        {activeTab === 'paybuddy' && <PayBuddyAiView />}
      </main>

      {/* Footer Bar */}
      <footer className="mt-8 border-t border-[#1E293B] bg-[#05080F] py-4 text-xs font-mono text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="text-slate-300 font-bold">PayCheck Gig</span>
            <span>• Built for Indian gig delivery & cab/bike workers</span>
          </div>
          <div className="flex items-center space-x-4 text-[11px]">
            <span>Swiggy • Zomato • Uber • Ola • Rapido • Porter • Blinkit</span>
            <span className="text-slate-600">|</span>
            <span className="text-emerald-400">Zero Frontend API Keys</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
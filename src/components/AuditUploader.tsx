import React, { useState, useRef } from 'react';
import { PLATFORM_METAS, type PlatformKey } from '../config';
import { PRESET_SCENARIOS } from '../data/mockScenarios';
import { processScreenshotImage, type ProcessedImageResult } from '../utils/imageProcessor';
import {
  UploadCloud,
  FileImage,
  Sparkles,
  Play,
  AlertCircle,
  X,
  Layers,
} from 'lucide-react';

interface AuditUploaderProps {
  selectedPlatform: PlatformKey | 'Auto-Detect';
  onSelectPlatform: (platform: PlatformKey | 'Auto-Detect') => void;
  onRunAudit: (processedImage?: ProcessedImageResult, selectedPresetId?: string) => void;
  onSelectPreset: (presetId: string) => void;
  activePresetId?: string | null;
  isAuditing: boolean;
}

export const AuditUploader: React.FC<AuditUploaderProps> = ({
  selectedPlatform,
  onSelectPlatform,
  onRunAudit,
  onSelectPreset,
  activePresetId,
  isAuditing,
}) => {
  const [dragOver, setDragOver] = useState(false);
  const [processedImage, setProcessedImage] = useState<ProcessedImageResult | null>(null);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const platforms: (PlatformKey | 'Auto-Detect')[] = [
    'Auto-Detect',
    'Swiggy',
    'Zomato',
    'Uber',
    'Ola',
    'Rapido',
    'Porter',
  ];

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please upload a valid image file (PNG, JPG, WebP screenshot)');
      return;
    }

    setErrorMessage(null);
    setIsProcessingFile(true);
    try {
      const result = await processScreenshotImage(file);
      setProcessedImage(result);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to process screenshot image');
    } finally {
      setIsProcessingFile(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const clearImage = () => {
    setProcessedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getPlatformChipStyle = (p: PlatformKey | 'Auto-Detect') => {
    const isSelected = selectedPlatform === p;
    if (p === 'Auto-Detect') {
      return isSelected
        ? 'bg-gradient-to-r from-sky-500/20 to-indigo-500/20 text-sky-300 border-sky-400 shadow-sm shadow-sky-500/20'
        : 'bg-[#0A0F1D] text-slate-400 hover:text-slate-200 border-[#1E293B]';
    }

    if (isSelected) {
      return `border text-white shadow-sm font-semibold`}
    return 'bg-[#0A0F1D] text-slate-400 hover:text-slate-200 border-[#1E293B]';
  };

  return (
    <div className="space-y-4">
      {/* Platform Selector Chips */}
      <div className="telemetry-card rounded-xl p-3.5 border border-[#1E293B]">
        <div className="flex items-center justify-between mb-2">
          <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
            <Layers className="w-3.5 h-3.5 text-sky-400" />
            <span>Platform Tariff Card</span>
          </label>
          <span className="text-[10px] font-mono text-slate-500">
            {selectedPlatform === 'Auto-Detect'
              ? 'Multi-platform AI mode'
              : PLATFORM_METAS[selectedPlatform].badgeText}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {platforms.map((p) => {
            const isSelected = selectedPlatform === p;
            let customStyle = {};
            if (isSelected && p !== 'Auto-Detect') {
              const meta = PLATFORM_METAS[p];
              customStyle = {
                borderColor: meta.accentColor,
                backgroundColor: meta.accentBg,
                color: '#FFFFFF',
                boxShadow: `0 0 12px ${meta.glowColor}`,
              };
            }

            return (
              <button
                key={p}
                type="button"
                onClick={() => onSelectPlatform(p)}
                style={customStyle}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all border ${
                  p === 'Auto-Detect'
                    ? getPlatformChipStyle(p)
                    : isSelected
                    ? 'font-bold'
                    : 'bg-[#0A0F1D] text-slate-400 hover:text-slate-200 border-[#1E293B]'
                }`}
              >
                {p === 'Auto-Detect' ? (
                  <span className="flex items-center space-x-1">
                    <Sparkles className="w-3 h-3 text-sky-400" />
                    <span>Auto-Detect</span>
                  </span>
                ) : (
                  p
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Screenshot Ingestion Area */}
      <div className="telemetry-card rounded-xl p-4 border border-[#1E293B]">
        <div className="flex items-center justify-between mb-2.5">
          <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
            <UploadCloud className="w-3.5 h-3.5 text-sky-400" />
            <span>Payout Screenshot Ingestion</span>
          </label>
          <span className="text-[10px] font-mono text-slate-500">
            Canvas 1000px Auto-Resize
          </span>
        </div>

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />

        {/* Drag & Drop Zone */}
        {!processedImage ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
              dragOver
                ? 'border-sky-400 bg-sky-950/20'
                : 'border-[#1E293B] hover:border-slate-600 bg-[#070B14]'
            }`}
          >
            <div className="flex flex-col items-center justify-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-sky-950/40 border border-sky-800/40 flex items-center justify-center text-sky-400">
                <FileImage className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-mono font-medium text-slate-200">
                  Drop Swiggy/Uber/Zomato payout receipt screenshot
                </p>
                <p className="text-[10px] font-mono text-slate-500 mt-0.5">
                  or click to browse • Auto client-side compression to JPEG 0.72
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Thumbnail preview state */
          <div className="bg-[#070B14] border border-[#1E293B] rounded-xl p-3 relative">
            <div className="flex items-center space-x-3">
              <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-[#1E293B] bg-slate-900 shrink-0">
                <img
                  src={processedImage.dataUrl}
                  alt="Screenshot preview"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0 font-mono text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200 truncate">
                    {processedImage.fileName}
                  </span>
                  <button
                    type="button"
                    onClick={clearImage}
                    className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  Scaled: {processedImage.width}×{processedImage.height}px
                </div>
                <div className="text-[10px] text-emerald-400 font-semibold mt-0.5">
                  Compressed: {(processedImage.compressedSize / 1024).toFixed(1)} KB (
                  {Math.round((1 - processedImage.compressedSize / processedImage.originalSize) * 100)}%
                  smaller)
                </div>
              </div>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="mt-2 text-[11px] font-mono text-rose-400 flex items-center space-x-1">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Primary CTA: Run Payout Audit */}
        <button
          type="button"
          disabled={isAuditing || isProcessingFile}
          onClick={() => onRunAudit(processedImage || undefined, activePresetId || undefined)}
          className="w-full mt-3.5 py-2.5 px-4 rounded-xl font-mono text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-sky-500 via-indigo-500 to-emerald-500 hover:from-sky-400 hover:via-indigo-400 hover:to-emerald-400 text-white shadow-lg shadow-sky-950/50 flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
        >
          {isAuditing ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Executing Live Telemetry Audit...</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Run Payout Audit</span>
            </>
          )}
        </button>
      </div>

      {/* 1-Click Live Demo Scenarios */}
      <div className="telemetry-card rounded-xl p-3.5 border border-[#1E293B]">
        <div className="flex items-center justify-between mb-2">
          <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>1-Click Live Demo Scenarios</span>
          </label>
          <span className="text-[10px] font-mono text-slate-500">Instant Test</span>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {PRESET_SCENARIOS.map((preset) => {
            const isActive = activePresetId === preset.id;
            const meta = PLATFORM_METAS[preset.platform];

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset.id)}
                className={`p-2.5 rounded-lg text-left transition-all border flex flex-col justify-between ${
                  isActive
                    ? 'bg-[#141E34] border-sky-400 ring-1 ring-sky-500/30'
                    : 'bg-[#0A0F1D] border-[#1E293B] hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1.5">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: meta.accentColor }}
                    />
                    <span className="text-xs font-mono font-bold text-slate-200">
                      {preset.name}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                      preset.expectedShortfall === '₹0.00'
                        ? 'text-emerald-400 bg-emerald-950/40 border border-emerald-500/30'
                        : 'text-rose-400 bg-rose-950/40 border border-rose-500/30'
                    }`}
                  >
                    Shortfall: {preset.expectedShortfall}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                  {preset.tagline}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

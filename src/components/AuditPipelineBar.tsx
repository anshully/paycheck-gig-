import React from 'react';
import { Camera, Eye, Cpu, Database, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import type { PipelineStep } from '../types';

interface AuditPipelineBarProps {
  steps: PipelineStep[];
  isAuditing: boolean;
  onReset?: () => void;
}

export const AuditPipelineBar: React.FC<AuditPipelineBarProps> = ({
  steps,
  isAuditing,
}) => {
  const getIcon = (stepId: number, status: PipelineStep['status']) => {
    if (status === 'running') {
      return <Loader2 className="w-4 h-4 text-sky-400 animate-spin" />;
    }
    if (status === 'completed') {
      return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
    }

    switch (stepId) {
      case 1:
        return <Camera className="w-4 h-4 text-slate-400 group-hover:text-slate-200" />;
      case 2:
        return <Eye className="w-4 h-4 text-slate-400 group-hover:text-slate-200" />;
      case 3:
        return <Cpu className="w-4 h-4 text-slate-400 group-hover:text-slate-200" />;
      case 4:
        return <Database className="w-4 h-4 text-slate-400 group-hover:text-slate-200" />;
      case 5:
        return <AlertCircle className="w-4 h-4 text-slate-400 group-hover:text-slate-200" />;
      default:
        return <Cpu className="w-4 h-4 text-slate-400" />;
    }
  };

  const completedCount = steps.filter((s) => s.status === 'completed').length;
  const progressPercent = Math.round((completedCount / steps.length) * 100);

  return (
    <div className="w-full bg-[#0E1525] border border-[#1E293B] rounded-xl p-3.5 mb-5 shadow-lg relative overflow-hidden">
      {/* Top subtle pipeline header */}
      <div className="flex items-center justify-between mb-3 text-xs">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
          <span className="font-mono text-slate-300 font-semibold tracking-wider uppercase text-[11px]">
            Live Audit Pipeline
          </span>
          <span className="text-[10px] text-slate-500 font-mono">
            {isAuditing ? '• IN PROGRESS' : completedCount === 5 ? '• BATCH AUDITED' : '• STANDBY'}
          </span>
        </div>
        <div className="flex items-center space-x-2 font-mono text-[11px] text-slate-400">
          <span>PIPELINE PROGRESS</span>
          <span className="font-bold text-sky-400 tabular-nums">{progressPercent}%</span>
        </div>
      </div>

      {/* Five Nodes with Connecting Lines */}
      <div className="relative">
        {/* Continuous Connecting Line Background */}
        <div className="absolute top-5 left-6 right-6 h-0.5 bg-[#1E293B] -z-0" />
        {/* Animated Fill Line */}
        <div
          className="absolute top-5 left-6 h-0.5 bg-gradient-to-r from-sky-500 via-emerald-500 to-amber-500 transition-all duration-500 -z-0"
          style={{
            width: `calc(${Math.min(100, (completedCount / (steps.length - 1)) * 100)}% - 12px)`,
          }}
        />

        <div className="grid grid-cols-5 gap-2 relative z-10">
          {steps.map((step, idx) => {
            const isCompleted = step.status === 'completed';
            const isRunning = step.status === 'running';
            const isIdle = step.status === 'idle';

            return (
              <div
                key={step.id}
                className="flex flex-col items-center text-center group transition-all duration-200"
              >
                {/* Node Circle */}
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-300 relative ${
                    isRunning
                      ? 'bg-sky-950/80 border-sky-400 ring-4 ring-sky-500/20 shadow-lg shadow-sky-500/30'
                      : isCompleted
                      ? 'bg-emerald-950/70 border-emerald-500 shadow-sm shadow-emerald-500/20'
                      : 'bg-[#0A0F1D] border-[#1E293B]'
                  }`}
                >
                  {getIcon(step.id, step.status)}

                  {/* Pulsing halo ring when running */}
                  {isRunning && (
                    <span className="absolute -inset-1 rounded-full border border-sky-400/50 animate-ping opacity-60" />
                  )}
                </div>

                {/* Step Name & Timing */}
                <div className="mt-2 flex flex-col items-center max-w-[110px]">
                  <span
                    className={`text-[11px] font-semibold leading-tight tracking-tight ${
                      isRunning
                        ? 'text-sky-300 font-bold'
                        : isCompleted
                        ? 'text-slate-200'
                        : 'text-slate-500'
                    }`}
                  >
                    {step.label}
                  </span>

                  {step.timingMs !== undefined && step.timingMs > 0 && (
                    <span className="text-[10px] font-mono text-emerald-400 font-medium tabular-nums mt-0.5">
                      {step.timingMs}ms
                    </span>
                  )}

                  {isRunning && (
                    <span className="text-[10px] font-mono text-sky-400 animate-pulse mt-0.5">
                      processing...
                    </span>
                  )}

                  {isIdle && (
                    <span className="text-[9px] font-mono text-slate-600 mt-0.5 uppercase tracking-wide">
                      Node {idx + 1}
                    </span>
                  )}
                </div>

                {/* Micro tooltip detail on hover */}
                {step.detail && (
                  <div className="hidden md:block text-[9px] text-slate-400 mt-1 line-clamp-1 max-w-[115px] font-mono opacity-70">
                    {step.detail}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

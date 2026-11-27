import React, { useEffect, useState } from 'react';

interface RadialFairnessGaugeProps {
  score: number; // 0 - 100
  size?: number;
  strokeWidth?: number;
}

export const RadialFairnessGauge: React.FC<RadialFairnessGaugeProps> = ({
  score,
  size = 140,
  strokeWidth = 10,
}) => {
  const [displayScore, setDisplayScore] = useState(0);

  // Smooth numeric counter animation
  useEffect(() => {
    let start = displayScore;
    const end = Math.max(0, Math.min(100, Math.round(score)));
    if (start === end) return;

    const duration = 650; // ms
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutCubic
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(start + (end - start) * ease);
      setDisplayScore(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    const animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [score]);

  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  // Arc angle spans 260 degrees (leaving an opening at the bottom)
  const arcLength = circumference * 0.76;
  const strokeDashoffset = arcLength - (arcLength * displayScore) / 100;

  // Color interpolation based on score
  let color = '#F43F5E'; // Crimson (< 75)
  let statusText = 'DEFICIT ALERT';
  let glowColor = 'rgba(244, 63, 94, 0.4)';

  if (displayScore >= 90) {
    color = '#10B981'; // Emerald (>= 90)
    statusText = 'HIGH FAIRNESS';
    glowColor = 'rgba(16, 185, 129, 0.4)';
  } else if (displayScore >= 75) {
    color = '#F59E0B'; // Amber (75 - 89)
    statusText = 'MODERATE GAP';
    glowColor = 'rgba(245, 158, 11, 0.4)';
  }

  const center = size / 2;

  return (
    <div className="flex flex-col items-center justify-center p-3 relative">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          className="transform -rotate-90 origin-center"
          aria-label={`Fairness score gauge: ${displayScore} out of 100`}
        >
          {/* Subtle Outer Glow Filter */}
          <defs>
            <filter id={`glow-${size}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor={color} floodOpacity="0.45" />
            </filter>
            <linearGradient id="trackGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1E293B" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.8" />
            </linearGradient>
          </defs>

          {/* Background Track Arc */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="url(#trackGradient)"
            strokeWidth={strokeWidth}
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeDashoffset="0"
            strokeLinecap="round"
            transform={`rotate(135 ${center} ${center})`}
          />

          {/* Animated Value Arc */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            filter={`url(#glow-${size})`}
            className="transition-all duration-300 ease-out"
            transform={`rotate(135 ${center} ${center})`}
          />
        </svg>

        {/* Center Numerical Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none pt-1">
          <div className="flex items-baseline">
            <span
              className="text-3xl font-extrabold font-mono tracking-tight tabular-nums"
              style={{ color }}
            >
              {displayScore}
            </span>
            <span className="text-xs font-mono text-slate-500 font-semibold ml-0.5">/100</span>
          </div>
          <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 mt-0.5">
            Fairness
          </span>
        </div>
      </div>

      {/* Status Pill below gauge */}
      <div
        className="mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold tracking-wider uppercase border"
        style={{
          color,
          borderColor: `${color}40`,
          backgroundColor: `${color}15`,
          boxShadow: `0 0 10px ${glowColor}`,
        }}
      >
        {statusText}
      </div>
    </div>
  );
};

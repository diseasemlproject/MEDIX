import React from 'react';

interface RiskSpeedometerProps {
  score: number; // 0 to 100
  riskLevel: 'LOW' | 'MODERATE' | 'HIGH';
  probability?: number;
}

export const RiskSpeedometer: React.FC<RiskSpeedometerProps> = ({
  score,
  riskLevel,
  probability,
}) => {
  // Clamp score
  const safeScore = Math.max(0, Math.min(100, score));
  // Needle rotation: -90deg to +90deg (180 deg total)
  const rotationAngle = -90 + (safeScore / 100) * 180;

  const getRiskColor = () => {
    if (riskLevel === 'HIGH') return '#ef4444'; // Red-500
    if (riskLevel === 'MODERATE') return '#f59e0b'; // Amber-500
    return '#10b981'; // Emerald-500
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-slate-50/70 dark:bg-slate-800/40 rounded-3xl border border-slate-200/80 dark:border-slate-800 text-center">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
        AI Risk Stratification Gauge
      </p>

      {/* SVG Semi-Circle Gauge */}
      <div className="relative w-64 h-36 flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 200 110" className="w-full h-full">
          {/* Background Arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="18"
            strokeLinecap="round"
            className="dark:stroke-slate-700"
          />
          {/* Low Risk Segment (Green) */}
          <path
            d="M 20 100 A 80 80 0 0 1 68 35"
            fill="none"
            stroke="#10b981"
            strokeWidth="18"
            strokeLinecap="round"
            opacity="0.85"
          />
          {/* Moderate Risk Segment (Amber) */}
          <path
            d="M 68 35 A 80 80 0 0 1 132 35"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="18"
            opacity="0.85"
          />
          {/* High Risk Segment (Red) */}
          <path
            d="M 132 35 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="#ef4444"
            strokeWidth="18"
            strokeLinecap="round"
            opacity="0.85"
          />

          {/* Needle Center Pin */}
          <circle cx="100" cy="100" r="8" fill="#1e293b" className="dark:fill-white" />

          {/* Needle */}
          <g
            transform={`rotate(${rotationAngle} 100 100)`}
            className="transition-transform duration-1000 ease-out"
          >
            <polygon points="97,100 103,100 100,28" fill="#0f172a" className="dark:fill-white" />
            <circle cx="100" cy="100" r="4" fill={getRiskColor()} />
          </g>
        </svg>

        {/* Labels below arc */}
        <div className="absolute bottom-1 left-4 text-[10px] font-bold text-emerald-600">0%</div>
        <div className="absolute bottom-1 right-4 text-[10px] font-bold text-rose-600">100%</div>
      </div>

      {/* Main Score Display */}
      <div className="mt-2">
        <div className="flex items-baseline justify-center gap-1">
          <span className="text-3xl font-extrabold text-slate-900 dark:text-white" style={{ color: getRiskColor() }}>
            {safeScore.toFixed(1)}%
          </span>
          <span className="text-xs font-semibold text-slate-400">Risk Score</span>
        </div>

        <div className="mt-1 flex items-center justify-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>Statistical Confidence:</span>
          <span className="font-bold text-slate-800 dark:text-slate-200">
            {probability !== undefined ? `${(probability * 100).toFixed(1)}%` : 'Calibrated'}
          </span>
        </div>
      </div>
    </div>
  );
};

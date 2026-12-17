import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

interface AtsScoreGaugeProps {
  score: number;
  verdict: 'Strong Match' | 'Competitive' | 'Needs Tailoring' | 'Low Match';
}

export const AtsScoreGauge: React.FC<AtsScoreGaugeProps> = ({ score, verdict }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const isStrong = clamped >= 75;
  const isModerate = clamped >= 50 && clamped < 75;

  const strokeColor = isStrong
    ? '#16A34A'
    : isModerate
      ? '#D97706'
      : '#DC2626';

  const statusTextColor = isStrong
    ? 'text-emerald-700'
    : isModerate
      ? 'text-amber-700'
      : 'text-red-700';

  const StatusIcon = isStrong
    ? CheckCircle2
    : isModerate
      ? AlertTriangle
      : XCircle;

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative h-36 w-36">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 128 128" role="img" aria-label={`ATS Match Score ${clamped} out of 100`}>
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="10"
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-[stroke-dashoffset] duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {clamped}
          </span>
          <span className="text-[11px] font-medium text-slate-500">out of 100</span>
        </div>
      </div>

      <div className={`mt-3 inline-flex items-center gap-1.5 text-sm font-semibold ${statusTextColor}`}>
        <StatusIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{verdict}</span>
      </div>
    </div>
  );
};

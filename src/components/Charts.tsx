import { useState } from "react";
import type { SkillComparison, WeeklyStudyPoint } from "../types/career";

interface ReadinessRingProps {
  score: number;
  label?: string;
  size?: number;
}

export function ReadinessRing({ score, label = "Readiness", size = 148 }: ReadinessRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <defs>
          <linearGradient id="careeros-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(148, 163, 184, 0.14)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#careeros-ring-grad)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-3xl font-semibold tracking-tight text-white tabular-nums">
          {clamped}%
        </span>
        <span className="text-xs text-slate-400 mt-0.5">{label}</span>
      </div>
    </div>
  );
}

interface WeeklyActivityChartProps {
  data: WeeklyStudyPoint[];
  onLogHour?: (dayIndex: number) => void;
}

export function WeeklyActivityChart({ data, onLogHour }: WeeklyActivityChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxHours = Math.max(4, ...data.map((d) => d.hours));

  return (
    <div className="w-full">
      <div className="flex items-end justify-between gap-2 sm:gap-3 h-40 pt-4">
        {data.map((point, idx) => {
          const heightPct = Math.max(8, Math.round((point.hours / maxHours) * 100));
          const isHovered = hoveredIdx === idx;
          return (
            <button
              key={point.day}
              type="button"
              onClick={() => onLogHour?.(idx)}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              title={`Click to log +0.5h on ${point.day}`}
              className="group relative flex-1 h-full flex flex-col items-center justify-end focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-md"
            >
              {isHovered && (
                <div className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#0A1020] border border-slate-700/80 px-2 py-0.5 rounded text-[11px] font-mono text-slate-100 shadow-lg pointer-events-none z-10 tabular-nums">
                  {point.hours.toFixed(1)}h · {point.milestones} ms
                </div>
              )}
              <div className="w-full max-w-[34px] flex-1 flex items-end">
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`w-full rounded-t-md transition-all duration-200 ${
                    isHovered
                      ? "bg-gradient-to-t from-violet-500 to-sky-400"
                      : "bg-gradient-to-t from-violet-600/80 to-indigo-400/80 group-hover:from-violet-500 group-hover:to-sky-400"
                  }`}
                />
              </div>
              <span className="mt-2 text-xs text-slate-400 font-medium">{point.day}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
        <span>Click any bar to log +0.5 study hours</span>
        <span className="font-mono tabular-nums text-slate-300">
          {data.reduce((sum, d) => sum + d.hours, 0).toFixed(1)} hrs total
        </span>
      </div>
    </div>
  );
}

interface SkillComparisonChartProps {
  skills: SkillComparison[];
}

export function SkillComparisonChart({ skills }: SkillComparisonChartProps) {
  if (skills.length === 0) {
    return (
      <p className="text-sm text-slate-400 py-6">
        Run a Skill Gap Analysis to compare your proficiency against role expectations.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {skills.map((skill) => {
        const current = Math.max(0, Math.min(100, skill.currentProficiency));
        const required = Math.max(0, Math.min(100, skill.requiredProficiency));
        const gap = required - current;

        return (
          <div key={skill.name} className="space-y-1.5">
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="font-medium text-slate-200 truncate">{skill.name}</span>
              <div className="flex items-center gap-2 text-xs font-mono tabular-nums shrink-0">
                <span className="text-sky-300">{current}%</span>
                <span className="text-slate-500">/</span>
                <span className="text-slate-400">{required}% target</span>
                {gap > 0 ? (
                  <span className="text-amber-400">(-{gap}%)</span>
                ) : (
                  <span className="text-emerald-400">(Ready)</span>
                )}
              </div>
            </div>
            <div className="relative h-2 w-full rounded-sm bg-slate-800/90 overflow-hidden">
              <div
                style={{ width: `${current}%` }}
                className="h-full bg-gradient-to-r from-violet-500 to-sky-400 transition-all duration-300"
              />
              <div
                style={{ left: `${Math.min(99, required)}%` }}
                title={`Target requirement: ${required}%`}
                className="absolute top-0 bottom-0 w-0.5 bg-slate-200/80"
              />
            </div>
          </div>
        );
      })}
      <div className="flex items-center gap-5 pt-1 text-xs text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-3 h-1.5 bg-gradient-to-r from-violet-500 to-sky-400 rounded-xs" />
          Your current level
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-0.5 h-3 bg-slate-200/80" />
          Target company bar
        </span>
      </div>
    </div>
  );
}

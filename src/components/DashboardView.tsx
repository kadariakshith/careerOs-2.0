import { ArrowRight, CheckSquare, Square, Compass, BookOpen, Briefcase, FileSearch, MessageSquare } from "lucide-react";
import type {
  CareerOSState,
  NavSection,
  OpportunityItem,
  StudentProfile,
} from "../types/career";
import { STUDENT_PRESETS } from "../data/careerDefaults";
import { ReadinessRing, SkillComparisonChart, WeeklyActivityChart } from "./Charts";

interface DashboardViewProps {
  state: CareerOSState;
  readinessScore: number;
  opportunities: OpportunityItem[];
  onNavigate: (section: NavSection) => void;
  onToggleMilestone: (milestoneId: string) => void;
  onLogStudyHour: (dayIndex: number) => void;
  onApplyPreset: (profile: StudentProfile) => void;
}

export function DashboardView({
  state,
  readinessScore,
  opportunities,
  onNavigate,
  onToggleMilestone,
  onLogStudyHour,
  onApplyPreset,
}: DashboardViewProps) {
  const { profile, assessment, roadmap, completedMilestoneIds, skillGap, resumeAnalysis, weeklyActivity } = state;

  const allMilestones = roadmap?.stages.flatMap((stage) =>
    stage.milestones.map((ms) => ({ ...ms, stageName: stage.stageName }))
  ) ?? [];

  const completedCount = allMilestones.filter((m) => completedMilestoneIds.includes(m.id)).length;
  const roadmapPct = allMilestones.length > 0 ? Math.round((completedCount / allMilestones.length) * 100) : 0;

  const upcomingMilestones = allMilestones
    .filter((m) => !completedMilestoneIds.includes(m.id))
    .slice(0, 4);

  const skillBars = skillGap
    ? [
        ...skillGap.matchedSkills.slice(0, 3),
        ...skillGap.missingSkills.slice(0, 2).map((m) => ({
          name: m.name,
          currentProficiency: m.currentProficiency,
          requiredProficiency: m.requiredProficiency,
        })),
      ]
    : [];

  const recommendedOpportunities = opportunities
    .map((opp) => {
      const lowerSkills = new Set(profile.skills.map((s) => s.toLowerCase()));
      const matched = opp.requiredSkills.filter((req) => lowerSkills.has(req.toLowerCase())).length;
      const matchPct = Math.round((matched / Math.max(1, opp.requiredSkills.length)) * 100);
      return { opp, matchPct };
    })
    .sort((a, b) => b.matchPct - a.matchPct)
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Welcome Banner + Quick Student Stage Switcher */}
      <section className="rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-sky-400">
              {profile.educationYear} · {profile.major}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Welcome back, {profile.name.split(" ")[0]}. Let’s move closer to {profile.targetRole}.
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {assessment?.summary ||
                "Complete your AI Career Assessment to unlock tailored career tracks, roadmap milestones, and internship recommendations."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate("assessment")}
              className="px-4 py-2.5 text-sm font-medium text-white rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              Update Assessment
            </button>
            <button
              type="button"
              onClick={() => onNavigate("mentor")}
              className="px-4 py-2.5 text-sm font-medium text-slate-200 rounded-lg border border-slate-700/90 bg-slate-900/60 hover:bg-slate-800/80 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-sky-400" />
              Ask AI Mentor
            </button>
          </div>
        </div>

        {/* College Stage Presets for 1st-Year to Final-Year students */}
        <div className="mt-6 pt-5 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs text-slate-400">
            Preview tailored student profiles by academic stage:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {STUDENT_PRESETS.map((preset) => {
              const isActive =
                profile.educationYear === preset.profile.educationYear &&
                profile.name === preset.profile.name;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => onApplyPreset(preset.profile)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? "bg-violet-600/20 border-violet-500/60 text-violet-200"
                      : "bg-slate-900/50 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Primary KPI Row: Career Readiness + Roadmap Progress + Weekly Study Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Career Readiness Score */}
        <div className="lg:col-span-4 rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-white">Career Readiness Score</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Composite of assessment, roadmap, skills & resume
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("skills")}
              className="text-xs font-medium text-sky-400 hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Improve
            </button>
          </div>

          <div className="my-5 flex items-center gap-6">
            <ReadinessRing score={readinessScore} label="Job Ready" />
            <div className="flex-1 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Roadmap</span>
                <span className="font-mono text-slate-100 tabular-nums">{roadmapPct}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Skill Match</span>
                <span className="font-mono text-slate-100 tabular-nums">
                  {skillGap ? `${skillGap.matchPercentage}%` : "Not run"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Resume ATS</span>
                <span className="font-mono text-slate-100 tabular-nums">
                  {resumeAnalysis ? `${resumeAnalysis.atsScore}%` : "Pending"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Commitment</span>
                <span className="font-mono text-slate-100 tabular-nums">{profile.weeklyHours}h/wk</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>Target: {profile.targetCompany || "Top Tech"}</span>
            <button
              type="button"
              onClick={() => onNavigate("resume")}
              className="inline-flex items-center gap-1 text-slate-200 hover:text-white cursor-pointer"
            >
              <FileSearch className="w-3.5 h-3.5 text-violet-400" />
              {resumeAnalysis ? "Re-scan Resume" : "Scan Resume (+Score)"}
            </button>
          </div>
        </div>

        {/* Current Learning Progress */}
        <div className="lg:col-span-4 rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-white">Current Learning Progress</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {roadmap ? roadmap.roleTitle : "No roadmap generated yet"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("roadmap")}
              className="text-xs font-medium text-sky-400 hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Roadmap
            </button>
          </div>

          {roadmap ? (
            <div className="my-5 space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-slate-300 font-medium">Overall Completion</span>
                  <span className="font-mono text-white tabular-nums">
                    {completedCount} / {allMilestones.length} milestones ({roadmapPct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-sm bg-slate-800 overflow-hidden">
                  <div
                    style={{ width: `${roadmapPct}%` }}
                    className="h-full bg-gradient-to-r from-violet-500 to-sky-400 transition-all duration-300"
                  />
                </div>
              </div>

              <div className="divide-y divide-slate-800/70">
                {roadmap.stages.map((stage) => {
                  const stageDone = stage.milestones.filter((m) =>
                    completedMilestoneIds.includes(m.id)
                  ).length;
                  const stagePct = Math.round(
                    (stageDone / Math.max(1, stage.milestones.length)) * 100
                  );
                  return (
                    <div key={stage.stageName} className="py-2.5 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-200 font-medium">
                          {stage.stageName} · <span className="text-slate-400 font-normal">{stage.duration}</span>
                        </span>
                        <span className="font-mono text-slate-300 tabular-nums">{stagePct}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-sm bg-slate-800/90 overflow-hidden">
                        <div
                          style={{ width: `${stagePct}%` }}
                          className="h-full bg-violet-500/90 transition-all duration-300"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="my-6 text-sm text-slate-400">
              Generate a 3-stage learning roadmap tailored to your target role.
            </div>
          )}

          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>{roadmap ? `${roadmap.estimatedWeeks}-week track` : "Ready to start"}</span>
            <button
              type="button"
              onClick={() => onNavigate("roadmap")}
              className="inline-flex items-center gap-1 text-slate-200 hover:text-white cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-sky-400" />
              View Projects
            </button>
          </div>
        </div>

        {/* Weekly Study Activity */}
        <div className="lg:col-span-4 rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-white">Weekly Study Cadence</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Interactive focus tracker · Goal {profile.weeklyHours}h/week
            </p>
          </div>
          <div className="mt-2">
            <WeeklyActivityChart data={weeklyActivity} onLogHour={onLogStudyHour} />
          </div>
        </div>
      </section>

      {/* Secondary Grid: Recommended Career Paths & Upcoming Milestones */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Recommended Career Paths */}
        <div className="lg:col-span-6 rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">Recommended Career Paths</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Ranked by fit with your skills, interests, and academic standing
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("assessment")}
              className="text-xs font-medium text-sky-400 hover:text-sky-300 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Full Assessment <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {assessment?.recommendedPaths?.length ? (
            <div className="divide-y divide-slate-800/80">
              {assessment.recommendedPaths.map((path, idx) => (
                <div key={path.title} className="py-4 first:pt-1 last:pb-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        0{idx + 1}. {path.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {path.demandLevel} demand · {path.timeToReady} · {path.salaryRange}
                      </p>
                    </div>
                    <span className="font-mono text-sm font-semibold text-sky-300 tabular-nums shrink-0">
                      {path.matchScore}% match
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                    {path.whyItFits}
                  </p>
                  <p className="text-xs text-slate-400 mt-2">
                    Core stack: {path.keySkills.join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-400 mb-3">
                Run your Career Assessment to discover high-fit career tracks.
              </p>
              <button
                type="button"
                onClick={() => onNavigate("assessment")}
                className="px-4 py-2 text-xs font-medium text-white rounded-lg bg-violet-600 hover:bg-violet-500 cursor-pointer"
              >
                Start Assessment
              </button>
            </div>
          )}
        </div>

        {/* Upcoming Learning Milestones */}
        <div className="lg:col-span-6 rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">Upcoming Learning Milestones</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Check off milestones as you complete them to update readiness
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("roadmap")}
              className="text-xs font-medium text-sky-400 hover:text-sky-300 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              All Milestones <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {upcomingMilestones.length > 0 ? (
            <div className="divide-y divide-slate-800/80">
              {upcomingMilestones.map((ms) => {
                const isDone = completedMilestoneIds.includes(ms.id);
                return (
                  <button
                    key={ms.id}
                    type="button"
                    onClick={() => onToggleMilestone(ms.id)}
                    className="w-full text-left py-3.5 first:pt-1 last:pb-0 flex items-start gap-3 group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded"
                  >
                    {isDone ? (
                      <CheckSquare className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-500 group-hover:text-violet-400 mt-0.5 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-medium text-slate-100 group-hover:text-white truncate">
                          {ms.title}
                        </span>
                        <span className="font-mono text-xs text-slate-400 shrink-0 tabular-nums">
                          {ms.estimatedHours}h
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {ms.stageName} stage · {ms.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="py-8 text-center space-y-2">
              <p className="text-sm text-emerald-400 font-medium">
                All current roadmap milestones completed.
              </p>
              <button
                type="button"
                onClick={() => onNavigate("roadmap")}
                className="text-xs text-sky-400 hover:text-sky-300 cursor-pointer"
              >
                Generate an advanced roadmap track
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Bottom Row: Skill Development Progress + Recommended Internships */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Skill Development Progress */}
        <div className="lg:col-span-5 rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">Skill Development Progress</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {skillGap
                  ? `${skillGap.targetRole} · ${skillGap.targetCompany}`
                  : "Benchmark against your dream role"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("skills")}
              className="text-xs font-medium text-sky-400 hover:text-sky-300 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Skill Analyzer <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <SkillComparisonChart skills={skillBars} />
        </div>

        {/* Recommended Internships */}
        <div className="lg:col-span-7 rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">Recommended Internships & Entry Roles</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Matched from sample demonstration catalog · Search live postings in Opportunities
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("opportunities")}
              className="text-xs font-medium text-sky-400 hover:text-sky-300 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Explore All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-800/80">
            {recommendedOpportunities.map(({ opp, matchPct }) => (
              <div key={opp.id} className="py-3.5 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                    <h3 className="text-sm font-semibold text-white truncate">{opp.title}</h3>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {opp.company} · {opp.location} · {opp.workMode} · {opp.compensation} ·{" "}
                    <span className="text-amber-300/90">Sample Demonstration</span>
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Skills: {opp.requiredSkills.join(" · ")}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-xs font-medium text-sky-300 tabular-nums">
                    {matchPct}% skill match
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate("opportunities")}
                    className="px-3 py-1.5 text-xs font-medium text-slate-200 rounded-lg border border-slate-700 hover:border-violet-500/60 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    View Fit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

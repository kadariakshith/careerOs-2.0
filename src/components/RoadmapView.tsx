import { useState } from "react";
import { BookOpen, CheckSquare, Square, Loader2, Sparkles, FolderGit2, Clock } from "lucide-react";
import type { CareerRoadmap, StudentProfile } from "../types/career";
import { generateCareerRoadmap } from "../services/careerApi";

interface RoadmapViewProps {
  profile: StudentProfile;
  roadmap: CareerRoadmap | null;
  completedMilestoneIds: string[];
  onRoadmapGenerated: (roadmap: CareerRoadmap, targetRole: string) => void;
  onToggleMilestone: (milestoneId: string) => void;
}

export function RoadmapView({
  profile,
  roadmap,
  completedMilestoneIds,
  onRoadmapGenerated,
  onToggleMilestone,
}: RoadmapViewProps) {
  const [targetRole, setTargetRole] = useState(profile.targetRole || "Full-Stack AI Engineer");
  const [currentLevel, setCurrentLevel] = useState("Intermediate Student");
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRole.trim()) {
      setError("Please enter a target career role.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const nextRoadmap = await generateCareerRoadmap({
        targetRole: targetRole.trim(),
        currentLevel,
        educationYear: profile.educationYear,
        currentSkills: profile.skills,
        weeklyHours: profile.weeklyHours,
      });
      onRoadmapGenerated(nextRoadmap, targetRole.trim());
      setActiveStageIndex(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate roadmap.");
    } finally {
      setLoading(false);
    }
  };

  const allMilestones = roadmap?.stages.flatMap((s) => s.milestones) ?? [];
  const totalCompleted = allMilestones.filter((m) => completedMilestoneIds.includes(m.id)).length;
  const totalPct = allMilestones.length > 0 ? Math.round((totalCompleted / allMilestones.length) * 100) : 0;

  const activeStage = roadmap?.stages[activeStageIndex] ?? roadmap?.stages[0];

  return (
    <div className="space-y-6">
      {/* Generator Bar */}
      <section className="rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">Personalized Career Roadmap</h1>
            <p className="text-sm text-slate-400 mt-1">
              Structured Beginner, Intermediate, and Advanced milestones calibrated to {profile.weeklyHours} hrs/week.
            </p>
          </div>
          {roadmap && (
            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right">
                <p className="font-mono text-xl font-semibold text-sky-300 tabular-nums">{totalPct}%</p>
                <p className="text-xs text-slate-400 tabular-nums">
                  {totalCompleted} of {allMilestones.length} milestones
                </p>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleGenerate} className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6">
            <label className="block text-xs font-medium text-slate-300 mb-1">Target Role</label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g., Full-Stack AI Engineer, Data Scientist, Product Manager"
              className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-medium text-slate-300 mb-1">Starting Level</label>
            <select
              value={currentLevel}
              onChange={(e) => setCurrentLevel(e.target.value)}
              className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              <option value="Complete Beginner">Complete Beginner</option>
              <option value="Intermediate Student">Intermediate Student</option>
              <option value="Advanced / Internship Ready">Advanced / Internship Ready</option>
            </select>
          </div>
          <div className="md:col-span-3 flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 px-4 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Building Roadmap...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate AI Roadmap
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}
      </section>

      {/* Roadmap Content */}
      {roadmap && activeStage ? (
        <div className="space-y-6">
          {/* Overview + Stage Tabs */}
          <section className="rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="max-w-3xl">
                <h2 className="text-lg font-semibold text-white">
                  {roadmap.roleTitle} · <span className="text-sky-400 font-mono text-sm">{roadmap.estimatedWeeks} weeks</span>
                </h2>
                <p className="text-sm text-slate-300 mt-1 leading-relaxed">{roadmap.overview}</p>
              </div>
            </div>

            <div className="mt-5 h-2 w-full rounded-sm bg-slate-800 overflow-hidden">
              <div
                style={{ width: `${totalPct}%` }}
                className="h-full bg-gradient-to-r from-violet-500 to-sky-400 transition-all duration-300"
              />
            </div>

            {/* Stage Selector Buttons */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {roadmap.stages.map((stage, idx) => {
                const doneCount = stage.milestones.filter((m) =>
                  completedMilestoneIds.includes(m.id)
                ).length;
                const stagePct = Math.round(
                  (doneCount / Math.max(1, stage.milestones.length)) * 100
                );
                const isActive = idx === activeStageIndex;

                return (
                  <button
                    key={stage.stageName}
                    type="button"
                    onClick={() => setActiveStageIndex(idx)}
                    className={`text-left rounded-lg border p-4 transition-colors cursor-pointer ${
                      isActive
                        ? "border-violet-500/80 bg-violet-600/15"
                        : "border-slate-800 bg-[#070B14]/70 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-white">
                        0{idx + 1}. {stage.stageName}
                      </span>
                      <span className="font-mono text-xs text-sky-300 tabular-nums">{stagePct}%</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {stage.duration} · {doneCount}/{stage.milestones.length} milestones
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Active Stage Details */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Milestones Checklist */}
            <div className="lg:col-span-7 rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
              <div className="mb-4">
                <h3 className="text-base font-semibold text-white">
                  {activeStage.stageName} Stage Milestones
                </h3>
                <p className="text-xs text-slate-400 mt-1">{activeStage.focusSummary}</p>
              </div>

              <div className="divide-y divide-slate-800/80">
                {activeStage.milestones.map((ms) => {
                  const isDone = completedMilestoneIds.includes(ms.id);
                  return (
                    <button
                      key={ms.id}
                      type="button"
                      onClick={() => onToggleMilestone(ms.id)}
                      className="w-full text-left py-4 first:pt-1 last:pb-0 flex items-start gap-3.5 group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded"
                    >
                      {isDone ? (
                        <CheckSquare className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-500 group-hover:text-violet-400 mt-0.5 shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-3">
                          <span
                            className={`text-sm font-medium ${
                              isDone ? "line-through text-slate-400" : "text-white"
                            }`}
                          >
                            {ms.title}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-400 shrink-0 tabular-nums">
                            <Clock className="w-3 h-3" />
                            {ms.estimatedHours}h
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                          {ms.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Technologies & Portfolio Projects */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
                <h3 className="text-base font-semibold text-white mb-2">
                  Recommended Technologies
                </h3>
                <p className="text-xs text-slate-400 mb-3">
                  Core tools and concepts emphasized during the {activeStage.stageName.toLowerCase()} stage
                </p>
                <div className="divide-y divide-slate-800/70">
                  {activeStage.technologies.map((tech, idx) => (
                    <div key={tech} className="py-2 text-sm text-slate-200 flex items-center justify-between">
                      <span>{tech}</span>
                      <span className="font-mono text-xs text-slate-500">0{idx + 1}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
                <div className="flex items-center gap-2 mb-3">
                  <FolderGit2 className="w-4 h-4 text-sky-400" />
                  <h3 className="text-base font-semibold text-white">Hands-On Projects</h3>
                </div>
                <div className="divide-y divide-slate-800/80">
                  {activeStage.projects.map((project) => (
                    <div key={project.title} className="py-3.5 first:pt-0 last:pb-0">
                      <h4 className="text-sm font-semibold text-white">{project.title}</h4>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        {project.description}
                      </p>
                      <p className="text-xs text-sky-300 mt-1.5">
                        Deliverable: {project.deliverable}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-10 text-center">
          <BookOpen className="w-10 h-10 text-violet-400 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-white">No Active Roadmap</h3>
          <p className="text-sm text-slate-400 mt-1">
            Enter a target career role above to generate your 3-stage roadmap.
          </p>
        </div>
      )}
    </div>
  );
}

import { useState } from "react";
import {
  Target,
  Loader2,
  ExternalLink,
  Plus,
  X,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import type { SkillGapResult, StudentProfile } from "../types/career";
import { analyzeSkillGap } from "../services/careerApi";
import { ReadinessRing, SkillComparisonChart } from "./Charts";

interface SkillAnalyzerViewProps {
  profile: StudentProfile;
  skillGap: SkillGapResult | null;
  onUpdateSkills: (skills: string[]) => void;
  onSkillGapComplete: (result: SkillGapResult, targetRole: string, targetCompany: string) => void;
}

const DREAM_ROLES = [
  "Full-Stack AI Engineer",
  "Software Engineer (Backend)",
  "Frontend / Product Engineer",
  "Data Scientist",
  "Cloud & DevOps Engineer",
  "Machine Learning Engineer",
];

const TARGET_COMPANIES = ["Stripe", "Vercel", "Google", "Datadog", "Figma", "Microsoft"];

function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function SkillAnalyzerView({
  profile,
  skillGap,
  onUpdateSkills,
  onSkillGapComplete,
}: SkillAnalyzerViewProps) {
  const [targetRole, setTargetRole] = useState(
    skillGap?.targetRole || profile.targetRole || "Full-Stack AI Engineer"
  );
  const [targetCompany, setTargetCompany] = useState(
    skillGap?.targetCompany || profile.targetCompany || "Vercel"
  );
  const [skillInput, setSkillInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addSkill = (value?: string) => {
    const trimmed = (value ?? skillInput).trim();
    if (!trimmed) return;
    if (!profile.skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      onUpdateSkills([...profile.skills, trimmed]);
    }
    if (!value) setSkillInput("");
  };

  const removeSkill = (skill: string) => {
    onUpdateSkills(profile.skills.filter((s) => s !== skill));
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRole.trim()) {
      setError("Please select or enter a dream role.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const result = await analyzeSkillGap({
        targetRole: targetRole.trim(),
        targetCompany: targetCompany.trim() || "Top Tech Company",
        currentSkills: profile.skills,
        experienceLevel: profile.educationYear,
      });
      onSkillGapComplete(result, targetRole.trim(), targetCompany.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run skill gap analysis.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Configuration Header */}
      <section className="rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
        <h1 className="text-xl sm:text-2xl font-bold text-white">AI Skill Gap Analyzer</h1>
        <p className="text-sm text-slate-400 mt-1">
          Benchmark your current technical stack against real hiring expectations for your dream role and company.
        </p>

        <form onSubmit={handleAnalyze} className="mt-5 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5">
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Dream Job / Target Role
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Full-Stack AI Engineer"
                className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {DREAM_ROLES.slice(0, 4).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setTargetRole(role)}
                    className={`px-2 py-1 text-[11px] rounded border transition-colors cursor-pointer ${
                      targetRole === role
                        ? "border-violet-500/80 bg-violet-600/20 text-violet-100"
                        : "border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-4">
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Target Company
              </label>
              <input
                type="text"
                value={targetCompany}
                onChange={(e) => setTargetCompany(e.target.value)}
                placeholder="e.g., Stripe, Google, Vercel"
                className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {TARGET_COMPANIES.map((co) => (
                  <button
                    key={co}
                    type="button"
                    onClick={() => setTargetCompany(co)}
                    className={`px-2 py-1 text-[11px] rounded border transition-colors cursor-pointer ${
                      targetCompany === co
                        ? "border-sky-500/80 bg-sky-500/15 text-sky-100"
                        : "border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {co}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-3 flex items-start pt-0 md:pt-6">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing Gaps...
                  </>
                ) : (
                  <>
                    <Target className="w-4 h-4" />
                    Analyze Skill Gap
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Interactive Skill Inventory */}
          <div className="pt-4 border-t border-slate-800/80">
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Your Current Skills ({profile.skills.length})
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {profile.skills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md bg-[#070B14] border border-slate-700/80 text-slate-200 hover:border-rose-500/60 hover:text-rose-200 cursor-pointer"
                >
                  <span>{skill}</span>
                  <X className="w-3 h-3 text-slate-400" />
                </button>
              ))}
              <div className="inline-flex items-center gap-1.5">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                  placeholder="Add skill..."
                  className="w-36 rounded-md border border-slate-800 bg-[#070B14] px-2.5 py-1 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
                />
                <button
                  type="button"
                  onClick={() => addSkill()}
                  className="p-1.5 rounded-md border border-slate-700 text-slate-200 hover:bg-slate-800 cursor-pointer"
                  aria-label="Add skill"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </form>

        {error && (
          <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}
      </section>

      {/* Results */}
      {skillGap ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Score + Matched Skills */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
              <div className="flex items-center gap-5">
                <ReadinessRing score={skillGap.matchPercentage} label="Role Match" size={124} />
                <div>
                  <h2 className="text-base font-semibold text-white">
                    {skillGap.targetRole}
                  </h2>
                  <p className="text-xs text-sky-400 mt-0.5">{skillGap.targetCompany}</p>
                  <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                    {skillGap.readinessVerdict}
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-800/80">
                <h3 className="text-xs font-semibold text-slate-200 mb-1">
                  Company Hiring Insights
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {skillGap.companyInsights}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
              <h2 className="text-base font-semibold text-white mb-1">
                Matched Skills Benchmark
              </h2>
              <p className="text-xs text-slate-400 mb-4">
                Your estimated proficiency versus hiring expectations
              </p>
              <SkillComparisonChart skills={skillGap.matchedSkills} />
            </div>
          </div>

          {/* Right Column: Missing Skills & Resources */}
          <div className="lg:col-span-7 rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Missing & Priority Skill Gaps
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Focus on Critical gaps first, then mark skills acquired as you complete resources
                </p>
              </div>
              <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                {skillGap.missingSkills.length} gaps identified
              </span>
            </div>

            {skillGap.missingSkills.length > 0 ? (
              <div className="divide-y divide-slate-800/80">
                {skillGap.missingSkills.map((gap) => {
                  const alreadyAdded = profile.skills.some(
                    (s) => s.toLowerCase() === gap.name.toLowerCase()
                  );
                  const isCritical = gap.priority.toLowerCase() === "critical";

                  return (
                    <div key={gap.name} className="py-5 first:pt-1 last:pb-0 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            {isCritical ? (
                              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                            ) : (
                              <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />
                            )}
                            <h3 className="text-sm font-semibold text-white">{gap.name}</h3>
                          </div>
                          <p className="text-xs text-slate-400 mt-1">
                            Priority: <span className={isCritical ? "text-amber-300" : "text-sky-300"}>{gap.priority}</span> · Current{" "}
                            <span className="font-mono tabular-nums">{gap.currentProficiency}%</span> vs Target{" "}
                            <span className="font-mono tabular-nums">{gap.requiredProficiency}%</span>
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={alreadyAdded}
                          onClick={() => addSkill(gap.name)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${
                            alreadyAdded
                              ? "border-emerald-500/40 text-emerald-300 bg-emerald-950/20 cursor-default"
                              : "border-slate-700 text-slate-200 hover:border-violet-500 hover:text-white"
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {alreadyAdded ? "In Your Skills" : "Mark Acquired"}
                        </button>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {gap.whyItMatters}
                      </p>

                      {/* Recommended Resources */}
                      <div className="pt-1 space-y-2">
                        <p className="text-xs font-medium text-slate-400">Recommended resources:</p>
                        <div className="divide-y divide-slate-800/60 border border-slate-800/80 rounded-lg bg-[#070B14]/60">
                          {gap.learningResources.map((res) => {
                            const safeUrl = isSafeHttpUrl(res.url);
                            return (
                              <div
                                key={res.title}
                                className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                              >
                                <div className="min-w-0">
                                  <p className="text-xs font-medium text-slate-200 truncate">
                                    {res.title}
                                  </p>
                                  <p className="text-[11px] text-slate-400 mt-0.5">
                                    {res.provider} · {res.type} · {res.estimatedTime}
                                  </p>
                                </div>
                                {safeUrl && (
                                  <a
                                    href={res.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs font-medium text-sky-400 hover:text-sky-300 inline-flex items-center gap-1 shrink-0"
                                  >
                                    Open <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-emerald-400 py-6">
                No major skill gaps detected for this target role.
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-10 text-center">
          <Target className="w-10 h-10 text-violet-400 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-white">No Skill Gap Report Yet</h3>
          <p className="text-sm text-slate-400 mt-1">
            Select your dream job and target company above to see missing skills and curated learning resources.
          </p>
        </div>
      )}
    </div>
  );
}

import { useState } from "react";
import { Compass, Loader2, Plus, X, CheckCircle2, ArrowRight } from "lucide-react";
import type {
  AcademicYear,
  CareerAssessmentResult,
  NavSection,
  StudentProfile,
} from "../types/career";
import { runCareerAssessment } from "../services/careerApi";

interface AssessmentViewProps {
  profile: StudentProfile;
  assessment: CareerAssessmentResult | null;
  onUpdateProfile: (profile: StudentProfile) => void;
  onAssessmentComplete: (result: CareerAssessmentResult) => void;
  onSelectCareerPath: (roleTitle: string) => void;
  onNavigate: (section: NavSection) => void;
}

const ACADEMIC_YEARS: AcademicYear[] = [
  "1st Year (Freshman)",
  "2nd Year (Sophomore)",
  "3rd Year (Junior)",
  "4th Year (Final Year)",
  "Graduate Student",
];

const SUGGESTED_INTERESTS = [
  "Full-Stack Systems",
  "Applied AI",
  "Backend & Cloud",
  "Data Science",
  "Product Design",
  "Cybersecurity",
  "Mobile Apps",
  "Developer Tools",
  "Quantitative Finance",
  "Robotics & Embedded",
];

const SUGGESTED_STRENGTHS = [
  "System Thinking",
  "Problem Solving",
  "Rapid Prototyping",
  "Visual Thinking",
  "Debugging",
  "Technical Writing",
  "Team Leadership",
  "Analytical Math",
];

export function AssessmentView({
  profile,
  assessment,
  onUpdateProfile,
  onAssessmentComplete,
  onSelectCareerPath,
  onNavigate,
}: AssessmentViewProps) {
  const [form, setForm] = useState<StudentProfile>(profile);
  const [skillInput, setSkillInput] = useState("");
  const [interestInput, setInterestInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleItem = (field: "interests" | "strengths", value: string) => {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      const next = exists
        ? prev[field].filter((item) => item !== value)
        : [...prev[field], value];
      return { ...prev, [field]: next };
    });
  };

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (!form.skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setForm((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }));
    }
    setSkillInput("");
  };

  const removeSkill = (skill: string) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const addCustomInterest = () => {
    const trimmed = interestInput.trim();
    if (!trimmed) return;
    if (!form.interests.includes(trimmed)) {
      setForm((prev) => ({ ...prev, interests: [...prev.interests, trimmed] }));
    }
    setInterestInput("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.major.trim()) {
      setError("Please enter your major or field of study.");
      return;
    }
    if (form.interests.length === 0 && !form.careerGoals.trim()) {
      setError("Select at least one interest or describe your career goals.");
      return;
    }

    setLoading(true);
    try {
      onUpdateProfile(form);
      const result = await runCareerAssessment(form);
      onAssessmentComplete(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze career profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="relative overflow-hidden rounded-xl border border-slate-800/90 bg-[#0D1426]/90">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-center">
            <p className="text-xs font-medium text-sky-400">AI Career Discovery</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Discover the Career Tracks Built for Your Strengths
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              Whether you are a first-year student exploring majors or a final-year candidate targeting placements, share your background below for tailored role recommendations and immediate next steps.
            </p>
          </div>
          <div className="lg:col-span-4 relative min-h-[160px] hidden lg:block">
            <img
              src="/src/assets/images/career_horizon_banner_1796282753770.jpg"
              alt="Stepped architectural career progression backdrop"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0D1426] via-[#0D1426]/30 to-transparent" />
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Intake Form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-6 rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6 space-y-5"
        >
          <div>
            <h2 className="text-lg font-semibold text-white">Student Profile & Assessment</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Changes automatically sync with your Roadmap, Skill Analyzer, and AI Mentor.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Maya Patel"
                className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Academic Year
              </label>
              <select
                value={form.educationYear}
                onChange={(e) =>
                  setForm({ ...form, educationYear: e.target.value as AcademicYear })
                }
                className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              >
                {ACADEMIC_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Major / Degree Program
              </label>
              <input
                type="text"
                value={form.major}
                onChange={(e) => setForm({ ...form, major: e.target.value })}
                placeholder="e.g., Computer Science"
                className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Preferred Work Focus
              </label>
              <select
                value={form.workStyle}
                onChange={(e) =>
                  setForm({
                    ...form,
                    workStyle: e.target.value as StudentProfile["workStyle"],
                  })
                }
                className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              >
                <option value="Product & User-Facing">Product & User-Facing</option>
                <option value="Systems & Infrastructure">Systems & Infrastructure</option>
                <option value="Data & AI Research">Data & AI Research</option>
                <option value="Balanced">Balanced / Generalist</option>
              </select>
            </div>
          </div>

          {/* Interests */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Career Interests ({form.interests.length} selected)
            </label>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_INTERESTS.map((item) => {
                const selected = form.interests.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleItem("interests", item)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      selected
                        ? "bg-violet-600/25 border-violet-500 text-violet-100"
                        : "bg-[#070B14] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
            <div className="mt-2.5 flex gap-2">
              <input
                type="text"
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomInterest();
                  }
                }}
                placeholder="Add custom interest..."
                className="flex-1 rounded-lg border border-slate-800 bg-[#070B14] px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
              />
              <button
                type="button"
                onClick={addCustomInterest}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          {/* Existing Skills */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Current Technical & Core Skills
            </label>
            <div className="flex gap-2 mb-2.5">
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
                placeholder="Type a skill (e.g., Python, React, SQL) and press Enter"
                className="flex-1 rounded-lg border border-slate-700/90 bg-[#070B14] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
              />
              <button
                type="button"
                onClick={addSkill}
                className="px-3.5 py-2 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-white inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {form.skills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => removeSkill(skill)}
                  title="Remove skill"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md bg-slate-900 border border-slate-700/80 text-slate-200 hover:border-rose-500/60 hover:text-rose-200 transition-colors cursor-pointer"
                >
                  <span>{skill}</span>
                  <X className="w-3 h-3 text-slate-400" />
                </button>
              ))}
            </div>
          </div>

          {/* Strengths */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Personal Strengths
            </label>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_STRENGTHS.map((str) => {
                const selected = form.strengths.includes(str);
                return (
                  <button
                    key={str}
                    type="button"
                    onClick={() => toggleItem("strengths", str)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      selected
                        ? "bg-sky-500/20 border-sky-400/70 text-sky-100"
                        : "bg-[#070B14] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                    }`}
                  >
                    {str}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Weekly Hours & Career Goals */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label className="font-medium text-slate-300">Weekly Upskilling Availability</label>
              <span className="font-mono text-sky-300 tabular-nums">{form.weeklyHours} hrs/week</span>
            </div>
            <input
              type="range"
              min={3}
              max={30}
              value={form.weeklyHours}
              onChange={(e) => setForm({ ...form, weeklyHours: Number(e.target.value) })}
              className="w-full accent-violet-500 cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Career Goals & Aspirations
            </label>
            <textarea
              rows={3}
              value={form.careerGoals}
              onChange={(e) => setForm({ ...form, careerGoals: e.target.value })}
              placeholder="Describe what you want to achieve this semester or after graduation..."
              className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing Profile with Gemini AI...
              </>
            ) : (
              <>
                <Compass className="w-4 h-4" />
                Run AI Career Assessment
              </>
            )}
          </button>
        </form>

        {/* Assessment Output */}
        <div className="xl:col-span-6 space-y-6">
          {assessment ? (
            <>
              <div className="rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold text-white">AI Career Fit Synthesis</h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Calibrated for {form.educationYear} · {form.major}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono text-2xl font-semibold text-sky-300 tabular-nums">
                      {assessment.readinessBaseline}%
                    </span>
                    <p className="text-[11px] text-slate-400">Baseline score</p>
                  </div>
                </div>
                <p className="text-sm text-slate-300 mt-4 leading-relaxed">{assessment.summary}</p>

                <div className="mt-5 pt-4 border-t border-slate-800/80">
                  <h3 className="text-xs font-semibold text-slate-200 mb-2.5">
                    Immediate Next Steps
                  </h3>
                  <ul className="space-y-2">
                    {assessment.immediateNextSteps.map((step, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-sky-400 mt-0.5 shrink-0" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
                <h2 className="text-lg font-semibold text-white mb-4">
                  Recommended Career Paths
                </h2>
                <div className="divide-y divide-slate-800/80">
                  {assessment.recommendedPaths.map((path, idx) => {
                    const isSelected = profile.targetRole === path.title;
                    return (
                      <div key={path.title} className="py-5 first:pt-0 last:pb-0">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div>
                            <h3 className="text-base font-semibold text-white">
                              0{idx + 1}. {path.title}
                            </h3>
                            <p className="text-xs text-slate-400 mt-1">
                              {path.demandLevel} demand · {path.timeToReady} · {path.salaryRange}
                            </p>
                          </div>
                          <span className="font-mono text-sm font-semibold text-violet-300 tabular-nums shrink-0">
                            {path.matchScore}% match
                          </span>
                        </div>

                        <p className="text-sm text-slate-300 mt-2.5 leading-relaxed">
                          {path.whyItFits}
                        </p>

                        <p className="text-xs text-slate-400 mt-2.5">
                          Key skills: {path.keySkills.join(" · ")}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          Entry roles: {path.entryRoles.join(" · ")}
                        </p>

                        <div className="mt-3.5 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectCareerPath(path.title);
                              onNavigate("roadmap");
                            }}
                            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                              isSelected
                                ? "bg-violet-600 text-white"
                                : "border border-slate-700 text-slate-200 hover:border-violet-500 hover:text-white"
                            }`}
                          >
                            {isSelected ? "Active Target · Open Roadmap" : "Build Roadmap for This Path"}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-10 text-center">
              <Compass className="w-10 h-10 text-violet-400 mx-auto mb-3" />
              <h3 className="text-base font-semibold text-white">Ready to Analyze Your Profile</h3>
              <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">
                Fill out your academic year, interests, and skills on the left, then click Run AI Career Assessment to generate personalized career recommendations.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import {
  Briefcase,
  Bookmark,
  BookmarkCheck,
  Search,
  Globe,
  ExternalLink,
  Loader2,
  Sparkles,
  CheckCircle2,
  Info,
} from "lucide-react";
import type {
  LiveOpportunitySearchResult,
  OpportunityFitBrief,
  OpportunityItem,
  StudentProfile,
} from "../types/career";
import { getOpportunityFitBrief, searchLiveOpportunities } from "../services/careerApi";

interface OpportunitiesViewProps {
  profile: StudentProfile;
  opportunities: OpportunityItem[];
  savedIds: string[];
  appliedIds: string[];
  onToggleSave: (id: string) => void;
  onToggleApplied: (id: string) => void;
}

export function OpportunitiesView({
  profile,
  opportunities,
  savedIds,
  appliedIds,
  onToggleSave,
  onToggleApplied,
}: OpportunitiesViewProps) {
  const [filter, setFilter] = useState<"all" | "Internship" | "Entry-Level" | "saved">("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [liveQuery, setLiveQuery] = useState(profile.targetRole || "Software Engineering Intern");
  const [liveLocation, setLiveLocation] = useState("Remote or United States");
  const [liveResult, setLiveResult] = useState<LiveOpportunitySearchResult | null>(null);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);

  const [selectedOpp, setSelectedOpp] = useState<OpportunityItem | null>(null);
  const [fitBrief, setFitBrief] = useState<OpportunityFitBrief | null>(null);
  const [fitLoading, setFitLoading] = useState(false);
  const [fitError, setFitError] = useState<string | null>(null);

  const lowerSkills = new Set(profile.skills.map((s) => s.toLowerCase()));

  const scoredOpportunities = opportunities
    .map((opp) => {
      const matchedSkills = opp.requiredSkills.filter((r) => lowerSkills.has(r.toLowerCase()));
      const matchPct = Math.round(
        (matchedSkills.length / Math.max(1, opp.requiredSkills.length)) * 100
      );
      return { opp, matchedSkills, matchPct };
    })
    .filter(({ opp }) => {
      if (filter === "saved") return savedIds.includes(opp.id);
      if (filter !== "all" && opp.type !== filter) return false;
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      return (
        opp.title.toLowerCase().includes(q) ||
        opp.company.toLowerCase().includes(q) ||
        opp.requiredSkills.some((s) => s.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => b.matchPct - a.matchPct);

  const handleLiveSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveQuery.trim()) return;
    setLiveLoading(true);
    setLiveError(null);
    try {
      const result = await searchLiveOpportunities({
        roleQuery: liveQuery.trim(),
        location: liveLocation.trim(),
        skills: profile.skills,
      });
      setLiveResult(result);
    } catch (err) {
      setLiveError(err instanceof Error ? err.message : "Live opportunity search failed.");
    } finally {
      setLiveLoading(false);
    }
  };

  const handleInspectFit = async (opp: OpportunityItem) => {
    setSelectedOpp(opp);
    setFitBrief(null);
    setFitError(null);
    setFitLoading(true);
    try {
      const brief = await getOpportunityFitBrief({
        roleTitle: opp.title,
        company: opp.company,
        requiredSkills: opp.requiredSkills,
        studentSkills: profile.skills,
        studentYear: profile.educationYear,
      });
      setFitBrief(brief);
    } catch (err) {
      setFitError(err instanceof Error ? err.message : "Failed to generate fit brief.");
    } finally {
      setFitLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Live Web Grounded Search Section */}
      <section className="rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-sky-400" />
              <h1 className="text-xl sm:text-2xl font-bold text-white">
                Internships & Entry-Level Opportunities
              </h1>
            </div>
            <p className="text-sm text-slate-400 mt-1">
              Search live public openings via Google Search grounding or explore matched roles from our sample demonstration catalog below.
            </p>
          </div>
          <span className="text-xs font-medium text-sky-300 shrink-0">
            Live Web Search · Verified Source Links
          </span>
        </div>

        <form onSubmit={handleLiveSearch} className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Role or Internship Program
            </label>
            <input
              type="text"
              value={liveQuery}
              onChange={(e) => setLiveQuery(e.target.value)}
              placeholder="e.g., Software Engineering Intern 2027"
              className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>
          <div className="md:col-span-4">
            <label className="block text-xs font-medium text-slate-300 mb-1">Location</label>
            <input
              type="text"
              value={liveLocation}
              onChange={(e) => setLiveLocation(e.target.value)}
              placeholder="e.g., Remote, San Francisco, India"
              className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>
          <div className="md:col-span-3 flex items-end">
            <button
              type="submit"
              disabled={liveLoading}
              className="w-full py-2 px-4 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              {liveLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Searching Web...
                </>
              ) : (
                <>
                  <Globe className="w-4 h-4" />
                  Find Live Openings
                </>
              )}
            </button>
          </div>
        </form>

        {liveError && (
          <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-200">
            {liveError}
          </div>
        )}

        {liveResult && (
          <div className="mt-5 pt-5 border-t border-slate-800/80 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-sky-300">
                Live Search Results (Real External Programs)
              </h2>
              <span className="text-xs text-slate-400">Grounded with Google Search</span>
            </div>
            <div className="text-sm text-slate-200 whitespace-pre-line leading-relaxed">
              {liveResult.summary}
            </div>
            {liveResult.sources.length > 0 && (
              <div>
                <p className="text-xs font-medium text-slate-400 mb-2">Verified Source Links:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {liveResult.sources.map((src) => (
                    <a
                      key={src.url}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#070B14]/70 px-3 py-2 text-xs text-sky-300 hover:border-sky-500/60 hover:text-sky-200"
                    >
                      <span className="truncate">{src.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Sample Demonstration Opportunities Catalog */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
            <div>
              <h2 className="text-base font-semibold text-white">
                Curated Role Recommendations (Sample Demonstration Data)
              </h2>
              <p className="text-xs text-amber-300/90 mt-1 inline-flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 shrink-0" />
                These listings are illustrative sample data for skill-matching and preparation; use Live Search above for real-time postings.
              </p>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#070B14] border border-slate-800">
              {(["all", "Internship", "Entry-Level", "saved"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === tab
                      ? "bg-violet-600 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {tab === "all" ? "All Roles" : tab === "saved" ? `Saved (${savedIds.length})` : tab}
                </button>
              ))}
            </div>

            <div className="relative flex-1 sm:max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter by role, company, or skill..."
                className="w-full rounded-lg border border-slate-800 bg-[#070B14] pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div className="mt-4 divide-y divide-slate-800/80">
            {scoredOpportunities.length > 0 ? (
              scoredOpportunities.map(({ opp, matchedSkills, matchPct }) => {
                const isSaved = savedIds.includes(opp.id);
                const isApplied = appliedIds.includes(opp.id);
                const isSelected = selectedOpp?.id === opp.id;

                return (
                  <div
                    key={opp.id}
                    className={`py-5 first:pt-2 last:pb-0 transition-colors ${
                      isSelected ? "bg-violet-950/15 -mx-3 px-3 rounded-lg" : ""
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <Briefcase className="w-4 h-4 text-violet-400 shrink-0" />
                          <h3 className="text-sm font-semibold text-white">{opp.title}</h3>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">
                          {opp.company} · {opp.location} · {opp.workMode} · {opp.compensation} ·{" "}
                          <span className="text-amber-300/90">{opp.postedLabel}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono text-xs font-semibold text-sky-300 tabular-nums">
                          {matchPct}% match
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleSave(opp.id)}
                          aria-label={isSaved ? "Remove saved role" : "Save role"}
                          className="p-1.5 rounded-md border border-slate-800 text-slate-300 hover:border-violet-500/60 hover:text-white cursor-pointer"
                        >
                          {isSaved ? (
                            <BookmarkCheck className="w-4 h-4 text-violet-400" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-300 mt-2.5 leading-relaxed">
                      {opp.description}
                    </p>

                    <p className="text-xs text-slate-400 mt-2">
                      Required skills: {opp.requiredSkills.join(" · ")} (Matched {matchedSkills.length}/
                      {opp.requiredSkills.length})
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Best for: {opp.recommendedYears.join(" · ")} · {opp.durationOrLevel}
                    </p>

                    <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleInspectFit(opp)}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-white inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                        AI Fit & Interview Prep
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleApplied(opp.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border inline-flex items-center gap-1.5 cursor-pointer ${
                          isApplied
                            ? "border-emerald-500/50 bg-emerald-950/25 text-emerald-300"
                            : "border-slate-700 text-slate-300 hover:text-white"
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {isApplied ? "Marked Applied" : "Track as Applied"}
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-slate-400 py-8 text-center">
                No matching roles found. Clear your filters or try Live Web Search above.
              </p>
            )}
          </div>
        </div>

        {/* Fit Brief Panel */}
        <div className="xl:col-span-5 rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
          <h2 className="text-base font-semibold text-white">AI Role Fit & Preparation Brief</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Select AI Fit & Interview Prep on any role to generate tailored talking points
          </p>

          {fitLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin text-violet-400" />
              <span className="text-xs">Preparing tailored strategy...</span>
            </div>
          ) : fitError ? (
            <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-200">
              {fitError}
            </div>
          ) : selectedOpp && fitBrief ? (
            <div className="mt-5 space-y-5">
              <div className="pb-4 border-b border-slate-800/80">
                <h3 className="text-sm font-semibold text-white">{selectedOpp.title}</h3>
                <p className="text-xs text-sky-400 mt-0.5">
                  {selectedOpp.company} · Sample Demonstration Role
                </p>
                <p className="text-sm text-slate-200 mt-2.5 leading-relaxed">{fitBrief.fitSummary}</p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-200 mb-2">
                  Key Talking Points for Your Profile
                </h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-300">
                  {fitBrief.talkingPoints.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="font-mono text-sky-400">0{i + 1}.</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-200 mb-2">
                  Likely Technical Interview Focus
                </h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-300">
                  {fitBrief.interviewFocus.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-violet-400 mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-800/80">
                <h4 className="text-xs font-semibold text-slate-200 mb-1.5">
                  Recruiter Intro Pitch Draft
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed bg-[#070B14] border border-slate-800 rounded-lg p-3.5">
                  {fitBrief.pitchDraft}
                </p>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center">
              <Sparkles className="w-8 h-8 text-violet-400 mx-auto mb-2.5" />
              <p className="text-sm text-slate-400">
                Click AI Fit & Interview Prep on a listing to generate talking points and a tailored pitch.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

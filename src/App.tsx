import { useEffect, useMemo, useState } from "react";
import { Menu, Compass } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type {
  CareerAssessmentResult,
  CareerOSState,
  CareerRoadmap,
  MentorMessage,
  NavSection,
  ResumeAnalysisResult,
  SkillGapResult,
  StudentProfile,
} from "./types/career";
import { INITIAL_CAREER_OS_STATE, SAMPLE_OPPORTUNITIES } from "./data/careerDefaults";
import { Sidebar } from "./components/Sidebar";
import { DashboardView } from "./components/DashboardView";
import { AssessmentView } from "./components/AssessmentView";
import { RoadmapView } from "./components/RoadmapView";
import { SkillAnalyzerView } from "./components/SkillAnalyzerView";
import { ResumeAnalyzerView } from "./components/ResumeAnalyzerView";
import { OpportunitiesView } from "./components/OpportunitiesView";
import { MentorView } from "./components/MentorView";

const STORAGE_KEY = "careeros_state_v1";

const SECTION_LABELS: Record<NavSection, string> = {
  dashboard: "Dashboard",
  assessment: "Career Assessment",
  roadmap: "Roadmap",
  skills: "Skill Analyzer",
  resume: "Resume Analyzer",
  opportunities: "Opportunities",
  mentor: "AI Mentor",
};

function loadInitialState(): CareerOSState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_CAREER_OS_STATE;
    const parsed = JSON.parse(raw) as Partial<CareerOSState>;
    return {
      ...INITIAL_CAREER_OS_STATE,
      ...parsed,
      profile: {
        ...INITIAL_CAREER_OS_STATE.profile,
        ...(parsed.profile ?? {}),
      },
    };
  } catch {
    return INITIAL_CAREER_OS_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<CareerOSState>(loadInitialState);
  const [activeSection, setActiveSection] = useState<NavSection>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted storage modes
    }
  }, [state]);

  const readinessScore = useMemo(() => {
    const baseScore = state.assessment?.readinessBaseline ?? 52;
    const allMilestones = state.roadmap?.stages.flatMap((s) => s.milestones) ?? [];
    const roadmapRatio =
      allMilestones.length > 0
        ? state.completedMilestoneIds.filter((id) =>
            allMilestones.some((m) => m.id === id)
          ).length / allMilestones.length
        : 0;
    const skillScore = state.skillGap?.matchPercentage ?? 60;
    const resumeComponent = state.resumeAnalysis?.atsScore ?? baseScore;

    const weighted =
      baseScore * 0.25 +
      roadmapRatio * 100 * 0.3 +
      skillScore * 0.25 +
      resumeComponent * 0.2;

    return Math.max(10, Math.min(99, Math.round(weighted)));
  }, [state]);

  const handleUpdateProfile = (profile: StudentProfile) => {
    setState((prev) => ({ ...prev, profile }));
  };

  const handleApplyPreset = (presetProfile: StudentProfile) => {
    setState((prev) => ({
      ...prev,
      profile: presetProfile,
    }));
  };

  const handleAssessmentComplete = (assessment: CareerAssessmentResult) => {
    setState((prev) => ({
      ...prev,
      assessment,
      profile: {
        ...prev.profile,
        targetRole: assessment.recommendedPaths[0]?.title || prev.profile.targetRole,
      },
    }));
  };

  const handleSelectCareerPath = (roleTitle: string) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, targetRole: roleTitle },
    }));
  };

  const handleRoadmapGenerated = (roadmap: CareerRoadmap, targetRole: string) => {
    setState((prev) => ({
      ...prev,
      roadmap,
      completedMilestoneIds: [],
      profile: { ...prev.profile, targetRole },
    }));
  };

  const handleToggleMilestone = (milestoneId: string) => {
    setState((prev) => {
      const exists = prev.completedMilestoneIds.includes(milestoneId);
      const completedMilestoneIds = exists
        ? prev.completedMilestoneIds.filter((id) => id !== milestoneId)
        : [...prev.completedMilestoneIds, milestoneId];
      return { ...prev, completedMilestoneIds };
    });
  };

  const handleLogStudyHour = (dayIndex: number) => {
    setState((prev) => ({
      ...prev,
      weeklyActivity: prev.weeklyActivity.map((item, idx) =>
        idx === dayIndex
          ? { ...item, hours: Math.min(10, Number((item.hours + 0.5).toFixed(1))) }
          : item
      ),
    }));
  };

  const handleUpdateSkills = (skills: string[]) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, skills },
    }));
  };

  const handleSkillGapComplete = (
    skillGap: SkillGapResult,
    targetRole: string,
    targetCompany: string
  ) => {
    setState((prev) => ({
      ...prev,
      skillGap,
      profile: { ...prev.profile, targetRole, targetCompany },
    }));
  };

  const handleResumeAnalysisComplete = (resumeAnalysis: ResumeAnalysisResult) => {
    setState((prev) => ({
      ...prev,
      resumeAnalysis,
    }));
  };

  const handleToggleSaveOpportunity = (id: string) => {
    setState((prev) => {
      const exists = prev.savedOpportunityIds.includes(id);
      return {
        ...prev,
        savedOpportunityIds: exists
          ? prev.savedOpportunityIds.filter((item) => item !== id)
          : [...prev.savedOpportunityIds, id],
      };
    });
  };

  const handleToggleAppliedOpportunity = (id: string) => {
    setState((prev) => {
      const exists = prev.appliedOpportunityIds.includes(id);
      return {
        ...prev,
        appliedOpportunityIds: exists
          ? prev.appliedOpportunityIds.filter((item) => item !== id)
          : [...prev.appliedOpportunityIds, id],
      };
    });
  };

  const handleAppendMentorMessages = (userMsg: MentorMessage, assistantMsg: MentorMessage) => {
    setState((prev) => ({
      ...prev,
      mentorMessages: [...prev.mentorMessages, userMsg, assistantMsg],
    }));
  };

  const handleResetChat = () => {
    setState((prev) => ({
      ...prev,
      mentorMessages: INITIAL_CAREER_OS_STATE.mentorMessages,
    }));
  };

  const handleResetWorkspace = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_CAREER_OS_STATE);
    setActiveSection("dashboard");
  };

  return (
    <div className="min-h-screen flex bg-[#070B14] bg-[radial-gradient(ellipse_at_top_left,rgba(109,40,217,0.16),transparent_48%),radial-gradient(ellipse_at_bottom_right,rgba(37,99,235,0.11),transparent_45%)] text-slate-100">
      <Sidebar
        activeSection={activeSection}
        profile={state.profile}
        readinessScore={readinessScore}
        mobileOpen={mobileMenuOpen}
        onSelectSection={setActiveSection}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onResetWorkspace={handleResetWorkspace}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="h-16 px-4 sm:px-8 border-b border-slate-800/80 bg-[#070B14]/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 text-slate-300 hover:text-white rounded-lg border border-slate-800 cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-500 hidden sm:inline">CareerOS</span>
              <span className="text-slate-600 hidden sm:inline">/</span>
              <span className="font-semibold text-white truncate">
                {SECTION_LABELS[activeSection]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden md:inline text-xs text-slate-400 whitespace-nowrap">
              Target: <span className="text-slate-200">{state.profile.targetRole}</span>
            </span>
            <button
              type="button"
              onClick={() =>
                setActiveSection(activeSection === "assessment" ? "roadmap" : "assessment")
              }
              className="px-3.5 py-2 text-xs font-semibold text-white rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              {activeSection === "assessment" ? "View Roadmap" : "Career Assessment"}
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 px-4 sm:px-8 py-6 max-w-[1440px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeSection === "dashboard" && (
                <DashboardView
                  state={state}
                  readinessScore={readinessScore}
                  opportunities={SAMPLE_OPPORTUNITIES}
                  onNavigate={setActiveSection}
                  onToggleMilestone={handleToggleMilestone}
                  onLogStudyHour={handleLogStudyHour}
                  onApplyPreset={handleApplyPreset}
                />
              )}

              {activeSection === "assessment" && (
                <AssessmentView
                  profile={state.profile}
                  assessment={state.assessment}
                  onUpdateProfile={handleUpdateProfile}
                  onAssessmentComplete={handleAssessmentComplete}
                  onSelectCareerPath={handleSelectCareerPath}
                  onNavigate={setActiveSection}
                />
              )}

              {activeSection === "roadmap" && (
                <RoadmapView
                  profile={state.profile}
                  roadmap={state.roadmap}
                  completedMilestoneIds={state.completedMilestoneIds}
                  onRoadmapGenerated={handleRoadmapGenerated}
                  onToggleMilestone={handleToggleMilestone}
                />
              )}

              {activeSection === "skills" && (
                <SkillAnalyzerView
                  profile={state.profile}
                  skillGap={state.skillGap}
                  onUpdateSkills={handleUpdateSkills}
                  onSkillGapComplete={handleSkillGapComplete}
                />
              )}

              {activeSection === "resume" && (
                <ResumeAnalyzerView
                  profile={state.profile}
                  resumeAnalysis={state.resumeAnalysis}
                  onAnalysisComplete={handleResumeAnalysisComplete}
                />
              )}

              {activeSection === "opportunities" && (
                <OpportunitiesView
                  profile={state.profile}
                  opportunities={SAMPLE_OPPORTUNITIES}
                  savedIds={state.savedOpportunityIds}
                  appliedIds={state.appliedOpportunityIds}
                  onToggleSave={handleToggleSaveOpportunity}
                  onToggleApplied={handleToggleAppliedOpportunity}
                />
              )}

              {activeSection === "mentor" && (
                <MentorView
                  profile={state.profile}
                  readinessScore={readinessScore}
                  messages={state.mentorMessages}
                  onAppendMessages={handleAppendMentorMessages}
                  onResetChat={handleResetChat}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

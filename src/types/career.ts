export type NavSection =
  | "dashboard"
  | "assessment"
  | "roadmap"
  | "skills"
  | "resume"
  | "opportunities"
  | "mentor";

export type AcademicYear =
  | "1st Year (Freshman)"
  | "2nd Year (Sophomore)"
  | "3rd Year (Junior)"
  | "4th Year (Final Year)"
  | "Graduate Student";

export interface StudentProfile {
  name: string;
  educationYear: AcademicYear;
  major: string;
  targetRole: string;
  targetCompany: string;
  interests: string[];
  skills: string[];
  strengths: string[];
  careerGoals: string;
  weeklyHours: number;
  workStyle: "Product & User-Facing" | "Systems & Infrastructure" | "Data & AI Research" | "Balanced";
}

export interface RecommendedCareerPath {
  title: string;
  matchScore: number;
  salaryRange: string;
  demandLevel: string;
  timeToReady: string;
  whyItFits: string;
  keySkills: string[];
  entryRoles: string[];
}

export interface CareerAssessmentResult {
  summary: string;
  readinessBaseline: number;
  recommendedPaths: RecommendedCareerPath[];
  immediateNextSteps: string[];
  generatedAt: string;
}

export interface RoadmapProject {
  title: string;
  description: string;
  deliverable: string;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  description: string;
  estimatedHours: number;
}

export interface RoadmapStage {
  stageName: "Beginner" | "Intermediate" | "Advanced" | string;
  duration: string;
  focusSummary: string;
  technologies: string[];
  projects: RoadmapProject[];
  milestones: RoadmapMilestone[];
}

export interface CareerRoadmap {
  roleTitle: string;
  estimatedWeeks: number;
  overview: string;
  stages: RoadmapStage[];
  generatedAt: string;
}

export interface SkillComparison {
  name: string;
  currentProficiency: number;
  requiredProficiency: number;
}

export interface LearningResource {
  title: string;
  provider: string;
  type: string;
  estimatedTime: string;
  url: string;
}

export interface MissingSkillGap {
  name: string;
  priority: "Critical" | "High" | "Nice to have" | string;
  currentProficiency: number;
  requiredProficiency: number;
  whyItMatters: string;
  learningResources: LearningResource[];
}

export interface SkillGapResult {
  targetRole: string;
  targetCompany: string;
  matchPercentage: number;
  readinessVerdict: string;
  companyInsights: string;
  matchedSkills: SkillComparison[];
  missingSkills: MissingSkillGap[];
  generatedAt: string;
}

export interface ResumeStrength {
  title: string;
  detail: string;
}

export interface ResumeImprovement {
  section: string;
  priority: string;
  issue: string;
  suggestion: string;
}

export interface AtsCheckItem {
  check: string;
  passed: boolean;
  note: string;
}

export interface BulletRewrite {
  before: string;
  after: string;
  reason: string;
}

export interface ResumeAnalysisResult {
  overallScore: number;
  atsScore: number;
  impactScore: number;
  clarityScore: number;
  candidateSummary: string;
  strengths: ResumeStrength[];
  improvements: ResumeImprovement[];
  atsChecklist: AtsCheckItem[];
  missingKeywords: string[];
  rewrittenBullets: BulletRewrite[];
  fileName?: string;
  analyzedAt: string;
}

export interface OpportunityItem {
  id: string;
  title: string;
  company: string;
  location: string;
  type: "Internship" | "Entry-Level";
  workMode: "Remote" | "Hybrid" | "On-site";
  compensation: string;
  durationOrLevel: string;
  description: string;
  requiredSkills: string[];
  recommendedYears: string[];
  sourceType: "sample";
  postedLabel: string;
}

export interface LiveOpportunitySearchResult {
  summary: string;
  sources: Array<{ title: string; url: string }>;
  searchedAt: string;
}

export interface OpportunityFitBrief {
  fitSummary: string;
  talkingPoints: string[];
  interviewFocus: string[];
  pitchDraft: string;
}

export interface MentorMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  followUpQuestions?: string[];
}

export interface WeeklyStudyPoint {
  day: string;
  hours: number;
  milestones: number;
}

export interface CareerOSState {
  profile: StudentProfile;
  assessment: CareerAssessmentResult | null;
  roadmap: CareerRoadmap | null;
  completedMilestoneIds: string[];
  skillGap: SkillGapResult | null;
  resumeAnalysis: ResumeAnalysisResult | null;
  savedOpportunityIds: string[];
  appliedOpportunityIds: string[];
  mentorMessages: MentorMessage[];
  weeklyActivity: WeeklyStudyPoint[];
}

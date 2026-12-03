import type {
  CareerAssessmentResult,
  CareerRoadmap,
  LiveOpportunitySearchResult,
  MentorMessage,
  OpportunityFitBrief,
  ResumeAnalysisResult,
  SkillGapResult,
  StudentProfile,
} from "../types/career";

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }
  return data as T;
}

export async function runCareerAssessment(
  profile: StudentProfile
): Promise<CareerAssessmentResult> {
  const result = await postJson<Omit<CareerAssessmentResult, "generatedAt">>("/api/career/assess", {
    name: profile.name,
    educationYear: profile.educationYear,
    major: profile.major,
    interests: profile.interests,
    currentSkills: profile.skills,
    strengths: profile.strengths,
    careerGoals: profile.careerGoals,
    weeklyHours: profile.weeklyHours,
    workStyle: profile.workStyle,
  });

  return {
    ...result,
    generatedAt: new Date().toISOString(),
  };
}

export async function generateCareerRoadmap(params: {
  targetRole: string;
  currentLevel: string;
  educationYear: string;
  currentSkills: string[];
  weeklyHours: number;
}): Promise<CareerRoadmap> {
  const result = await postJson<Omit<CareerRoadmap, "generatedAt">>("/api/career/roadmap", params);
  return {
    ...result,
    generatedAt: new Date().toISOString(),
  };
}

export async function analyzeSkillGap(params: {
  targetRole: string;
  targetCompany: string;
  currentSkills: string[];
  experienceLevel: string;
}): Promise<SkillGapResult> {
  const result = await postJson<Omit<SkillGapResult, "generatedAt">>("/api/career/skill-gap", params);
  return {
    ...result,
    generatedAt: new Date().toISOString(),
  };
}

export async function analyzeResume(params: {
  resumeText?: string;
  fileBase64?: string;
  mimeType?: string;
  fileName?: string;
  targetRole: string;
}): Promise<ResumeAnalysisResult> {
  const result = await postJson<Omit<ResumeAnalysisResult, "analyzedAt">>(
    "/api/career/resume-analyze",
    params
  );
  return {
    ...result,
    fileName: params.fileName,
    analyzedAt: new Date().toISOString(),
  };
}

export async function searchLiveOpportunities(params: {
  roleQuery: string;
  location: string;
  skills: string[];
}): Promise<LiveOpportunitySearchResult> {
  const result = await postJson<Omit<LiveOpportunitySearchResult, "searchedAt">>(
    "/api/career/opportunities/search",
    params
  );
  return {
    ...result,
    searchedAt: new Date().toISOString(),
  };
}

export async function getOpportunityFitBrief(params: {
  roleTitle: string;
  company: string;
  requiredSkills: string[];
  studentSkills: string[];
  studentYear: string;
}): Promise<OpportunityFitBrief> {
  return postJson<OpportunityFitBrief>("/api/career/opportunities/fit", params);
}

export async function sendMentorMessage(params: {
  messages: Pick<MentorMessage, "role" | "content">[];
  studentContext: {
    name: string;
    educationYear: string;
    major: string;
    targetRole: string;
    skills: string[];
    readinessScore: number;
  };
}): Promise<{ reply: string; followUpQuestions: string[] }> {
  return postJson<{ reply: string; followUpQuestions: string[] }>("/api/career/mentor", params);
}

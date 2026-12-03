import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = "gemini-4-hydrogen";

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      if ((status === 429 || status === 503) && attempt < maxRetries) {
        const delayMs = 600 * Math.pow(2, attempt);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

function formatApiError(err: unknown): { status: number; message: string } {
  const e = err as { status?: number; message?: string };
  const status = typeof e?.status === "number" ? e.status : 500;
  const rawMessage = e?.message || "An unexpected AI service error occurred.";

  if (status === 403 || rawMessage.includes("PERMISSION_DENIED") || rawMessage.includes("API_KEY_INVALID")) {
    return {
      status: 403,
      message: "Gemini API key permission issue. Please verify your API key in Settings > Secrets.",
    };
  }
  if (status === 429 || rawMessage.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message: "AI request quota reached temporarily. Please wait a moment and try again.",
    };
  }
  if (status === 404 || rawMessage.includes("NOT_FOUND")) {
    return {
      status: 502,
      message: "Requested AI model is currently unavailable. Please try again shortly.",
    };
  }
  return { status: status >= 400 && status < 600 ? status : 500, message: rawMessage };
}

function safeJsonParse<T>(raw: string | undefined, fallbackError: string): T {
  if (!raw) {
    throw new Error(fallbackError);
  }
  const cleaned = raw.trim().replace(/^```json\s*/i, "").replace(/```$/, "").trim();
  return JSON.parse(cleaned) as T;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "8mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({
      ok: true,
      configured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // 1. AI Career Assessment
  app.post("/api/career/assess", async (req: Request, res: Response) => {
    try {
      const {
        name,
        educationYear,
        major,
        interests,
        currentSkills,
        strengths,
        careerGoals,
        weeklyHours,
        workStyle,
      } = req.body ?? {};

      if (!educationYear || !major || (!Array.isArray(interests) && !careerGoals)) {
        res.status(400).json({ error: "Please provide your academic year, major, and interests or goals." });
        return;
      }

      const ai = getAiClient();
      const prompt = `Analyze this college student's profile and recommend 3 tailored career paths:
Student Name: ${String(name || "Student").slice(0, 80)}
Academic Standing: ${String(educationYear).slice(0, 60)}
Major / Discipline: ${String(major).slice(0, 120)}
Interests: ${Array.isArray(interests) ? interests.slice(0, 12).join(", ") : String(interests || "")}
Current Skills: ${Array.isArray(currentSkills) ? currentSkills.slice(0, 20).join(", ") : String(currentSkills || "")}
Personal Strengths: ${Array.isArray(strengths) ? strengths.slice(0, 10).join(", ") : String(strengths || "")}
Work Style Preference: ${String(workStyle || "Balanced")}
Weekly Study Commitment: ${Number(weeklyHours) || 10} hours/week
Career Goals: ${String(careerGoals || "Explore high-growth roles and prepare for internships").slice(0, 600)}

Provide practical, encouraging, realistic career advice calibrated to their exact college year (e.g., exploratory projects for 1st-year, internship prep & interview depth for 3rd/4th-year).`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction:
              "You are CareerOS, a senior university career strategist and technical mentor. Return structured JSON strictly matching the schema. Be concrete, realistic, and tailored to college students.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING, description: "3-4 sentence synthesis of the student's strengths and trajectory." },
                readinessBaseline: { type: Type.INTEGER, description: "Estimated starting career readiness score from 0 to 100." },
                recommendedPaths: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      matchScore: { type: Type.INTEGER },
                      salaryRange: { type: Type.STRING },
                      demandLevel: { type: Type.STRING },
                      timeToReady: { type: Type.STRING },
                      whyItFits: { type: Type.STRING },
                      keySkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                      entryRoles: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                    required: ["title", "matchScore", "salaryRange", "demandLevel", "timeToReady", "whyItFits", "keySkills", "entryRoles"],
                  },
                },
                immediateNextSteps: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ["summary", "readinessBaseline", "recommendedPaths", "immediateNextSteps"],
            },
          },
        })
      );

      const data = safeJsonParse(response.text, "Failed to parse career assessment response.");
      res.json(data);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 2. Personalized Career Roadmap
  app.post("/api/career/roadmap", async (req: Request, res: Response) => {
    try {
      const { targetRole, currentLevel, educationYear, currentSkills, weeklyHours } = req.body ?? {};
      if (!targetRole || typeof targetRole !== "string") {
        res.status(400).json({ error: "Target career role is required." });
        return;
      }

      const ai = getAiClient();
      const prompt = `Build a comprehensive, step-by-step career learning roadmap for a college student.
Target Role: ${targetRole.slice(0, 120)}
Current Experience Level: ${String(currentLevel || "Beginner").slice(0, 60)}
Academic Year: ${String(educationYear || "2nd Year").slice(0, 60)}
Existing Skills: ${Array.isArray(currentSkills) ? currentSkills.slice(0, 20).join(", ") : "Foundational coursework"}
Available Time: ${Number(weeklyHours) || 10} hours/week

Divide the roadmap into exactly 3 stages: Beginner, Intermediate, and Advanced. Each stage should include recommended technologies, 2 concrete portfolio-worthy projects, and 4 actionable milestones with realistic hour estimates.`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction:
              "You are CareerOS Curriculum Architect. Generate structured, modern, industry-accurate learning roadmaps for college students aiming for internships and entry-level roles.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                roleTitle: { type: Type.STRING },
                estimatedWeeks: { type: Type.INTEGER },
                overview: { type: Type.STRING },
                stages: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      stageName: { type: Type.STRING, description: "Beginner, Intermediate, or Advanced" },
                      duration: { type: Type.STRING },
                      focusSummary: { type: Type.STRING },
                      technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
                      projects: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            title: { type: Type.STRING },
                            description: { type: Type.STRING },
                            deliverable: { type: Type.STRING },
                          },
                          required: ["title", "description", "deliverable"],
                        },
                      },
                      milestones: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            id: { type: Type.STRING },
                            title: { type: Type.STRING },
                            description: { type: Type.STRING },
                            estimatedHours: { type: Type.INTEGER },
                          },
                          required: ["id", "title", "description", "estimatedHours"],
                        },
                      },
                    },
                    required: ["stageName", "duration", "focusSummary", "technologies", "projects", "milestones"],
                  },
                },
              },
              required: ["roleTitle", "estimatedWeeks", "overview", "stages"],
            },
          },
        })
      );

      const data = safeJsonParse(response.text, "Failed to parse roadmap response.");
      res.json(data);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 3. AI Skill Gap Analyzer
  app.post("/api/career/skill-gap", async (req: Request, res: Response) => {
    try {
      const { targetRole, targetCompany, currentSkills, experienceLevel } = req.body ?? {};
      if (!targetRole || typeof targetRole !== "string") {
        res.status(400).json({ error: "Please specify a target role." });
        return;
      }

      const ai = getAiClient();
      const prompt = `Perform an industry-calibrated Skill Gap Analysis for a college student.
Target Role: ${targetRole.slice(0, 120)}
Target Company / Tier: ${String(targetCompany || "Top Tech / High-Growth Startup").slice(0, 120)}
Student's Experience Level: ${String(experienceLevel || "College Student / Internship Applicant").slice(0, 80)}
Student's Existing Skills: ${Array.isArray(currentSkills) && currentSkills.length > 0 ? currentSkills.slice(0, 25).join(", ") : "None listed yet"}

Compare the student's existing skills against real hiring expectations for this role & company. Identify matched skills (with current vs required proficiency 0-100), missing/underdeveloped skills (with priority Critical, High, or Nice to have, why it matters, and 2 high-quality real learning resources with valid reference URLs like official docs, roadmap.sh, Coursera, freeCodeCamp, MIT OCW, Kaggle, etc.), and specific company hiring insights.`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction:
              "You are CareerOS Technical Recruiter & Skills Analyst. Provide accurate, actionable skill gap diagnostics and real, well-known educational resources.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                targetRole: { type: Type.STRING },
                targetCompany: { type: Type.STRING },
                matchPercentage: { type: Type.INTEGER },
                readinessVerdict: { type: Type.STRING },
                companyInsights: { type: Type.STRING },
                matchedSkills: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      currentProficiency: { type: Type.INTEGER },
                      requiredProficiency: { type: Type.INTEGER },
                    },
                    required: ["name", "currentProficiency", "requiredProficiency"],
                  },
                },
                missingSkills: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      priority: { type: Type.STRING, description: "Critical, High, or Nice to have" },
                      currentProficiency: { type: Type.INTEGER },
                      requiredProficiency: { type: Type.INTEGER },
                      whyItMatters: { type: Type.STRING },
                      learningResources: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            title: { type: Type.STRING },
                            provider: { type: Type.STRING },
                            type: { type: Type.STRING },
                            estimatedTime: { type: Type.STRING },
                            url: { type: Type.STRING },
                          },
                          required: ["title", "provider", "type", "estimatedTime", "url"],
                        },
                      },
                    },
                    required: ["name", "priority", "currentProficiency", "requiredProficiency", "whyItMatters", "learningResources"],
                  },
                },
              },
              required: ["targetRole", "targetCompany", "matchPercentage", "readinessVerdict", "companyInsights", "matchedSkills", "missingSkills"],
            },
          },
        })
      );

      const data = safeJsonParse(response.text, "Failed to parse skill gap response.");
      res.json(data);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 4. Resume Analyzer (Supports text OR uploaded PDF/TXT/MD via base64 inlineData)
  app.post("/api/career/resume-analyze", async (req: Request, res: Response) => {
    try {
      const { resumeText, fileBase64, mimeType, fileName, targetRole } = req.body ?? {};
      const cleanRole = String(targetRole || "Software Engineering / Tech Intern").slice(0, 120);

      if (!resumeText && !fileBase64) {
        res.status(400).json({ error: "Please upload a PDF/TXT resume or paste your resume content." });
        return;
      }

      const ai = getAiClient();
      const instructions = `Analyze this student resume for the target role: "${cleanRole}".
Evaluate ATS compatibility, quantified impact, technical clarity, formatting/structure, strengths, areas for improvement, missing keywords, and provide concrete before-and-after bullet rewrites.`;

      let contents: string | { parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> };

      if (fileBase64 && typeof fileBase64 === "string") {
        const allowedMimeTypes = new Set(["application/pdf", "text/plain", "text/markdown"]);
        const resolvedMime = typeof mimeType === "string" && allowedMimeTypes.has(mimeType) ? mimeType : "application/pdf";
        if (fileBase64.length > 7_000_000) {
          res.status(400).json({ error: "Uploaded file is too large. Please upload a file under 5 MB." });
          return;
        }
        contents = {
          parts: [
            {
              inlineData: {
                mimeType: resolvedMime,
                data: fileBase64,
              },
            },
            {
              text: `${instructions}\nUploaded file name: ${String(fileName || "resume.pdf").slice(0, 120)}`,
            },
          ],
        };
      } else {
        contents = `${instructions}\n\nRESUME CONTENT:\n${String(resumeText).slice(0, 25000)}`;
      }

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents,
          config: {
            systemInstruction:
              "You are CareerOS ATS & Resume Coach for university students. Provide honest, constructive, specific resume diagnostics with actionable ATS improvements and rewritten bullet points.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                overallScore: { type: Type.INTEGER },
                atsScore: { type: Type.INTEGER },
                impactScore: { type: Type.INTEGER },
                clarityScore: { type: Type.INTEGER },
                candidateSummary: { type: Type.STRING },
                strengths: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      detail: { type: Type.STRING },
                    },
                    required: ["title", "detail"],
                  },
                },
                improvements: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      section: { type: Type.STRING },
                      priority: { type: Type.STRING },
                      issue: { type: Type.STRING },
                      suggestion: { type: Type.STRING },
                    },
                    required: ["section", "priority", "issue", "suggestion"],
                  },
                },
                atsChecklist: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      check: { type: Type.STRING },
                      passed: { type: Type.BOOLEAN },
                      note: { type: Type.STRING },
                    },
                    required: ["check", "passed", "note"],
                  },
                },
                missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                rewrittenBullets: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      before: { type: Type.STRING },
                      after: { type: Type.STRING },
                      reason: { type: Type.STRING },
                    },
                    required: ["before", "after", "reason"],
                  },
                },
              },
              required: [
                "overallScore",
                "atsScore",
                "impactScore",
                "clarityScore",
                "candidateSummary",
                "strengths",
                "improvements",
                "atsChecklist",
                "missingKeywords",
                "rewrittenBullets",
              ],
            },
          },
        })
      );

      const data = safeJsonParse(response.text, "Failed to parse resume analysis response.");
      res.json(data);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 5. Live Opportunities Search (Google Search Grounding)
  app.post("/api/career/opportunities/search", async (req: Request, res: Response) => {
    try {
      const { roleQuery, location, skills } = req.body ?? {};
      const query = String(roleQuery || "Software Engineering Intern").slice(0, 140);
      const loc = String(location || "Remote or United States").slice(0, 80);
      const skillText = Array.isArray(skills) ? skills.slice(0, 10).join(", ") : "";

      const ai = getAiClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Find current real internship and entry-level opportunities for a college student searching for: "${query}" in "${loc}". Student skills: ${skillText || "Computer Science fundamentals"}. Summarize 4-6 real active job boards, company university programs, or currently open internships with required skills and application tips.`,
          config: {
            tools: [{ googleSearch: {} }],
          },
        })
      );

      const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const sources = rawChunks
        .map((chunk) => chunk.web)
        .filter((w): w is { uri: string; title?: string } => Boolean(w?.uri))
        .slice(0, 8)
        .map((w) => ({
          title: w.title || "Opportunity Link",
          url: w.uri,
        }));

      res.json({
        summary: response.text || "Live opportunities retrieved.",
        sources,
      });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 6. Opportunity Fit Brief
  app.post("/api/career/opportunities/fit", async (req: Request, res: Response) => {
    try {
      const { roleTitle, company, requiredSkills, studentSkills, studentYear } = req.body ?? {};
      if (!roleTitle || !company) {
        res.status(400).json({ error: "Role title and company are required." });
        return;
      }

      const ai = getAiClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Create a tailored application brief for a ${String(studentYear || "college")} student applying to "${roleTitle}" at "${company}".
Required Skills: ${Array.isArray(requiredSkills) ? requiredSkills.join(", ") : ""}
Student Skills: ${Array.isArray(studentSkills) ? studentSkills.join(", ") : ""}`,
          config: {
            systemInstruction: "You are CareerOS Application Coach. Return concise, practical preparation guidance in JSON.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                fitSummary: { type: Type.STRING },
                talkingPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                interviewFocus: { type: Type.ARRAY, items: { type: Type.STRING } },
                pitchDraft: { type: Type.STRING },
              },
              required: ["fitSummary", "talkingPoints", "interviewFocus", "pitchDraft"],
            },
          },
        })
      );

      const data = safeJsonParse(response.text, "Failed to generate application brief.");
      res.json(data);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 7. AI Career Mentor Chatbot
  app.post("/api/career/mentor", async (req: Request, res: Response) => {
    try {
      const { messages, studentContext } = req.body ?? {};
      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: "Message history is required." });
        return;
      }

      const ai = getAiClient();
      const recentHistory = messages.slice(-12).map((m: { role?: string; content?: string }) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: String(m.content || "").slice(0, 4000) }],
      }));

      const ctx = studentContext || {};
      const systemInstruction = `You are CareerOS Mentor, a practical, empathetic, high-signal AI career coach for college students.
Active Student Profile:
- Name: ${String(ctx.name || "Student")}
- Year: ${String(ctx.educationYear || "Undergraduate")}
- Major: ${String(ctx.major || "Computer Science & Engineering")}
- Target Career Role: ${String(ctx.targetRole || "Not selected yet")}
- Current Skills: ${Array.isArray(ctx.skills) && ctx.skills.length > 0 ? ctx.skills.join(", ") : "Exploring"}
- Career Readiness Score: ${Number(ctx.readinessScore ?? 0)}/100

Guidelines:
- Give concrete, actionable advice tailored to their academic year and target role.
- Use clean formatting (short paragraphs, bullet points, concrete examples or interview frameworks).
- Also provide 3 concise, relevant follow-up questions the student might ask next.`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: recentHistory,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reply: { type: Type.STRING },
                followUpQuestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ["reply", "followUpQuestions"],
            },
          },
        })
      );

      const data = safeJsonParse(response.text, "Failed to parse mentor response.");
      res.json(data);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CareerOS server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

import { useRef, useState } from "react";
import {
  FileSearch,
  Upload,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  FileText,
} from "lucide-react";
import type { ResumeAnalysisResult, StudentProfile } from "../types/career";
import { SAMPLE_RESUME_TEXT } from "../data/careerDefaults";
import { analyzeResume } from "../services/careerApi";
import { ReadinessRing } from "./Charts";

interface ResumeAnalyzerViewProps {
  profile: StudentProfile;
  resumeAnalysis: ResumeAnalysisResult | null;
  onAnalysisComplete: (result: ResumeAnalysisResult) => void;
}

export function ResumeAnalyzerView({
  profile,
  resumeAnalysis,
  onAnalysisComplete,
}: ResumeAnalyzerViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [targetRole, setTargetRole] = useState(profile.targetRole || "Software Engineering Intern");
  const [resumeText, setResumeText] = useState("");
  const [uploadedFile, setUploadedFile] = useState<{
    name: string;
    mimeType: string;
    base64: string;
    sizeLabel: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (file.size > 4.5 * 1024 * 1024) {
      setError("File size must be under 4.5 MB.");
      return;
    }

    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    const isText =
      file.type === "text/plain" ||
      file.type === "text/markdown" ||
      file.name.toLowerCase().endsWith(".txt") ||
      file.name.toLowerCase().endsWith(".md");

    if (!isPdf && !isText) {
      setError("Please upload a .pdf, .txt, or .md resume file, or paste your resume text below.");
      return;
    }

    if (isText) {
      const reader = new FileReader();
      reader.onload = () => {
        setResumeText(String(reader.result || ""));
        setUploadedFile(null);
      };
      reader.readAsText(file);
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        const resultStr = String(reader.result || "");
        const base64 = resultStr.includes(",") ? resultStr.split(",")[1] : resultStr;
        setUploadedFile({
          name: file.name,
          mimeType: "application/pdf",
          base64,
          sizeLabel: `${(file.size / 1024).toFixed(0)} KB`,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!uploadedFile && !resumeText.trim()) {
      setError("Upload a PDF/TXT resume or paste your resume content first.");
      return;
    }

    setLoading(true);
    try {
      const result = await analyzeResume(
        uploadedFile
          ? {
              fileBase64: uploadedFile.base64,
              mimeType: uploadedFile.mimeType,
              fileName: uploadedFile.name,
              targetRole: targetRole.trim(),
            }
          : {
              resumeText: resumeText.trim(),
              fileName: "Pasted Resume",
              targetRole: targetRole.trim(),
            }
      );
      onAnalysisComplete(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze resume.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">ATS & Resume Analyzer</h1>
            <p className="text-sm text-slate-400 mt-1">
              Upload your PDF or text resume to evaluate ATS compatibility, bullet impact, and missing keywords.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setUploadedFile(null);
              setResumeText(SAMPLE_RESUME_TEXT);
              setError(null);
            }}
            className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Load Sample Student Resume
          </button>
        </div>

        <form onSubmit={handleAnalyze} className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Target Role for ATS Matching
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Software Engineering Intern"
                className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
              />
            </div>

            {/* File Drop / Select Zone */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Upload Resume File (.pdf, .txt, .md)
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.md,application/pdf,text/plain"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full rounded-xl border border-dashed border-slate-700 hover:border-violet-500/80 bg-[#070B14]/70 p-6 text-center transition-colors cursor-pointer"
              >
                <Upload className="w-6 h-6 text-violet-400 mx-auto mb-2" />
                {uploadedFile ? (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-white flex items-center justify-center gap-1.5">
                      <FileText className="w-4 h-4 text-sky-400" />
                      {uploadedFile.name}
                    </p>
                    <p className="text-xs text-slate-400 font-mono">
                      {uploadedFile.sizeLabel} · Ready for AI inspection · Click to replace
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-slate-200">
                      Click to choose a PDF or text resume
                    </p>
                    <p className="text-xs text-slate-400">Max 4.5 MB · Parsed securely server-side</p>
                  </div>
                )}
              </button>
              {uploadedFile && (
                <button
                  type="button"
                  onClick={() => setUploadedFile(null)}
                  className="mt-2 text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  Clear uploaded PDF
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col">
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Or Paste Resume Text Directly
            </label>
            <textarea
              rows={8}
              value={resumeText}
              onChange={(e) => {
                setResumeText(e.target.value);
                if (e.target.value.trim()) setUploadedFile(null);
              }}
              placeholder="Paste your resume sections (Education, Skills, Experience, Projects)..."
              className="flex-1 w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 font-mono text-xs leading-relaxed"
            />
            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {error ? (
                <span className="text-xs text-rose-300">{error}</span>
              ) : (
                <span className="text-xs text-slate-400">
                  Evaluates ATS parsing, action verbs, quantified impact, and role keywords.
                </span>
              )}
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing Resume...
                  </>
                ) : (
                  <>
                    <FileSearch className="w-4 h-4" />
                    Analyze Resume
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Results */}
      {resumeAnalysis ? (
        <div className="space-y-6">
          {/* Score Row */}
          <section className="rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
            <div className="flex flex-col lg:flex-row lg:items-center gap-8">
              <div className="flex items-center gap-6">
                <ReadinessRing score={resumeAnalysis.overallScore} label="Overall" size={132} />
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-6">
                    <span className="text-slate-400">ATS Compatibility</span>
                    <span className="font-mono text-sm font-semibold text-sky-300 tabular-nums">
                      {resumeAnalysis.atsScore}/100
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-6">
                    <span className="text-slate-400">Quantified Impact</span>
                    <span className="font-mono text-sm font-semibold text-violet-300 tabular-nums">
                      {resumeAnalysis.impactScore}/100
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-6">
                    <span className="text-slate-400">Clarity & Structure</span>
                    <span className="font-mono text-sm font-semibold text-slate-200 tabular-nums">
                      {resumeAnalysis.clarityScore}/100
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex-1 lg:border-l lg:border-slate-800/80 lg:pl-8 space-y-2">
                <p className="text-xs text-slate-400">
                  Analyzed: {resumeAnalysis.fileName || "Resume"} · Target: {targetRole}
                </p>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {resumeAnalysis.candidateSummary}
                </p>
                {resumeAnalysis.missingKeywords.length > 0 && (
                  <p className="text-xs text-amber-300 pt-1">
                    Recommended ATS keywords to incorporate:{" "}
                    <span className="text-slate-200">
                      {resumeAnalysis.missingKeywords.join(" · ")}
                    </span>
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Strengths, Improvements, ATS Checklist */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
              <h2 className="text-base font-semibold text-white mb-4">Key Strengths</h2>
              <div className="divide-y divide-slate-800/80">
                {resumeAnalysis.strengths.map((item) => (
                  <div key={item.title} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-2 text-sm font-medium text-emerald-300">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{item.title}</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
              <h2 className="text-base font-semibold text-white mb-4">Areas to Improve</h2>
              <div className="divide-y divide-slate-800/80">
                {resumeAnalysis.improvements.map((imp, idx) => (
                  <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-white">{imp.section}</span>
                      <span className="text-xs text-amber-300">{imp.priority}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{imp.issue}</p>
                    <p className="text-xs text-slate-200 mt-1.5 leading-relaxed">
                      Fix: {imp.suggestion}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
              <h2 className="text-base font-semibold text-white mb-4">ATS Compatibility Checks</h2>
              <div className="divide-y divide-slate-800/80">
                {resumeAnalysis.atsChecklist.map((chk) => (
                  <div key={chk.check} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2 text-xs font-medium">
                      <span className="text-slate-200">{chk.check}</span>
                      {chk.passed ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Passed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-400 shrink-0">
                          <AlertCircle className="w-3.5 h-3.5" /> Needs work
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{chk.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Rewritten Bullet Examples */}
          {resumeAnalysis.rewrittenBullets.length > 0 && (
            <section className="rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
              <h2 className="text-base font-semibold text-white mb-4">
                Suggested Impact Bullet Rewrites
              </h2>
              <div className="divide-y divide-slate-800/80">
                {resumeAnalysis.rewrittenBullets.map((rw, idx) => (
                  <div key={idx} className="py-4 first:pt-0 last:pb-0 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                    <div className="lg:col-span-5">
                      <p className="text-[11px] font-medium text-slate-400 mb-1">Before</p>
                      <p className="text-xs text-slate-300 leading-relaxed">{rw.before}</p>
                    </div>
                    <div className="hidden lg:flex lg:col-span-1 justify-center">
                      <ArrowRight className="w-4 h-4 text-violet-400" />
                    </div>
                    <div className="lg:col-span-6">
                      <p className="text-[11px] font-medium text-sky-400 mb-1">After (Stronger ATS & Impact)</p>
                      <p className="text-xs sm:text-sm text-white leading-relaxed">{rw.after}</p>
                      <p className="text-[11px] text-slate-400 mt-1">{rw.reason}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-10 text-center">
          <FileSearch className="w-10 h-10 text-violet-400 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-white">Upload or Paste a Resume to Start</h3>
          <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">
            Upload a PDF/TXT file or click Load Sample Student Resume above to inspect ATS compatibility and bullet improvements.
          </p>
        </div>
      )}
    </div>
  );
}

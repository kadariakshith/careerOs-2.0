import { useEffect, useRef, useState } from "react";
import { Send, Loader2, Trash2, MessageSquare, ArrowUpRight } from "lucide-react";
import type { MentorMessage, StudentProfile } from "../types/career";
import { sendMentorMessage } from "../services/careerApi";

interface MentorViewProps {
  profile: StudentProfile;
  readinessScore: number;
  messages: MentorMessage[];
  onAppendMessages: (userMsg: MentorMessage, assistantMsg: MentorMessage) => void;
  onResetChat: () => void;
}

const QUICK_PROMPTS = [
  "What projects should I build this semester to stand out?",
  "How do I prepare for technical internship interviews?",
  "Compare backend engineering vs applied AI roles for new grads.",
  "Review how I should spend my weekly study hours.",
];

export function MentorView({
  profile,
  readinessScore,
  messages,
  onAppendMessages,
  onResetChat,
}: MentorViewProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setInput("");
    setError(null);
    setLoading(true);

    const userMsg: MentorMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    try {
      const historyPayload = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await sendMentorMessage({
        messages: historyPayload,
        studentContext: {
          name: profile.name,
          educationYear: profile.educationYear,
          major: profile.major,
          targetRole: profile.targetRole,
          skills: profile.skills,
          readinessScore,
        },
      });

      const assistantMsg: MentorMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: res.reply,
        timestamp: new Date().toISOString(),
        followUpQuestions: res.followUpQuestions,
      };

      onAppendMessages(userMsg, assistantMsg);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to reach AI Career Mentor.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  const latestFollowUps =
    [...messages].reverse().find((m) => m.role === "assistant" && m.followUpQuestions?.length)
      ?.followUpQuestions ?? QUICK_PROMPTS;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Main Chat Container */}
      <section className="lg:col-span-8 rounded-xl border border-slate-800/90 bg-[#0D1426]/90 flex flex-col h-[calc(100vh-11rem)] min-h-[540px]">
        <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <MessageSquare className="w-5 h-5 text-violet-400 shrink-0" />
            <div>
              <h1 className="text-base font-semibold text-white">AI Career Mentor</h1>
              <p className="text-xs text-slate-400">
                Personalized to {profile.name} · {profile.educationYear} · {profile.targetRole}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onResetChat}
            className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white rounded-lg border border-slate-800 hover:border-slate-700 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            New Chat
          </button>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
              >
                <span className="text-[11px] text-slate-500 mb-1">
                  {isUser ? profile.name.split(" ")[0] : "CareerOS Mentor"}
                </span>
                <div
                  className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    isUser
                      ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
                      : "bg-[#070B14]/90 border border-slate-800 text-slate-200"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-400 py-2">
              <Loader2 className="w-4 h-4 animate-spin text-violet-400" />
              <span>CareerOS Mentor is thinking...</span>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Input Composer */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-slate-800/80 flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about interviews, coding prep, projects, resumes, or career paths..."
            className="flex-1 rounded-lg border border-slate-700/90 bg-[#070B14] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2.5 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 transition-colors inline-flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </section>

      {/* Sidebar Context & Suggested Follow-Ups */}
      <aside className="lg:col-span-4 space-y-6">
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
          <h2 className="text-sm font-semibold text-white mb-3">Active Mentor Context</h2>
          <div className="divide-y divide-slate-800/70 text-xs">
            <div className="py-2 flex justify-between gap-3">
              <span className="text-slate-400">Standing</span>
              <span className="text-slate-200 text-right">{profile.educationYear}</span>
            </div>
            <div className="py-2 flex justify-between gap-3">
              <span className="text-slate-400">Major</span>
              <span className="text-slate-200 text-right">{profile.major}</span>
            </div>
            <div className="py-2 flex justify-between gap-3">
              <span className="text-slate-400">Target Role</span>
              <span className="text-sky-300 text-right">{profile.targetRole}</span>
            </div>
            <div className="py-2 flex justify-between gap-3">
              <span className="text-slate-400">Readiness</span>
              <span className="font-mono text-white tabular-nums">{readinessScore}%</span>
            </div>
            <div className="py-2">
              <span className="text-slate-400 block mb-1">Active Skills</span>
              <span className="text-slate-300 leading-relaxed">
                {profile.skills.join(" · ") || "None added yet"}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#0D1426]/90 p-6">
          <h2 className="text-sm font-semibold text-white mb-3">Suggested Questions</h2>
          <div className="space-y-2">
            {latestFollowUps.map((q) => (
              <button
                key={q}
                type="button"
                disabled={loading}
                onClick={() => void sendPrompt(q)}
                className="w-full text-left rounded-lg border border-slate-800 bg-[#070B14]/70 hover:border-violet-500/70 px-3.5 py-2.5 text-xs text-slate-200 hover:text-white transition-colors flex items-start justify-between gap-2 cursor-pointer"
              >
                <span className="leading-relaxed">{q}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
              </button>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}

import {
  LayoutDashboard,
  Compass,
  Map,
  Target,
  FileSearch,
  Briefcase,
  MessageSquare,
  RotateCcw,
  X,
} from "lucide-react";
import type { NavSection, StudentProfile } from "../types/career";

interface SidebarProps {
  activeSection: NavSection;
  profile: StudentProfile;
  readinessScore: number;
  mobileOpen: boolean;
  onSelectSection: (section: NavSection) => void;
  onCloseMobile: () => void;
  onResetWorkspace: () => void;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "assessment", label: "Career Assessment", icon: Compass },
  { id: "roadmap", label: "Roadmap", icon: Map },
  { id: "skills", label: "Skill Analyzer", icon: Target },
  { id: "resume", label: "Resume Analyzer", icon: FileSearch },
  { id: "opportunities", label: "Opportunities", icon: Briefcase },
  { id: "mentor", label: "AI Mentor", icon: MessageSquare },
];

export function Sidebar({
  activeSection,
  profile,
  readinessScore,
  mobileOpen,
  onSelectSection,
  onCloseMobile,
  onResetWorkspace,
}: SidebarProps) {
  const sidebarBody = (
    <div className="flex flex-col h-full bg-[#090F1E] border-r border-slate-800/80 w-[260px]">
      {/* Brand Wordmark */}
      <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800/80 shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectSection("dashboard");
            onCloseMobile();
          }}
          className="text-left focus:outline-none cursor-pointer"
        >
          <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
            Career<span className="text-violet-400">OS</span>
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-md cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Primary Navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? "bg-gradient-to-r from-violet-600/25 to-indigo-600/15 text-white border border-violet-500/40"
                  : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/40 border border-transparent"
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? "text-sky-400" : "text-slate-500"
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Student Identity & Reset Footer */}
      <div className="p-4 border-t border-slate-800/80 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-800 border border-slate-700/80 shrink-0">
            <img
              src="/src/assets/images/student_profile_avatar_1796282753531.jpg"
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">{profile.name}</p>
            <p className="text-xs text-slate-400 truncate">
              {profile.educationYear} · <span className="font-mono text-sky-300 tabular-nums">{readinessScore}%</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onResetWorkspace}
          className="w-full py-2 px-3 text-xs font-medium text-slate-400 hover:text-slate-200 rounded-lg border border-slate-800 hover:border-slate-700 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Saved Progress
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">
        {sidebarBody}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarBody}</div>
        </div>
      )}
    </>
  );
}

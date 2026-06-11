import { Section } from "./types";

interface ChatStatusBarProps {
  section: Section;
  onSectionChange: (value: Section) => void;
}

export function ChatStatusBar({
  section,
  onSectionChange,
}: ChatStatusBarProps) {
  return (
    <div className="flex flex-col gap-2 border-b border-slate-100 bg-white/50 px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-2.5">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-medium text-emerald-700 shadow-sm sm:text-[10px] sm:px-2.5">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
        <span className="hidden sm:inline">Live chat · Instant replies</span>
        <span className="sm:hidden">Live chat</span>
      </span>
      <select
        value={section}
        onChange={(e) => onSectionChange(e.target.value as Section)}
        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[9px] font-medium text-slate-700 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-200 transition-all shadow-sm sm:w-auto sm:text-[10px] sm:px-2.5"
      >
        <option value="general">Whole site</option>
        <option value="about">About</option>
        <option value="services">Services</option>
        <option value="blog">Blog</option>
        <option value="contact">Contact</option>
      </select>
    </div>
  );
}


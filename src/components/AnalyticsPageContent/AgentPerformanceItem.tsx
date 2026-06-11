"use client";
import { AgentPerformance } from "./types";

// Agent Performance Item Component
interface AgentPerformanceItemProps {
  agent: AgentPerformance[number];
}

function getStatusTone(status: AgentPerformance[number]["status"]) {
  switch (status) {
    case "ONLINE":
      return "bg-emerald-100 text-emerald-700";
    case "BUSY":
      return "bg-amber-100 text-amber-700";
    case "AWAY":
      return "bg-slate-200 text-slate-600";
    default:
      return "bg-slate-100 text-slate-500";
  }
}

export default function AgentPerformanceItem({ agent }: AgentPerformanceItemProps) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <div className="truncate text-sm font-semibold text-slate-900">
            {agent.agent.name || agent.agent.email}
          </div>
          <span
            className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${getStatusTone(agent.status)}`}
          >
            {agent.status || "OFFLINE"}
          </span>
        </div>
        <div className="mt-1 text-xs text-slate-500">{agent.agent.email}</div>
        <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
          <span className="rounded-full bg-white px-2.5 py-1">{agent.messages} messages</span>
          <span className="rounded-full bg-white px-2.5 py-1">{agent.activeChats} active</span>
          <span className="rounded-full bg-white px-2.5 py-1">{agent.closedChats} closed</span>
          <span className="rounded-full bg-white px-2.5 py-1">
            Load {agent.currentChats}/{agent.maxChats || 0}
          </span>
          <span className="rounded-full bg-white px-2.5 py-1">
            Rating {agent.averageRating ? agent.averageRating.toFixed(1) : "-"}
          </span>
        </div>
      </div>
      <div className="shrink-0 text-right">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Chats</div>
        <div className="mt-1 text-2xl font-bold text-indigo-600">{agent.chats}</div>
      </div>
    </div>
  );
}

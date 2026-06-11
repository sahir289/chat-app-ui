import { ChevronLeft, Smartphone, Copy, Check } from "lucide-react";
import { getSessionInitials } from "@/utils/sessionUtils";
import { useState, useCallback } from "react";
import { Select } from "antd";

function shortId(sessionId: string): string {
  if (!sessionId) return "UNKNOWN";
  const clean = sessionId
    .replaceAll(/[^a-z0-9]/gi, "")
    .replaceAll(/^sess/gi, "");
  return `#${clean.slice(0, 8).toUpperCase()}`;
}

function conversationLabel(sessionId: string, visitorDisplayName?: string | null): string {
  const displayId = shortId(sessionId);
  return visitorDisplayName ? `${visitorDisplayName} · ${displayId}` : displayId;
}

interface ChatHeaderProps {
  visitorName: string;
  visitorDisplayName?: string | null;
  status: "online" | "offline";
  propertyName?: string;
  assignedAgentId?: string | null;
  assignedAgentLabel?: string | null;
  defaultAgentId?: string | null;
  defaultAgentLabel?: string | null;
  aiEnabledForUnassigned?: boolean;
  assignmentOptions?: Array<{
    id: string;
    label: string;
    availabilityStatus: string;
    currentChats: number;
    maxChats: number;
    hasCapacity: boolean;
    hasPropertyAccess: boolean;
  }>;
  allowUnassign?: boolean;
  onAssignAgent?: (agentId: string | null) => void;
  assigningAgent?: boolean;
  assignmentDisabled?: boolean;
  onDeviceInfo?: () => void;
  onEndChat?: () => void;
  /** When true, the conversation is already closed - hide End chat. */
  chatEnded?: boolean;
  onBack?: () => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  visitorName,
  visitorDisplayName,
  status,
  propertyName,
  assignedAgentId,
  assignedAgentLabel,
  defaultAgentId,
  aiEnabledForUnassigned = false,
  assignmentOptions = [],
  allowUnassign = true,
  onAssignAgent,
  assigningAgent = false,
  assignmentDisabled = false,
  onDeviceInfo,
  onEndChat,
  chatEnded = false,
  onBack,
}) => {
  const initials = getSessionInitials(visitorName);
  const isOnline = status === "online";
  const displayLabel = conversationLabel(visitorName, visitorDisplayName);
  const [copied, setCopied] = useState(false);
  /**
   * Empty string means "clear explicit assignment" (unassign).
   * When a property default agent exists, clearing assignment means "use default agent".
   */
  const assignmentValue =
    assignedAgentId != null && assignedAgentId !== ""
      ? assignedAgentId
      : (allowUnassign || defaultAgentId)
          ? "__unassigned__"
          : "__select_agent__";

  const handleCopyId = useCallback(() => {
    navigator.clipboard.writeText(visitorName).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }, [visitorName]);

  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-white/95 px-4 py-3 backdrop-blur-sm sm:px-5 sm:py-3.5">
      {/* Left: Back + Avatar + Info */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {onBack && (
          <button
            onClick={onBack}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 sm:hidden"
            aria-label="Back to chats"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        {/* Avatar */}
        <div className="relative shrink-0">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[13px] font-bold text-white shadow-sm sm:h-11 sm:w-11"
            style={{ backgroundColor: "var(--color-primary)" }}
          >
            {initials}
          </div>
          {/* Status dot */}
          {isOnline ? (
            <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
            </span>
          ) : (
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-slate-300" />
          )}
        </div>

        {/* Name + Status */}
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            {/* Short ID with copy button */}
            <div className="flex min-w-0 items-center gap-1.5">
              <h2
                className="truncate font-mono text-[14px] font-bold leading-tight text-slate-900 sm:text-[14.5px]"
                title={visitorName}
              >
                {displayLabel}
              </h2>
              <button
                type="button"
                onClick={handleCopyId}
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-slate-400 transition-all hover:bg-slate-100 hover:text-slate-600"
                title={copied ? "Copied!" : "Copy session ID"}
                aria-label="Copy session ID"
              >
                {copied ? (
                  <Check className="h-3 w-3 text-emerald-500" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
              </button>
            </div>
            {propertyLabel(propertyName)}
          </div>
          <div className="mt-0.5 flex items-center gap-1.5">
            <span
              className={`inline-flex h-1.5 w-1.5 rounded-full ${
                isOnline ? "bg-emerald-500" : "bg-slate-300"
              }`}
            />
            <span
              className={`text-[11.5px] font-medium ${
                isOnline ? "text-emerald-600" : "text-slate-400"
              }`}
            >
              {isOnline ? "Online" : "Offline"}
            </span>
            {assignedAgentId ? (
              <span className="inline-flex items-center rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-600">
                Human takeover
              </span>
            ) : aiEnabledForUnassigned ? (
              <span className="inline-flex items-center rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                AI handling
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Right: Action Buttons */}
      <div className="flex shrink-0 items-center gap-2">
        {onAssignAgent && (
          <div className="flex flex-col items-end gap-1">
            <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Agent
            </label>
            <Select
              value={assignmentValue}
              onChange={(v) => {
                if (v === "__select_agent__") return;
                if (v === "__unassigned__") {
                  onAssignAgent(null);
                  return;
                }
                onAssignAgent(v);
              }}
              disabled={assigningAgent || assignmentDisabled}
              loading={assigningAgent}
              className="h-9 min-w-[180px]"
              size="middle"
              popupMatchSelectWidth={false}
              getPopupContainer={() => document.body}
              title={chatEnded ? "Only active chats can be assigned" : "Assign this chat to an agent"}
              options={[
                {
                  value: "__select_agent__",
                  label: "Select agent",
                  disabled: true,
                },
                ...((allowUnassign || defaultAgentId)
                  ? [
                      {
                        value: "__unassigned__",
                        label: "Unassigned",
                      },
                    ]
                  : []),
                ...assignmentOptions.map((agent) => ({
                  value: agent.id,
                  label: agent.label,
                })),
              ]}
            >
            </Select>
          </div>
        )}
        {!onAssignAgent && assignedAgentLabel && (
          <div className="flex flex-col items-end gap-1">
            <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Agent
            </label>
            <div
              className="inline-flex min-h-9 min-w-[180px] items-center rounded-lg border border-slate-200 bg-slate-50 px-3 text-[12px] font-medium text-slate-700"
              title={assignedAgentLabel}
            >
              <span className="truncate">{assignedAgentLabel}</span>
            </div>
          </div>
        )}
        {onDeviceInfo && (
          <button
            onClick={onDeviceInfo}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-all hover:bg-slate-100 hover:text-slate-700 sm:h-9 sm:w-9"
            title="Visitor device info"
            aria-label="Visitor device info"
          >
            <Smartphone className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
          </button>
        )}
        {onEndChat && !chatEnded && (
          <button
            type="button"
            onClick={onEndChat}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-[12px] font-semibold text-rose-700 transition-colors hover:bg-rose-100 sm:h-9 sm:px-3 sm:text-[12.5px]"
            title="End this conversation for the visitor"
            aria-label="End chat"
          >
            End chat
          </button>
        )}
      </div>
    </div>
  );
};

function propertyLabel(name?: string) {
  if (!name) return null;
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-500 max-w-[180px] min-w-0">
      <span className="shrink-0 text-slate-400">Property:</span>
      <span className="truncate" title={name}>{name}</span>
    </span>
  );
}

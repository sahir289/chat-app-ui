import { EmptyState } from "../shared/EmptyState";

interface LiveEvent {
  id: string;
  type: "message" | "status" | "chat";
  text: string;
  time: string;
}

interface LiveActivityPanelProps {
  events: LiveEvent[];
}

export function LiveActivityPanel({ events }: LiveActivityPanelProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm min-w-0 overflow-hidden">
      <div className="mb-3 flex items-center justify-between min-w-0">
        <h2 className="text-sm font-semibold text-slate-900 truncate">
          Live activity
        </h2>
      </div>
      <div className="space-y-2 max-h-80 overflow-y-auto overflow-x-hidden pr-1 min-w-0">
        {events.length === 0 ? (
          <EmptyState
            title="No live activity yet"
            message="New visitor messages, status changes, and chat updates will appear here."
          />
        ) : (
          events.map((evt) => (
            <div
              key={evt.id}
              className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-700 min-w-0 overflow-hidden"
            >
              <div className="flex items-center justify-between gap-2 min-w-0">
                <span className="font-semibold capitalize truncate">
                  {evt.type === "message"
                    ? "Message"
                    : evt.type === "status"
                    ? "Status"
                    : "Chat"}
                </span>
                <span className="text-[10px] text-slate-400 shrink-0 whitespace-nowrap">
                  {evt.time}
                </span>
              </div>
              <p className="mt-1 text-slate-800 wrap-break-word">{evt.text}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

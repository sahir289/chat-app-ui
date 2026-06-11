"use client";
type RatingKey = "POOR" | "FAIR" | "GOOD" | "VERY_GOOD" | "EXCELLENT";

const LABELS: Record<RatingKey, string> = {
  EXCELLENT: "Excellent",
  VERY_GOOD: "Very good",
  GOOD: "Good",
  FAIR: "Fair",
  POOR: "Poor",
};

const DEFAULT_COLORS: Record<RatingKey, string> = {
  EXCELLENT: "#16A34A", // green
  VERY_GOOD: "#22C55E", // light green
  GOOD: "#3B82F6", // blue
  FAIR: "#F59E0B", // amber
  POOR: "#EF4444", // red
};
const STAR_VALUE: Record<RatingKey, number> = {
  EXCELLENT: 5,
  VERY_GOOD: 4,
  GOOD: 3,
  FAIR: 2,
  POOR: 1,
};

interface RatingDistributionBarProps {
  rating: RatingKey | string;
  count: number;
  total: number;
  color?: string;
}

export default function RatingDistributionBar({
  rating,
  count,
  total,
  color,
}: RatingDistributionBarProps) {
  const percentage = total > 0 ? (count / total) * 100 : 0;
  const key = rating as RatingKey;
  const label = LABELS[key] ?? String(rating).replaceAll("_", " ");
  const barColor = color ?? DEFAULT_COLORS[key] ?? "#FBB405";
  const pctLabel = `${Math.round(percentage)}%`;
  const starValue = STAR_VALUE[key];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
      <div className="flex min-w-0 items-center gap-2">
        {Number.isFinite(starValue) ? (
          <div className="flex shrink-0 items-center gap-2">
            <div className="w-6 text-right text-xs font-semibold tabular-nums text-slate-700">
              {starValue}
            </div>
            <div className="flex items-center gap-0.5" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg
                  key={star}
                  className={`h-3.5 w-3.5 ${star <= starValue ? "text-amber-400" : "text-slate-200"}`}
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              ))}
            </div>
          </div>
        ) : (
          <div className="min-w-0 truncate text-xs font-semibold text-slate-800">
            {label}
          </div>
        )}
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: barColor }}
          aria-hidden="true"
        />
        <div className="min-w-0 truncate text-xs font-medium text-slate-600">
          {label}
        </div>
      </div>

      <div className="text-right">
        <div className="text-xs font-semibold tabular-nums text-slate-900">
          {count}
        </div>
        <div className="text-[11px] font-medium tabular-nums text-slate-500">
          {total > 0 ? pctLabel : "0%"}
        </div>
      </div>

      <div className="col-span-2">
        <div
          className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200/60"
          role="progressbar"
          aria-label={`${label} rating share`}
          aria-valuenow={Math.round(percentage)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full transition-[width] duration-300"
            style={{ width: `${percentage}%`, backgroundColor: barColor }}
          />
        </div>
      </div>
    </div>
  );
}

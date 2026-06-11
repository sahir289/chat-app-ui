/** Shared labels and formatting for subscription / billing UI (dashboard + super admin). */

export function formatPlanLabel(tier: "FREE" | "PRO" | string): string {
  return tier === "PRO" ? "Pro" : "Free";
}

export const billingCycleOptions = [
  { value: "TRIAL", label: "Trial", validity: "5 days" },
  { value: "TEST_1_MIN", label: "Test", validity: "1 min" },
  { value: "MONTHLY", label: "Monthly", validity: "30 days" },
  { value: "QUARTERLY", label: "Quarterly", validity: "3 months" },
  { value: "HALF_YEARLY", label: "Half-Yearly", validity: "6 months" },
  { value: "YEARLY", label: "Yearly", validity: "12 months" },
] as const;

export type BillingCycleValue = (typeof billingCycleOptions)[number]["value"];

export function formatBillingCycle(cycle?: string | null): string {
  return billingCycleOptions.find((option) => option.value === cycle)?.label ?? "Monthly";
}

export function formatBillingCycleValidity(cycle?: string | null): string {
  return billingCycleOptions.find((option) => option.value === cycle)?.validity ?? "30 days";
}

/** Human-readable subscription status (e.g. PAST_DUE → Past due). */
export function formatSubscriptionStatus(status: string): string {
  if (!status) return "—";
  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/** Formats billing window in UTC for display (single line). */
export function formatUtcBillingPeriod(startIso: string, endIso: string): string {
  try {
    const a = new Date(startIso);
    const b = new Date(endIso);
    const opts: Intl.DateTimeFormatOptions = { dateStyle: "medium", timeZone: "UTC" };
    return `${a.toLocaleDateString(undefined, opts)} – ${b.toLocaleDateString(undefined, opts)}`;
  } catch {
    return `${startIso} – ${endIso}`;
  }
}

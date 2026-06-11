/**
 * Get first 2 letters from visitor session ID for avatar initials.
 * e.g. "#JI0UFLL6" or "sess_ji0ufll64t_..." → "JI"
 */
export function getSessionInitials(sessionId?: string | null): string {
  if (!sessionId) return "VI";
  const clean = sessionId.replaceAll(/[^a-z0-9]/gi, "").replace(/^sess/i, "");
  return clean.slice(0, 2).toUpperCase() || "VI";
}

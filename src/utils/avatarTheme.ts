/**
 * Solid avatar backgrounds derived from brand tokens (no gradients).
 */
const AVATAR_SOLIDS = [
  "var(--color-primary)",
  "var(--color-primary-dark)",
  "var(--color-secondary)",
  "#352d6a",
  "#3d3566",
  "#2a1f4a",
  "#4a4278",
  "#536878",
] as const;

function hashId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = id.charCodeAt(i) + ((h << 5) - h);
  }
  return Math.abs(h);
}

export function getAvatarSolidBackground(sessionId: string): string {
  const idx = hashId(sessionId) % AVATAR_SOLIDS.length;
  return AVATAR_SOLIDS[idx];
}

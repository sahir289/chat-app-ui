const QUICK_REPLY_SUPPRESSION_STORAGE_KEY = "serviots_quick_reply_suppression";
const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;

type SuppressionMap = Record<string, number>;

/**
 * Generates a scoped storage key for quick reply suppression based on widgetKey
 * @param widgetKey - Optional widget key to scope the storage
 * @returns Scoped storage key string
 */
function getQuickReplySuppressionStorageKey(widgetKey?: string): string {
  return widgetKey
    ? `${QUICK_REPLY_SUPPRESSION_STORAGE_KEY}_${widgetKey}`
    : QUICK_REPLY_SUPPRESSION_STORAGE_KEY;
}

function readSuppressionMap(widgetKey?: string): SuppressionMap {
  if (typeof window === "undefined") return {};

  try {
    const storageKey = getQuickReplySuppressionStorageKey(widgetKey);
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return {};

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }

    const result: SuppressionMap = {};
    for (const [id, hiddenUntil] of Object.entries(parsed)) {
      if (typeof id === "string" && typeof hiddenUntil === "number") {
        result[id] = hiddenUntil;
      }
    }
    return result;
  } catch {
    return {};
  }
}

function writeSuppressionMap(map: SuppressionMap, widgetKey?: string): void {
  if (typeof window === "undefined") return;

  try {
    const storageKey = getQuickReplySuppressionStorageKey(widgetKey);
    if (Object.keys(map).length === 0) {
      window.localStorage.removeItem(storageKey);
      return;
    }

    window.localStorage.setItem(storageKey, JSON.stringify(map));
  } catch {
    // Swallow storage errors to avoid affecting chat flow.
  }
}

function readAndPruneSuppressionMap(
  widgetKey?: string,
  now: number = Date.now()
): SuppressionMap {
  const map = readSuppressionMap(widgetKey);
  const pruned: SuppressionMap = {};
  let changed = false;

  for (const [id, hiddenUntil] of Object.entries(map)) {
    if (hiddenUntil > now) {
      pruned[id] = hiddenUntil;
    } else {
      changed = true;
    }
  }

  if (changed) {
    writeSuppressionMap(pruned, widgetKey);
  }

  return pruned;
}

export function suppressQuickReply(
  quickReplyId: string,
  widgetKey?: string
): void {
  if (!quickReplyId || typeof window === "undefined") return;

  const now = Date.now();
  const map = readAndPruneSuppressionMap(widgetKey, now);
  map[quickReplyId] = now + TWELVE_HOURS_MS;
  writeSuppressionMap(map, widgetKey);
}

export function clearQuickReplySuppression(widgetKey?: string): void {
  if (typeof window === "undefined") return;
  try {
    const storageKey = getQuickReplySuppressionStorageKey(widgetKey);
    window.localStorage.removeItem(storageKey);
  } catch {
    // Swallow storage errors to avoid affecting chat flow.
  }
}

export function filterVisibleQuickReplies<T extends { id: string }>(
  quickReplies?: T[],
  widgetKey?: string
): T[] | undefined {
  if (!quickReplies || quickReplies.length === 0) {
    return quickReplies;
  }

  const now = Date.now();
  const suppressionMap = readAndPruneSuppressionMap(widgetKey, now);

  const visible = quickReplies.filter((qr) => {
    const hiddenUntil = suppressionMap[qr.id];
    return !(typeof hiddenUntil === "number" && hiddenUntil > now);
  });

  return visible.length > 0 ? visible : undefined;
}

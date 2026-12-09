// In-memory usage limit for /api/chat. The counts live in this server instance only:
// they reset when the instance restarts and are not shared between instances.
export const MAX_MESSAGES_PER_HOUR = 20;
export const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
export const RATE_LIMIT_MESSAGE =
  "Você atingiu o limite de perguntas por hora. Tente novamente mais tarde.";

// Above this many tracked addresses, entries with no recent message are dropped.
const MAX_TRACKED_ADDRESSES = 5000;

const sentAt = new Map<string, number[]>();

export type RateLimitResult = { allowed: true } | { allowed: false; retryAfterSeconds: number };

/** Counts one message for the address, unless it already sent the hourly maximum. */
export function takeMessageSlot(address: string, now: number = Date.now()): RateLimitResult {
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = (sentAt.get(address) ?? []).filter((time) => time > windowStart);
  const oldest = recent[0];
  if (recent.length >= MAX_MESSAGES_PER_HOUR && oldest !== undefined) {
    sentAt.set(address, recent);
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    return { allowed: false, retryAfterSeconds };
  }
  recent.push(now);
  sentAt.set(address, recent);
  if (sentAt.size > MAX_TRACKED_ADDRESSES) {
    for (const [key, times] of sentAt) {
      const last = times[times.length - 1];
      if (last === undefined || last <= windowStart) sentAt.delete(key);
    }
  }
  return { allowed: true };
}

/** The caller's IP address as reported by the hosting proxy. */
export function clientAddress(request: Request): string {
  const direct = request.headers.get("cf-connecting-ip")?.trim();
  if (direct) return direct;
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

/** Test helper: forgets every count. */
export function resetRateLimit() {
  sentAt.clear();
}

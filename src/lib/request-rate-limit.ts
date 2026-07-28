type Entry = { count: number; resetAt: number }

const requests = new Map<string, Entry>()
const WINDOW_MS = 60 * 60 * 1000
const MAX_REQUESTS = 5

export function consumeRequestLimit(
  key: string,
  now: number = Date.now()
): { allowed: boolean; retryAfterSeconds: number } {
  const normalizedKey = key.trim().toLocaleLowerCase('es-MX').slice(0, 300)
  const current = requests.get(normalizedKey)

  if (!current || now >= current.resetAt) {
    requests.set(normalizedKey, { count: 1, resetAt: now + WINDOW_MS })
    return { allowed: true, retryAfterSeconds: 0 }
  }

  if (current.count >= MAX_REQUESTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    }
  }

  current.count += 1
  return { allowed: true, retryAfterSeconds: 0 }
}

export function clearRequestLimit(key: string): void {
  requests.delete(key.trim().toLocaleLowerCase('es-MX').slice(0, 300))
}

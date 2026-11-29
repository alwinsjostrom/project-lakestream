const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

// key -> { count, resetAt }
const failures = new Map();

// Returns 0 if the key may try, otherwise the seconds until it may try again
export function getRetryAfterSeconds(key) {
    const entry = failures.get(key);

    if (!entry) return 0;

    if (entry.resetAt <= Date.now()) {
        failures.delete(key);
        return 0;
    }

    if (entry.count < MAX_ATTEMPTS) return 0;

    return Math.ceil((entry.resetAt - Date.now()) / 1000);
}

export function recordFailure(key) {
    const now = Date.now();
    const entry = failures.get(key);

    if (!entry || entry.resetAt <= now) {
        failures.set(key, { count: 1, resetAt: now + WINDOW_MS });

    } else {
        entry.count += 1;
    }
}

export function clearFailures(key) {
    failures.delete(key);
}

// Remove expired entries now and then so the map does not grow forever.
// unref() lets Node exit even if this timer is still running.
setInterval(() => {
    const now = Date.now();

    for (const [key, entry] of failures) {
        if (entry.resetAt <= now) failures.delete(key);
    }
}, 60 * 1000).unref();

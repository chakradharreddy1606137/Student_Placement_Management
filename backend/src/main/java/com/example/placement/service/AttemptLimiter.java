package com.example.placement.service;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** Limits how often something may be tried. Counts are kept in memory, so they restart with the app. */
@Component
public class AttemptLimiter {

    public static class TooManyAttemptsException extends RuntimeException {
        TooManyAttemptsException(long minutes) {
            super("Too many attempts. Please try again in " + minutes + (minutes == 1 ? " minute." : " minutes."));
        }
    }

    private record Window(int count, long endsAt) {
    }

    private final Map<String, Window> windows = new ConcurrentHashMap<>();
    private final Clock clock;

    public AttemptLimiter() {
        this(Clock.systemUTC());
    }

    public AttemptLimiter(Clock clock) {
        this.clock = clock;
    }

    /** Counts one attempt before the work is done, so parallel attempts cannot slip past the limit. */
    public void attempt(String key, int limit, Duration period) {
        long now = clock.millis();
        Window window = windows.compute(key, (k, old) -> old == null || old.endsAt <= now
                ? new Window(1, now + period.toMillis())
                : new Window(Math.min(old.count + 1, limit + 1), old.endsAt));
        if (window.count > limit) {
            throw new TooManyAttemptsException(Math.max(1, (window.endsAt - now + 59_999) / 60_000));
        }
    }

    /** Takes back one attempt that turned out to be fine. */
    public void undo(String key) {
        windows.computeIfPresent(key, (k, old) -> old.count <= 1 ? null : new Window(old.count - 1, old.endsAt));
    }

    public void clear(String key) {
        windows.remove(key);
    }

    @Scheduled(fixedDelay = 600_000)
    void removeOld() {
        long now = clock.millis();
        windows.values().removeIf(window -> window.endsAt <= now);
    }
}

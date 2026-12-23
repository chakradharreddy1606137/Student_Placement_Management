package com.example.placement.service;

import com.example.placement.model.AttemptCount;
import com.example.placement.repository.AttemptCountRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.util.HexFormat;

/** Limits how often something may be tried, across all running copies of the app. */
@Component
public class AttemptLimiter {

    public static class TooManyAttemptsException extends RuntimeException {
        TooManyAttemptsException(long minutes) {
            super("Too many attempts. Please try again in " + minutes + (minutes == 1 ? " minute." : " minutes."));
        }
    }

    private final AttemptCountRepository counts;

    public AttemptLimiter(AttemptCountRepository counts) {
        this.counts = counts;
    }

    /** Counts one attempt before the work is done, so parallel attempts cannot slip past the limit. */
    @Transactional(noRollbackFor = TooManyAttemptsException.class)
    public void attempt(String key, int limit, Duration period) {
        long now = System.currentTimeMillis();
        String id = idOf(key);
        counts.addOne(id, now, now + period.toMillis());
        AttemptCount count = counts.findById(id).orElseThrow();
        if (count.getAttempts() > limit) {
            throw new TooManyAttemptsException(Math.max(1, (count.getEndsAt() - now + 59_999) / 60_000));
        }
    }

    /** Takes back one attempt that turned out to be fine. */
    public void undo(String key) {
        counts.takeBackOne(idOf(key));
    }

    public void clear(String key) {
        counts.clear(idOf(key));
    }

    @Scheduled(fixedDelay = 600_000, initialDelay = 60_000)
    void removeOld() {
        counts.deleteEnded(System.currentTimeMillis());
    }

    private static String idOf(String key) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(key.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}

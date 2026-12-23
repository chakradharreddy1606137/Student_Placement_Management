package com.example.placement;

import com.example.placement.service.AttemptLimiter;
import com.example.placement.service.AttemptLimiter.TooManyAttemptsException;
import com.example.placement.service.Totp;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.*;

public class LoginProtectionTest {

    /** "12345678901234567890", the secret of the published RFC 6238 examples. */
    private static final String RFC_SECRET = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";

    @Test
    @DisplayName("Codes match the published RFC 6238 examples")
    void totpMatchesStandard() {
        assertEquals("287082", Totp.codeAt(RFC_SECRET, 59 / 30));
        assertEquals("081804", Totp.codeAt(RFC_SECRET, 1111111109L / 30));
        assertEquals("005924", Totp.codeAt(RFC_SECRET, 1234567890L / 30));
        assertEquals("279037", Totp.codeAt(RFC_SECRET, 2000000000L / 30));
    }

    @Test
    @DisplayName("A phone clock may be 30 seconds off, not more")
    void totpWindow() {
        String code = Totp.codeAt(RFC_SECRET, 1000);
        assertEquals(1000, Totp.matchingStep(RFC_SECRET, code, 1000 * 30 + 59));
        assertEquals(1000, Totp.matchingStep(RFC_SECRET, code, 1000 * 30 - 30));
        assertEquals(-1, Totp.matchingStep(RFC_SECRET, code, 1000 * 30 + 60));
        assertEquals(-1, Totp.matchingStep(RFC_SECRET, "", 1000 * 30));
        assertTrue(Totp.newSecret().matches("[A-Z2-7]{32}"));
    }

    @Test
    @DisplayName("Parallel attempts cannot pass the limit, and it ends after the waiting time")
    void limiterCountsParallelAttempts() {
        long[] now = {0};
        AttemptLimiter limiter = new AttemptLimiter(new Clock() {
            @Override public ZoneId getZone() { return ZoneOffset.UTC; }
            @Override public Clock withZone(ZoneId zone) { return this; }
            @Override public Instant instant() { return Instant.ofEpochMilli(now[0]); }
        });
        Duration period = Duration.ofMinutes(15);

        AtomicInteger allowed = new AtomicInteger();
        IntStream.range(0, 200).parallel().forEach(i -> {
            try {
                limiter.attempt("a", 5, period);
                allowed.incrementAndGet();
            } catch (TooManyAttemptsException expected) {
                // over the limit
            }
        });
        assertEquals(5, allowed.get());
        assertDoesNotThrow(() -> limiter.attempt("b", 5, period));

        TooManyAttemptsException ex = assertThrows(TooManyAttemptsException.class, () -> limiter.attempt("a", 5, period));
        assertTrue(ex.getMessage().contains("15 minutes"), ex.getMessage());
        now[0] = period.toMillis();
        assertDoesNotThrow(() -> limiter.attempt("a", 5, period));
    }
}

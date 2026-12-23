package com.example.placement;

import com.example.placement.model.AttemptCount;
import com.example.placement.repository.AttemptCountRepository;
import com.example.placement.service.AttemptLimiter;
import com.example.placement.service.AttemptLimiter.TooManyAttemptsException;
import com.example.placement.service.Totp;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Proxy;
import java.time.Duration;
import java.util.Optional;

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
    @DisplayName("Attempts over the limit are refused with the waiting time")
    void limiterRefusesOverLimit() {
        int[] attempts = {0};
        long[] endsAt = {0};
        AttemptCountRepository counts = (AttemptCountRepository) Proxy.newProxyInstance(
                AttemptCountRepository.class.getClassLoader(), new Class<?>[]{AttemptCountRepository.class},
                (proxy, method, args) -> switch (method.getName()) {
                    case "addOne" -> {
                        attempts[0]++;
                        endsAt[0] = (long) args[2];
                        assertEquals(64, ((String) args[0]).length());
                        yield null;
                    }
                    case "findById" -> Optional.of(new AttemptCount((String) args[0], attempts[0], endsAt[0]));
                    default -> throw new UnsupportedOperationException(method.getName());
                });
        AttemptLimiter limiter = new AttemptLimiter(counts);

        for (int i = 0; i < 5; i++) {
            assertDoesNotThrow(() -> limiter.attempt("a", 5, Duration.ofMinutes(15)));
        }
        TooManyAttemptsException ex = assertThrows(TooManyAttemptsException.class,
                () -> limiter.attempt("a", 5, Duration.ofMinutes(15)));
        assertTrue(ex.getMessage().contains("15 minutes"), ex.getMessage());
    }
}

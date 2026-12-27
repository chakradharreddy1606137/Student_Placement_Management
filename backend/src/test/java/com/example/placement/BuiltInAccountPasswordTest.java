package com.example.placement;

import com.example.placement.config.PasswordAutoEncoderRunner;
import com.example.placement.model.User;
import com.example.placement.repository.UserRepository;
import com.example.placement.service.JwtService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.lang.reflect.Proxy;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

public class BuiltInAccountPasswordTest {

    private static final String ADMIN = "chakri@gmail.com";
    private static final String STUDENT = "swatirajput@gmail.com";

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(4);
    private final Map<String, User> users = new LinkedHashMap<>();

    private final UserRepository repository = (UserRepository) Proxy.newProxyInstance(
            UserRepository.class.getClassLoader(), new Class<?>[]{UserRepository.class}, (proxy, method, args) ->
                    switch (method.getName()) {
                        case "findByEmail" -> Optional.ofNullable(users.get((String) args[0]));
                        case "findAll" -> new ArrayList<>(users.values());
                        case "save" -> {
                            User user = (User) args[0];
                            users.put(user.getEmail(), user);
                            yield user;
                        }
                        default -> throw new UnsupportedOperationException(method.getName());
                    });

    @Test
    @DisplayName("Without settings, accounts that still use a published password are locked")
    void publishedPasswordsStopWorking() {
        store(ADMIN, "ADMIN", encoder.encode("chakri123"));
        store(STUDENT, "STUDENT", "swati123"); // plain text, as typed into MySQL

        start("", "");

        assertFalse(works(ADMIN, "chakri123"));
        assertFalse(works(STUDENT, "swati123"));
    }

    @Test
    @DisplayName("Without settings, a private password chosen earlier is kept")
    void privatePasswordIsKept() {
        store(ADMIN, "ADMIN", encoder.encode("my-private-choice"));
        start("", "");
        assertTrue(works(ADMIN, "my-private-choice"));
    }

    @Test
    @DisplayName("Configured passwords apply to the matching role only")
    void configuredPasswordsApply() {
        store(ADMIN, "ADMIN", encoder.encode("chakri123"));
        start("admin-setting", "demo-setting");

        assertTrue(works(ADMIN, "admin-setting"));
        assertFalse(works(ADMIN, "demo-setting"));
        assertTrue(works(STUDENT, "demo-setting"));
        assertFalse(works(STUDENT, "admin-setting"));
    }

    @Test
    @DisplayName("Without JWT_SECRET, every start uses its own random key")
    void missingJwtSecretGetsRandomKey() {
        JwtService first = jwtService("");
        JwtService second = jwtService("");
        String token = first.generateToken(1L, ADMIN, "ADMIN");

        assertTrue(first.isTokenValid(token));
        assertFalse(second.isTokenValid(token));
    }

    private JwtService jwtService(String secret) {
        JwtService service = new JwtService();
        ReflectionTestUtils.setField(service, "secretKeyString", secret);
        ReflectionTestUtils.setField(service, "expirationTime", 60_000L);
        service.init();
        return service;
    }

    private void start(String adminPassword, String demoPassword) {
        new PasswordAutoEncoderRunner(repository, encoder, adminPassword, demoPassword).run();
    }

    private void store(String email, String role, String password) {
        User user = new User();
        user.setId((long) users.size() + 1);
        user.setName("Test");
        user.setEmail(email);
        user.setRole(role);
        user.setPassword(password);
        users.put(email, user);
    }

    private boolean works(String email, String password) {
        return encoder.matches(password, users.get(email).getPassword());
    }
}

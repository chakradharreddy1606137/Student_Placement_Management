package com.example.placement.config;

import com.example.placement.model.User;
import com.example.placement.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

/**
 * Sets the passwords of the built-in accounts from ADMIN_PASSWORD and DEMO_PASSWORD, and encodes
 * any plain text passwords in the database (e.g. manually updated in MySQL) using BCrypt.
 */
@Component
@Order(3)
public class PasswordAutoEncoderRunner implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(PasswordAutoEncoderRunner.class);

    private static final Map<String, String[]> BUILT_IN_USERS = Map.of(
        "chakri@gmail.com", new String[]{"Chakri (Admin)", "ADMIN"},
        "kcr1606137@gmail.com", new String[]{"Chakri (Admin)", "ADMIN"},
        "ram_214@gmail.com", new String[]{"Ram", "COMPANY"},
        "venki_387@gmail.com", new String[]{"Venki", "COMPANY"},
        "prasanna_562@gmail.com", new String[]{"Prasanna", "COMPANY"},
        "nitya_123@gmail.com", new String[]{"Nitya", "STUDENT"},
        "swatirajput@gmail.com", new String[]{"Swati Rajput", "STUDENT"},
        "abhinav_789@gmail.com", new String[]{"Abhinav", "STUDENT"},
        "praval_635@gmail.com", new String[]{"Praval", "STUDENT"},
        "srita_842@gmail.com", new String[]{"Srita", "STUDENT"}
    );

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminPassword;
    private final String demoPassword;

    public PasswordAutoEncoderRunner(UserRepository userRepository,
                                     PasswordEncoder passwordEncoder,
                                     @Value("${app.admin-password:}") String adminPassword,
                                     @Value("${app.demo-password:}") String demoPassword) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminPassword = adminPassword.trim();
        this.demoPassword = demoPassword.trim();
    }

    /** Built-in emails are reserved: startup gives them their role, which may be ADMIN. */
    public static boolean isBuiltIn(String email) {
        return BUILT_IN_USERS.containsKey(email);
    }

    @Override
    public void run(String... args) {
        BUILT_IN_USERS.forEach((email, details) -> syncBuiltInUser(email, details[0], details[1]));

        // Encode any other plain text passwords
        for (User user : userRepository.findAll()) {
            String pwd = user.getPassword();
            if (pwd != null && !isBcryptHashed(pwd)) {
                user.setPassword(passwordEncoder.encode(pwd));
                userRepository.save(user);
                logger.info("Encoded plain text password for {}", user.getEmail());
            }
        }
    }

    private void syncBuiltInUser(String email, String name, String role) {
        boolean isAdmin = "ADMIN".equals(role);
        String configured = isAdmin ? adminPassword : demoPassword;

        User user = userRepository.findByEmail(email).orElseGet(User::new);
        String current = user.getPassword();
        boolean changed = false;

        if (user.getId() == null) {
            user.setName(name);
            user.setEmail(email);
        }
        if (!role.equalsIgnoreCase(user.getRole())) {
            user.setRole(role);
            changed = true;
        }
        if (!configured.isEmpty()) {
            if (current == null || !matches(configured, current)) {
                user.setPassword(passwordEncoder.encode(configured));
                changed = true;
            }
        } else if (current == null || isPublished(email, name, current)) {
            user.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
            changed = true;
            logger.warn("{} is locked: set {} to choose its password", email, isAdmin ? "ADMIN_PASSWORD" : "DEMO_PASSWORD");
        }
        if (changed) {
            userRepository.save(user);
        }
    }

    /** Earlier versions published these passwords in the repository, so they must never keep working. */
    private boolean isPublished(String email, String name, String current) {
        String nameBased = name.split(" ")[0].toLowerCase(Locale.ROOT) + "123";
        String emailBased = email.substring(0, email.indexOf('@')) + "123";
        return List.of(nameBased, emailBased, "chakri123").stream().anyMatch(old -> matches(old, current));
    }

    private boolean matches(String raw, String stored) {
        return isBcryptHashed(stored) ? passwordEncoder.matches(raw, stored) : raw.equals(stored);
    }

    private boolean isBcryptHashed(String password) {
        return (password.startsWith("$2a$") || password.startsWith("$2b$") || password.startsWith("$2y$"))
                && password.length() == 60;
    }
}

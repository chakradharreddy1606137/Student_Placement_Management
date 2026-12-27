package com.example.placement.config;

import com.example.placement.model.User;
import com.example.placement.repository.CompanyRepository;
import com.example.placement.repository.StudentRepository;
import com.example.placement.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Earlier versions filled the database with sample accounts named after real people. This gives those accounts the
 * made-up names of today, so an old database keeps working without them. Their old passwords stop working.
 * Sample accounts from the versions with example.com emails only get their new email.
 */
@Component
@Order(1)
public class SampleAccountCleanup implements CommandLineRunner {

    /** {@code place} is the company of a recruiter or the college of a student. */
    private record Sample(String email, String name, String place) {}

    private static final Logger logger = LoggerFactory.getLogger(SampleAccountCleanup.class);

    /** By the SHA-256 of the old email, so that the old names are not repeated here. */
    private static final Map<String, Sample> REPLACEMENTS = Map.of(
            "36d1d7f0ecc979b24a4e8cca8697d1e9a041b9df6eda90c8c42e01edc8e1006b", new Sample("ram_214@gmail.com", "Ram", "Quillbanyan"),
            "7a6460a0b7fc0596097cebf3d4faee28d5e54cd649892934bc8b7b68c0e42491", new Sample("venki_387@gmail.com", "Venki", "Tamarind Orbit"),
            "7bd55e1a46b2610fcb9d044504ae37357b9c1f92b6a08a303648a58f788bd6d9", new Sample("prasanna_562@gmail.com", "Prasanna", "Monsoonbyte"),
            "c5c476312dd61105b1eaf759c437794f457430f92bf7a20dc83be8b03dbe3073", new Sample("swatirajput@gmail.com", "Swati Rajput", "Neelakurinji Institute of Technology"),
            "d36252b985f0161c2b05e4f678c768fc161c64ef536dc5cd8cd60efd9e038e10", new Sample("praval_635@gmail.com", "Praval", "Vennelapuram Engineering College"),
            "f2b7fd35cf34d857bf8da227592b45a1b2a4db86e8b96bbd6ac7e58fd898632a", new Sample("abhinav_789@gmail.com", "Abhinav", "Suryatara College of Engineering"),
            "fc5d249a6e5fadcfd701306905ab290650bb6644d1a77b162bafc7d31641ec65", new Sample("srita_842@gmail.com", "Srita", "Chandravanka Institute of Engineering"),
            "b585b80506ac5a1deb96f7f726937dc122da6afcb3beb70f22c333444e71f40f", new Sample("nitya_123@gmail.com", "Nitya", "Neelakurinji Institute of Technology")
    );

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final CompanyRepository companyRepository;
    private final PasswordEncoder passwordEncoder;

    public SampleAccountCleanup(UserRepository userRepository, StudentRepository studentRepository,
                                CompanyRepository companyRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.companyRepository = companyRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /** All or nothing, because the first made-up account marks the work as done. */
    @Override
    @Transactional
    public void run(String... args) {
        // A real person may sign up with one of these emails later. Only the first start after the update may rename.
        if (REPLACEMENTS.values().stream().anyMatch(sample -> userRepository.findByEmail(sample.email()).isPresent())) {
            return;
        }
        List<User> users = userRepository.findAll();
        if (moveToNewEmails(users)) {
            return;
        }
        for (User user : users) {
            Sample sample = REPLACEMENTS.get(sha256(key(user.getEmail())));
            if (sample != null) {
                rename(user, sample);
            }
        }
    }

    /** False when the database holds no sample account with an example.com email. */
    private boolean moveToNewEmails(List<User> users) {
        Set<String> taken = users.stream().map(user -> key(user.getEmail())).collect(Collectors.toSet());
        Map<String, String> newEmails = new HashMap<>();
        // These old emails held the first name only
        REPLACEMENTS.values().forEach(sample -> newEmails.put(oldEmail(sample.name().split(" ")[0]), sample.email()));
        if (newEmails.keySet().stream().noneMatch(taken::contains)) {
            return false;
        }
        if (taken.contains("jobs101@example.com")) {
            // The season's names have changed since, so the new email comes from the stored name
            for (User user : users) {
                String email = key(user.getEmail());
                if (email.matches("jobs\\d+@example\\.com")) {
                    newEmails.put(email, email.replace("jobs", "jobs_").replace("@example.com", "@gmail.com"));
                } else if (email.equals(oldEmail(user.getName()))) {
                    newEmails.putIfAbsent(email, key(user.getName()).replace(" ", "") + "_"
                            + (100 + user.getId() * 137 % 900) + "@gmail.com");
                }
            }
        }
        int moved = 0;
        for (User user : users) {
            String email = newEmails.get(key(user.getEmail()));
            if (email != null && taken.add(email)) {
                user.setEmail(email);
                userRepository.save(user);
                moved++;
            }
        }
        logger.info("{} sample accounts now have a new email", moved);
        return true;
    }

    private static String oldEmail(String name) {
        return name.toLowerCase(Locale.ROOT).replace(' ', '.') + "@example.com";
    }

    private static String key(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private void rename(User user, Sample sample) {
        studentRepository.findByUserId(user.getId()).ifPresent(student -> {
            student.setCollege(sample.place());
            student.setGraduationYear(DataSeeder.BATCH);
            student.setPhone(null);
            student.setResumeUrl(null);
            studentRepository.save(student);
        });
        companyRepository.findByUserId(user.getId()).ifPresent(company -> {
            company.setCompanyName(sample.place());
            company.setWebsite("https://example.com");
            companyRepository.save(company);
        });
        user.setName(sample.name());
        user.setEmail(sample.email());
        user.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
        userRepository.save(user);
        logger.info("Sample account {} now has a made-up name", user.getId());
    }

    private static String sha256(String text) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(text.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}

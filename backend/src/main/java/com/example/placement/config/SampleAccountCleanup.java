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
import java.util.HexFormat;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

/**
 * Earlier versions filled the database with sample accounts named after real people. This gives those accounts the
 * made-up names of today, so an old database keeps working without them. Their old passwords stop working.
 */
@Component
@Order(1)
public class SampleAccountCleanup implements CommandLineRunner {

    /** {@code place} is the company of a recruiter or the college of a student. */
    private record Sample(String name, String place) {
        String email() {
            return name.toLowerCase(Locale.ROOT) + "@example.com";
        }
    }

    private static final Logger logger = LoggerFactory.getLogger(SampleAccountCleanup.class);

    /** By the SHA-256 of the old email, so that the old names are not repeated here. */
    private static final Map<String, Sample> REPLACEMENTS = Map.of(
            "36d1d7f0ecc979b24a4e8cca8697d1e9a041b9df6eda90c8c42e01edc8e1006b", new Sample("Ram", "Quillbanyan"),
            "7a6460a0b7fc0596097cebf3d4faee28d5e54cd649892934bc8b7b68c0e42491", new Sample("Venki", "Tamarind Orbit"),
            "7bd55e1a46b2610fcb9d044504ae37357b9c1f92b6a08a303648a58f788bd6d9", new Sample("Prasanna", "Monsoonbyte"),
            "c5c476312dd61105b1eaf759c437794f457430f92bf7a20dc83be8b03dbe3073", new Sample("Swati", "Neelakurinji Institute of Technology"),
            "d36252b985f0161c2b05e4f678c768fc161c64ef536dc5cd8cd60efd9e038e10", new Sample("Praval", "Vennelapuram Engineering College"),
            "f2b7fd35cf34d857bf8da227592b45a1b2a4db86e8b96bbd6ac7e58fd898632a", new Sample("Abhinav", "Suryatara College of Engineering"),
            "fc5d249a6e5fadcfd701306905ab290650bb6644d1a77b162bafc7d31641ec65", new Sample("Srita", "Chandravanka Institute of Engineering"),
            "b585b80506ac5a1deb96f7f726937dc122da6afcb3beb70f22c333444e71f40f", new Sample("Nitya", "Neelakurinji Institute of Technology")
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
        for (User user : userRepository.findAll()) {
            Sample sample = REPLACEMENTS.get(sha256(user.getEmail().trim().toLowerCase(Locale.ROOT)));
            if (sample != null) {
                rename(user, sample);
            }
        }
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

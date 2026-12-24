package com.example.placement.service;

import com.example.placement.dto.LoginRequest;
import com.example.placement.dto.LoginResponse;
import com.example.placement.model.User;
import com.example.placement.repository.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class AuthService {
    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    /** Checked when the email is unknown, so the waiting time does not reveal which emails have an account. */
    private final String nobodysPassword;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.nobodysPassword = passwordEncoder.encode(java.util.UUID.randomUUID().toString());
    }

    public LoginResponse login(LoginRequest request) {
        if (request == null || request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            throw new IllegalArgumentException("Email is required");
        }
        if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
            throw new IllegalArgumentException("Password is required");
        }

        String email = request.getEmail().trim();
        logger.debug("AuthService: login attempt");

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> {
                    passwordEncoder.matches(request.getPassword(), nobodysPassword);
                    logger.warn("Login refused: unknown email");
                    return new RuntimeException("Invalid email or password");
                });
        logger.debug("User found with ID {} and role {}", user.getId(), user.getRole());

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            logger.warn("Login refused: wrong password for user ID {}", user.getId());
            throw new RuntimeException("Invalid email or password");
        }
        logger.debug("Password match successful for user ID {}", user.getId());

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        logger.debug("Generated JWT token for user ID {}", user.getId());

        return new LoginResponse(
                "Login successful",
                user.getRole(),
                user.getEmail(),
                user.getId(),
                token
        );
    }
}

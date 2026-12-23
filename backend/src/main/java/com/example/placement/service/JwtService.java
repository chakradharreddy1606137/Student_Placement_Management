package com.example.placement.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

import jakarta.annotation.PostConstruct;

@Service
public class JwtService {

    private static final Logger logger = LoggerFactory.getLogger(JwtService.class);

    @Value("${jwt.secret:}")
    private String secretKeyString;

    @Value("${jwt.expiration:3600000}")
    private long expirationTime;

    private SecretKey key;

    /** Role of a pass that only allows setting up 2-step verification. */
    public static final String SETUP_ROLE = "SETUP";
    private static final long SETUP_MILLIS = 15 * 60_000;

    @PostConstruct
    public void init() {
        if (secretKeyString == null || secretKeyString.isBlank()) {
            logger.warn("JWT_SECRET is not set: using a random key, so logins end when the app restarts");
            this.key = Jwts.SIG.HS256.key().build();
            return;
        }
        this.key = Keys.hmacShaKeyFor(
                secretKeyString.getBytes(StandardCharsets.UTF_8)
        );
    }

    public String generateToken(Long userId, String email, String role) {
        return generateToken(userId, email, role, expirationTime);
    }

    /** For someone whose password is right but who has no second step yet. */
    public String generateSetupToken(Long userId, String email) {
        return generateToken(userId, email, SETUP_ROLE, SETUP_MILLIS);
    }

    private String generateToken(Long userId, String email, String role, long lifetime) {

        return Jwts.builder()
                .subject(email)
                .claim("userId", userId)
                .claim("role", role)
                .issuedAt(new Date())
                .expiration(
                        new Date(System.currentTimeMillis() + lifetime)
                )
                .signWith(key)
                .compact();
    }

    public Claims extractClaims(String token) {

        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public String extractEmail(String token) {
        return extractClaims(token).getSubject();
    }

    public String extractRole(String token) {
        return extractClaims(token).get("role", String.class);
    }

    public Long extractUserId(String token) {
        return extractClaims(token).get("userId", Long.class);
    }

    public boolean isTokenValid(String token) {

        try {
            extractClaims(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}

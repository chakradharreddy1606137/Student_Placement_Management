package com.example.placement.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;

/**
 * A code sent by email. The random id is known only to the browser that asked for the code, so a code
 * cannot confirm a request made by someone else.
 */
@Entity
@Table(name = "email_codes", indexes = @Index(name = "idx_email_codes_expires", columnList = "expires_at"))
public class EmailCode {

    public static final String SIGN_UP = "SIGN_UP";
    public static final String RESET = "RESET";

    @Id
    @Column(length = 36)
    private String id;

    @Column(nullable = false, length = 150)
    private String email;

    @Column(nullable = false, length = 10)
    private String purpose;

    @Column(name = "code_hash", nullable = false, length = 64)
    private String codeHash;

    /** For sign-up: the account to create once the email is confirmed. */
    @Column(columnDefinition = "TEXT")
    private String payload;

    @Column(name = "attempts_left", nullable = false)
    private int attemptsLeft;

    @Column(name = "expires_at", nullable = false)
    private long expiresAt;

    protected EmailCode() {
    }

    public EmailCode(String id, String email, String purpose, String codeHash, String payload, int attemptsLeft, long expiresAt) {
        this.id = id;
        this.email = email;
        this.purpose = purpose;
        this.codeHash = codeHash;
        this.payload = payload;
        this.attemptsLeft = attemptsLeft;
        this.expiresAt = expiresAt;
    }

    public String getEmail() { return email; }

    public String getCodeHash() { return codeHash; }

    public String getPayload() { return payload; }
}

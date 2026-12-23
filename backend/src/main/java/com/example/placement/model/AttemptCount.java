package com.example.placement.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** How often something was tried. Stored in the database so all copies of the app share one count. */
@Entity
@Table(name = "attempt_counts")
public class AttemptCount {

    /** SHA-256 of what is limited, so any input fits and no email address is stored here. */
    @Id
    @Column(name = "id", length = 64)
    private String id;

    @Column(nullable = false)
    private int attempts;

    /** Milliseconds since 1970. */
    @Column(name = "ends_at", nullable = false)
    private long endsAt;

    protected AttemptCount() {
    }

    public AttemptCount(String id, int attempts, long endsAt) {
        this.id = id;
        this.attempts = attempts;
        this.endsAt = endsAt;
    }

    public int getAttempts() { return attempts; }

    public long getEndsAt() { return endsAt; }
}

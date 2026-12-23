package com.example.placement.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.DynamicUpdate;

/** Security settings of one user. Kept apart from User so they can never appear in an API answer. */
@Entity
@DynamicUpdate
@Table(name = "account_security")
public class AccountSecurity {

    @Id
    @Column(name = "user_id")
    private Long userId;

    /** Set while 2-step verification is on. */
    @Column(name = "totp_secret", length = 64)
    private String totpSecret;

    /** Waiting for the first correct code from the authenticator app. */
    @Column(name = "pending_totp_secret", length = 64)
    private String pendingTotpSecret;

    /** Time step of the last accepted code, so a code works only once. */
    @Column(name = "last_totp_step", nullable = false)
    private long lastTotpStep;

    /** Hashes of the unused recovery codes, separated by spaces. */
    @Column(name = "recovery_codes", length = 1000)
    private String recoveryCodes;

    /** Logins older than this (seconds since 1970) are refused. */
    @Column(name = "logins_valid_from", nullable = false)
    private long loginsValidFrom;

    protected AccountSecurity() {
    }

    public AccountSecurity(Long userId) {
        this.userId = userId;
    }

    public Long getUserId() { return userId; }

    public String getTotpSecret() { return totpSecret; }

    public void setTotpSecret(String totpSecret) { this.totpSecret = totpSecret; }

    public String getPendingTotpSecret() { return pendingTotpSecret; }

    public void setPendingTotpSecret(String pendingTotpSecret) { this.pendingTotpSecret = pendingTotpSecret; }

    public long getLastTotpStep() { return lastTotpStep; }

    public void setLastTotpStep(long lastTotpStep) { this.lastTotpStep = lastTotpStep; }

    public String getRecoveryCodes() { return recoveryCodes; }

    public void setRecoveryCodes(String recoveryCodes) { this.recoveryCodes = recoveryCodes; }

    public long getLoginsValidFrom() { return loginsValidFrom; }

    public void setLoginsValidFrom(long loginsValidFrom) { this.loginsValidFrom = loginsValidFrom; }
}

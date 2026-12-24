package com.example.placement.service;

import com.example.placement.config.PasswordAutoEncoderRunner;
import com.example.placement.dto.LoginRequest;
import com.example.placement.dto.LoginResponse;
import com.example.placement.dto.RegisterRequest;
import com.example.placement.model.AccountSecurity;
import com.example.placement.model.EmailCode;
import com.example.placement.model.User;
import com.example.placement.repository.AccountSecurityRepository;
import com.example.placement.repository.EmailCodeRepository;
import com.example.placement.repository.UserRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.UUID;
import java.util.stream.Collectors;

/** Login limits, email verification, password reset and 2-step verification, which every account must use. */
@Service
public class AccountService {

    /** The feature needs an email server, and none is set up. */
    public static class EmailNotSetUpException extends RuntimeException {
        EmailNotSetUpException() {
            super("Password reset by email is not set up yet. Please contact the placement office.");
        }
    }

    private static final Duration LOGIN_WINDOW = Duration.ofMinutes(15);
    private static final Duration HOUR = Duration.ofHours(1);
    private static final int CODE_MINUTES = 10;
    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final AccountSecurityRepository securityRepository;
    private final EmailCodeRepository codeRepository;
    private final AuthService authService;
    private final StudentAccountService studentAccountService;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final AttemptLimiter limiter;
    private final ObjectMapper json;
    private final TransactionTemplate transaction;
    private final int signUpsPerNetwork;
    private final int failedLoginsPerNetwork;

    public AccountService(UserRepository userRepository,
                          AccountSecurityRepository securityRepository,
                          EmailCodeRepository codeRepository,
                          AuthService authService,
                          StudentAccountService studentAccountService,
                          JwtService jwtService,
                          PasswordEncoder passwordEncoder,
                          EmailService emailService,
                          AttemptLimiter limiter,
                          ObjectMapper json,
                          PlatformTransactionManager transactionManager,
                          @Value("${app.signups-per-network-per-hour:1500}") int signUpsPerNetwork,
                          @Value("${app.failed-logins-per-network:600}") int failedLoginsPerNetwork) {
        this.userRepository = userRepository;
        this.securityRepository = securityRepository;
        this.codeRepository = codeRepository;
        this.authService = authService;
        this.studentAccountService = studentAccountService;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.limiter = limiter;
        this.json = json;
        this.transaction = new TransactionTemplate(transactionManager);
        this.signUpsPerNetwork = signUpsPerNetwork;
        this.failedLoginsPerNetwork = failedLoginsPerNetwork;
    }

    // ---- login ----

    /**
     * Returns the login only when the second step is done too. Otherwise {"twoStepRequired": true} when the code is
     * still needed, or a pass that can only set up the second step.
     */
    public Object login(LoginRequest request, String ip) {
        String email = normalize(request.getEmail());
        countLoginAttempt(email, ip);

        LoginResponse response = authService.login(request);
        AccountSecurity security = securityRepository.findById(response.getUserId()).orElse(null);
        if (security == null || security.getTotpSecret() == null) {
            loginSucceeded(email, ip);
            return setupPass(response);
        }
        if (request.getCode() == null || request.getCode().isBlank()) {
            limiter.undo(perDevice(email, ip));
            limiter.undo(perAccount(email));
            limiter.undo(perNetwork(ip));
            return Map.of("twoStepRequired", true);
        }
        useSecondStep(security, request.getCode());
        loginSucceeded(email, ip);
        return response;
    }

    private Map<String, Object> setupPass(LoginResponse account) {
        return Map.of("twoStepSetup", true, "email", account.getEmail(), "role", account.getRole(),
                "token", jwtService.generateSetupToken(account.getUserId(), account.getEmail()));
    }

    /**
     * Strict per device, looser per account: a stranger's guesses should not easily lock the owner out.
     * The network limit stops one computer from trying a common password on many accounts.
     */
    private void countLoginAttempt(String email, String ip) {
        limiter.attempt(perNetwork(ip), failedLoginsPerNetwork, LOGIN_WINDOW);
        limiter.attempt(perDevice(email, ip), 5, LOGIN_WINDOW);
        limiter.attempt(perAccount(email), 30, LOGIN_WINDOW);
    }

    private void loginSucceeded(String email, String ip) {
        limiter.clear(perDevice(email, ip));
        limiter.undo(perAccount(email));
        limiter.undo(perNetwork(ip));
    }

    private static String perNetwork(String ip) {
        return "login-network|" + ip;
    }

    private static String perDevice(String email, String ip) {
        return "login|" + email + "|" + ip;
    }

    private static String perAccount(String email) {
        return "login|" + email;
    }

    // ---- sign-up ----

    /** Creates the account at once, or only after the email is confirmed when an email server is set up. */
    public Map<String, Object> register(RegisterRequest request, String ip) {
        limiter.attempt("signup|" + ip, signUpsPerNetwork, HOUR);
        if (!emailService.isEnabled()) {
            return setupPass(studentAccountService.register(request));
        }
        StudentAccountService.NewStudent student = studentAccountService.prepare(request);
        try {
            String id = sendCode(EmailCode.SIGN_UP, student.email(), json.writeValueAsString(student),
                    "Confirm your email", "Use this code to finish creating your Student Placement account:");
            return Map.of("requestId", id);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }

    public Map<String, Object> confirmSignUp(String requestId, String code) {
        EmailCode confirmed = useCode(requestId, EmailCode.SIGN_UP, code);
        try {
            LoginResponse response = studentAccountService.create(
                    json.readValue(confirmed.getPayload(), StudentAccountService.NewStudent.class));
            codeRepository.deleteAllFor(confirmed.getEmail(), EmailCode.SIGN_UP);
            return setupPass(response);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }

    // ---- passwords ----

    /** Gives the same answer whether or not the account exists. */
    public Map<String, String> forgotPassword(String rawEmail, String ip) {
        if (!emailService.isEnabled()) {
            throw new EmailNotSetUpException();
        }
        limiter.attempt("forgot|" + ip, signUpsPerNetwork, HOUR);
        String email = normalize(rawEmail);
        if (!UserService.EMAIL_PATTERN.matcher(email).matches()) {
            throw new IllegalArgumentException("Enter a valid email address");
        }
        // Built-in accounts get their password from the server settings, and nobody has proved they own those addresses
        boolean canReset = !PasswordAutoEncoderRunner.isBuiltIn(email) && userRepository.findByEmail(email).isPresent();
        if (!canReset) {
            limitCodes(EmailCode.RESET, email);
            return Map.of("requestId", UUID.randomUUID().toString());
        }
        return Map.of("requestId", sendCode(EmailCode.RESET, email, null,
                "Reset your password", "Use this code to choose a new Student Placement password:"));
    }

    public void resetPassword(String requestId, String code, String newPassword) {
        StudentAccountService.checkPassword(newPassword);
        // Hashing is slow on purpose, so only somebody with the right code can make the server do it
        String email = useCode(requestId, EmailCode.RESET, code).getEmail();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("This account no longer exists"));
        savePassword(user, passwordEncoder.encode(newPassword));
        codeRepository.deleteAllFor(email, EmailCode.RESET);
        limiter.clear(perAccount(email));
    }

    /** Ends every other login of this account and returns a new one for this device. */
    public LoginResponse changePassword(String email, String currentPassword, String newPassword, String ip) {
        User user = checkPasswordOf(email, currentPassword, ip);
        if (PasswordAutoEncoderRunner.isBuiltIn(normalize(email))) {
            throw new IllegalArgumentException("The password of this built-in account is set in the server settings");
        }
        if (currentPassword.equals(newPassword)) {
            throw new IllegalArgumentException("Choose a password you are not using now");
        }
        savePassword(user, passwordEncoder.encode(StudentAccountService.checkPassword(newPassword)));
        return new LoginResponse("Password changed", user.getRole(), user.getEmail(), user.getId(),
                jwtService.generateToken(user.getId(), user.getEmail(), user.getRole()));
    }

    private void savePassword(User user, String hash) {
        transaction.executeWithoutResult(status -> {
            AccountSecurity security = securityOf(user.getId());
            security.setLoginsValidFrom(now());
            securityRepository.save(security);
            User current = userRepository.findById(user.getId()).orElseThrow();
            current.setPassword(hash);
            userRepository.save(current);
        });
        emailService.send(user.getEmail(), "Your password was changed",
                "The password of your Student Placement account was just changed, and all devices were logged out.\n\n"
                        + "If this was not you, reset your password now and tell the placement office.");
    }

    private User checkPasswordOf(String email, String password, String ip) {
        String key = normalize(email);
        countLoginAttempt(key, ip);
        User user = userRepository.findByEmail(email).orElseThrow();
        if (password == null || !passwordEncoder.matches(password, user.getPassword())) {
            throw new IllegalArgumentException("Your current password is wrong");
        }
        loginSucceeded(key, ip);
        return user;
    }

    // ---- 2-step verification ----

    public Map<String, Object> securityStatus(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        AccountSecurity security = securityRepository.findById(user.getId()).orElse(null);
        boolean on = security != null && security.getTotpSecret() != null;
        return Map.of(
                "twoStep", on,
                "recoveryCodesLeft", on ? split(security.getRecoveryCodes()).size() : 0,
                "canChangePassword", !PasswordAutoEncoderRunner.isBuiltIn(normalize(email)));
    }

    /** {@code hasSetupPass}: the password was checked a moment ago, so it is not asked again. */
    public Map<String, String> startTwoStep(String email, String password, String ip, boolean hasSetupPass) {
        User user = hasSetupPass ? userRepository.findByEmail(email).orElseThrow() : checkPasswordOf(email, password, ip);
        AccountSecurity security = securityOf(user.getId());
        if (security.getTotpSecret() != null) {
            throw new IllegalArgumentException("2-step verification is already on");
        }
        String secret = Totp.newSecret();
        security.setPendingTotpSecret(secret);
        securityRepository.save(security);
        String uri = "otpauth://totp/Student%20Placement:" + user.getEmail().replace("+", "%2B")
                + "?secret=" + secret + "&issuer=Student%20Placement";
        return Map.of("secret", secret, "uri", uri);
    }

    public record TwoStepReady(List<String> recoveryCodes, LoginResponse login) {
    }

    /** Turns it on once the app shows the right code. The recovery codes are shown only this once. */
    public TwoStepReady finishTwoStep(String email, String code) {
        User user = userRepository.findByEmail(email).orElseThrow();
        limiter.attempt("setup|" + user.getId(), 10, LOGIN_WINDOW);
        AccountSecurity security = securityOf(user.getId());
        if (security.getPendingTotpSecret() == null) {
            throw new IllegalArgumentException("Start again: this setup is no longer open");
        }
        long step = Totp.matchingStep(security.getPendingTotpSecret(), digits(code), now());
        if (step < 0) {
            throw new IllegalArgumentException("That code is wrong. Check that your phone's time is set automatically.");
        }
        List<String> codes = new ArrayList<>();
        for (int i = 0; i < 8; i++) {
            byte[] bytes = new byte[5];
            RANDOM.nextBytes(bytes);
            String hex = HexFormat.of().formatHex(bytes);
            codes.add(hex.substring(0, 5) + "-" + hex.substring(5));
        }
        security.setTotpSecret(security.getPendingTotpSecret());
        security.setPendingTotpSecret(null);
        security.setLastTotpStep(step);
        security.setRecoveryCodes(codes.stream().map(c -> sha256(plain(c))).collect(Collectors.joining(" ")));
        securityRepository.save(security);
        emailService.send(user.getEmail(), "2-step verification is on",
                "Your Student Placement account now asks for a code from your authenticator app at login.");
        return new TwoStepReady(codes, new LoginResponse("Login successful", user.getRole(), user.getEmail(), user.getId(),
                jwtService.generateToken(user.getId(), user.getEmail(), user.getRole())));
    }

    /** For moving to another phone: the next login sets it up again. */
    public void stopTwoStep(String email, String password, String code, String ip) {
        User user = checkPasswordOf(email, password, ip);
        AccountSecurity security = securityOf(user.getId());
        if (security.getTotpSecret() == null) {
            return;
        }
        limiter.attempt("setup|" + user.getId(), 10, LOGIN_WINDOW);
        useSecondStep(security, code);
        clearTwoStep(user);
    }

    /** For an admin helping someone who lost both the phone and the recovery codes. */
    public void clearTwoStepFor(Long userId) {
        clearTwoStep(userRepository.findById(userId).orElseThrow(() -> new NoSuchElementException("User not found")));
    }

    private void clearTwoStep(User user) {
        securityRepository.findById(user.getId()).ifPresent(security -> {
            security.setTotpSecret(null);
            security.setPendingTotpSecret(null);
            security.setRecoveryCodes(null);
            securityRepository.save(security);
            emailService.send(user.getEmail(), "2-step verification was reset",
                    "Your next login to Student Placement will ask you to set up your authenticator app again. "
                            + "If this was not you, change your password now.");
        });
    }

    private void useSecondStep(AccountSecurity security, String code) {
        String entered = plain(code == null ? "" : code);
        if (entered.length() == 6) {
            long step = Totp.matchingStep(security.getTotpSecret(), entered, now());
            if (step >= 0 && securityRepository.useTotpStep(security.getUserId(), step) == 1) {
                return;
            }
        } else if (entered.length() == 10
                && securityRepository.useRecoveryCode(security.getUserId(), sha256(entered)) == 1) {
            return;
        }
        throw new IllegalArgumentException("That code is wrong or was already used. Wait for the next one and try again.");
    }

    // ---- email codes ----

    private void limitCodes(String purpose, String email) {
        limiter.attempt("code|" + purpose + "|" + email, 5, HOUR);
    }

    private String sendCode(String purpose, String email, String payload, String subject, String intro) {
        limitCodes(purpose, email);
        String id = UUID.randomUUID().toString();
        String code = String.format("%06d", RANDOM.nextInt(1_000_000));
        codeRepository.save(new EmailCode(id, email, purpose, sha256(id + code), payload, 5, now() + CODE_MINUTES * 60));
        emailService.send(email, subject + " - Student Placement", intro + "\n\n    " + code + "\n\nIt works for "
                + CODE_MINUTES + " minutes. Never share it. If you did not ask for it, ignore this email.");
        return id;
    }

    private EmailCode useCode(String requestId, String purpose, String code) {
        if (requestId == null || codeRepository.useAttempt(requestId, purpose, now()) != 1) {
            throw new IllegalArgumentException("That code is wrong or has expired. Check the newest email or ask for a new code.");
        }
        EmailCode stored = codeRepository.findById(requestId).orElse(null);
        if (stored == null || !stored.getCodeHash().equals(sha256(requestId + digits(code)))
                || codeRepository.claim(requestId) != 1) {
            throw new IllegalArgumentException("That code is wrong or has expired. Check the newest email or ask for a new code.");
        }
        return stored;
    }

    @Scheduled(fixedDelay = 3_600_000, initialDelay = 60_000)
    void removeOld() {
        codeRepository.deleteExpired(now());
        securityRepository.deleteForMissingUsers();
    }

    // ---- helpers ----

    private AccountSecurity securityOf(Long userId) {
        return securityRepository.findById(userId).orElseGet(() -> new AccountSecurity(userId));
    }

    private static List<String> split(String codes) {
        return codes == null || codes.isBlank() ? List.of() : List.of(codes.trim().split("\\s+"));
    }

    private static long now() {
        return Instant.now().getEpochSecond();
    }

    private static String normalize(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }

    private static String digits(String code) {
        return code == null ? "" : code.replaceAll("\\D", "");
    }

    private static String plain(String code) {
        return code.replaceAll("[\\s-]", "").toLowerCase(Locale.ROOT);
    }

    private static String sha256(String text) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(text.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}

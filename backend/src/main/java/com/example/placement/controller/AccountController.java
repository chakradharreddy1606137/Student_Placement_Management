package com.example.placement.controller;

import com.example.placement.dto.LoginResponse;
import com.example.placement.service.AccountService;
import com.example.placement.service.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/** Password and 2-step verification of the logged-in user, whatever the role. */
@RestController
public class AccountController {

    public record SecurityRequest(String password, String newPassword, String code) {
    }

    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    @GetMapping("/api/account/security")
    public Map<String, Object> status(Authentication login) {
        return accountService.securityStatus(login.getName());
    }

    @PostMapping("/api/account/password")
    public LoginResponse changePassword(@RequestBody SecurityRequest request, Authentication login, HttpServletRequest http) {
        return accountService.changePassword(login.getName(), request.password(), request.newPassword(), http.getRemoteAddr());
    }

    @PostMapping("/api/account/two-step/start")
    public Map<String, String> start(@RequestBody SecurityRequest request, Authentication login, HttpServletRequest http) {
        boolean hasSetupPass = login.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_" + JwtService.SETUP_ROLE));
        return accountService.startTwoStep(login.getName(), request.password(), http.getRemoteAddr(), hasSetupPass);
    }

    @PostMapping("/api/account/two-step/finish")
    public AccountService.TwoStepReady finish(@RequestBody SecurityRequest request, Authentication login) {
        return accountService.finishTwoStep(login.getName(), request.code());
    }

    @PostMapping("/api/account/two-step/stop")
    public ResponseEntity<Void> stop(@RequestBody SecurityRequest request, Authentication login, HttpServletRequest http) {
        accountService.stopTwoStep(login.getName(), request.password(), request.code(), http.getRemoteAddr());
        return ResponseEntity.noContent().build();
    }

    /** Admin only: everything under /api/users is. */
    @DeleteMapping("/api/users/{id}/two-step")
    public ResponseEntity<Void> stopForUser(@PathVariable Long id) {
        accountService.clearTwoStepFor(id);
        return ResponseEntity.noContent().build();
    }
}

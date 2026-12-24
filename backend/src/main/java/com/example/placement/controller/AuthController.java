package com.example.placement.controller;

import com.example.placement.dto.LoginRequest;
import com.example.placement.dto.RegisterRequest;
import com.example.placement.service.AccountService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    public record CodeRequest(String requestId, String code, String newPassword) {
    }

    public record EmailRequest(String email) {
    }

    private final AccountService accountService;

    public AuthController(AccountService accountService) {
        this.accountService = accountService;
    }

    /** Students sign up themselves; company and admin accounts are created by an admin. */
    @PostMapping("/register")
    public ResponseEntity<Object> register(@RequestBody RegisterRequest request, HttpServletRequest http) {
        Map<String, Object> result = accountService.register(request, http.getRemoteAddr());
        return ResponseEntity.status(result.containsKey("requestId") ? HttpStatus.ACCEPTED : HttpStatus.CREATED).body(result);
    }

    @PostMapping("/register/confirm")
    public ResponseEntity<Map<String, Object>> confirmSignUp(@RequestBody CodeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(accountService.confirmSignUp(request.requestId(), request.code()));
    }

    @PostMapping("/login")
    public Object login(@RequestBody LoginRequest request, HttpServletRequest http) {
        return accountService.login(request, http.getRemoteAddr());
    }

    @PostMapping("/forgot-password")
    public Map<String, String> forgotPassword(@RequestBody EmailRequest request, HttpServletRequest http) {
        return accountService.forgotPassword(request.email(), http.getRemoteAddr());
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Void> resetPassword(@RequestBody CodeRequest request) {
        accountService.resetPassword(request.requestId(), request.code(), request.newPassword());
        return ResponseEntity.noContent().build();
    }
}

package com.example.placement.controller;

import com.example.placement.dto.LoginRequest;
import com.example.placement.dto.LoginResponse;
import com.example.placement.dto.RegisterRequest;
import com.example.placement.service.AuthService;
import com.example.placement.service.StudentAccountService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class AuthController {

    private final AuthService authService;
    private final StudentAccountService studentAccountService;

    public AuthController(AuthService authService, StudentAccountService studentAccountService) {
        this.authService = authService;
        this.studentAccountService = studentAccountService;
    }

    /** Students sign up themselves; company and admin accounts are created by an admin. */
    @PostMapping("/register")
    public ResponseEntity<LoginResponse> register(@RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(studentAccountService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @RequestBody LoginRequest request) {

        LoginResponse response = authService.login(request);

        return ResponseEntity.ok(response);
    }
}

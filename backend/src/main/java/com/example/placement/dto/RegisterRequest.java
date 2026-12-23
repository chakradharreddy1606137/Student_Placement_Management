package com.example.placement.dto;

public record RegisterRequest(String email, String password, StudentProfileRequest profile) {
}

package com.example.placement.dto;

import java.math.BigDecimal;

/** The fields students fill in themselves, at sign-up and when editing their profile. */
public record StudentProfileRequest(
        String name,
        String college,
        String degree,
        String branch,
        Integer graduationYear,
        BigDecimal cgpa,
        String phone,
        String resumeUrl
) {
}

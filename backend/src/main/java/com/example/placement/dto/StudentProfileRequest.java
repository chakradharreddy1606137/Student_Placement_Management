package com.example.placement.dto;

import java.math.BigDecimal;
import java.util.List;

/** The fields students fill in themselves, at sign-up and when editing their profile. */
public record StudentProfileRequest(
        String name,
        String college,
        String degree,
        String branch,
        Integer graduationYear,
        BigDecimal cgpa,
        String phone,
        String resumeUrl,
        List<Long> skillIds, // null leaves the skills as they are
        List<String> extraSkills // skills that are not on the list; null leaves them as they are
) {
}

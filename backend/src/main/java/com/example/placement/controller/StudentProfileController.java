package com.example.placement.controller;

import com.example.placement.dto.StudentProfileRequest;
import com.example.placement.model.Student;
import com.example.placement.service.StudentAccountService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Lets students edit their own profile. Admin operations on students are in StudentController. */
@RestController
@RequestMapping("/api/students/me")
public class StudentProfileController {

    private final StudentAccountService studentAccountService;

    public StudentProfileController(StudentAccountService studentAccountService) {
        this.studentAccountService = studentAccountService;
    }

    @PutMapping
    public Student updateMyProfile(@RequestBody StudentProfileRequest profile,
                                   @RequestParam(required = false) String version,
                                   Authentication authentication) {
        return studentAccountService.updateProfile(authentication.getName(), profile, version);
    }
}

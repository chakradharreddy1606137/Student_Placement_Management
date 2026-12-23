package com.example.placement.controller;

import com.example.placement.service.JobReachService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class JobReachController {

    private final JobReachService jobReachService;

    public JobReachController(JobReachService jobReachService) {
        this.jobReachService = jobReachService;
    }

    /** Companies see their own jobs, the placement office sees all. */
    @GetMapping("/api/jobs/reach")
    public List<JobReachService.JobReach> reach(Authentication login) {
        boolean isAdmin = login.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        return jobReachService.reach(isAdmin ? null : login.getName());
    }
}

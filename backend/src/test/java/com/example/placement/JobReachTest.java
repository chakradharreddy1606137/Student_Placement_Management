package com.example.placement;

import com.example.placement.model.Job;
import com.example.placement.model.Skill;
import com.example.placement.model.Student;
import com.example.placement.service.JobReachService;
import com.example.placement.service.JobReachService.JobReach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;

public class JobReachTest {

    @Test
    @DisplayName("Students are counted as able to apply or below the CGPA; skills do not matter")
    void countsStudents() {
        Job job = new Job();
        job.setMinimumCgpa(new BigDecimal("7"));
        Skill java = new Skill();
        java.setId(1L);
        job.setSkills(Set.of(java));

        JobReach reach = JobReachService.count(job, List.of(
                student("7.0"), student("8"), student("9"), student("8"),
                student("8"), student("6.9"), student(null)));

        assertEquals(List.of(5L, 2L), List.of(reach.cnf(), reach.regret()));
    }

    @Test
    @DisplayName("A job without requirements is open to everybody")
    void noRequirements() {
        assertEquals(2, JobReachService.count(new Job(), List.of(student(null), student("5"))).cnf());
    }

    private static Student student(String cgpa) {
        Student student = new Student();
        student.setCgpa(cgpa == null ? null : new BigDecimal(cgpa));
        return student;
    }
}

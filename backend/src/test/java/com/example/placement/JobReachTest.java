package com.example.placement;

import com.example.placement.model.Job;
import com.example.placement.model.Skill;
import com.example.placement.model.Student;
import com.example.placement.service.JobReachService;
import com.example.placement.service.JobReachService.Gap;
import com.example.placement.service.JobReachService.JobReach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.List;
import java.util.stream.LongStream;

import static org.junit.jupiter.api.Assertions.assertEquals;

public class JobReachTest {

    @Test
    @DisplayName("Students are counted as confirmed, one skill away, more skills away or below the CGPA")
    void countsStudents() {
        Job job = new Job();
        job.setMinimumCgpa(new BigDecimal("7"));
        job.setSkills(new HashSet<>(skills(1, 2, 3)));

        JobReach reach = JobReachService.count(job, List.of(
                student("7.0", 1, 2, 3, 4), student("8", 1, 2), student("9", 1, 2), student("8", 2, 3),
                student("8"), student("6.9", 1, 2, 3), student(null, 1, 2, 3)));

        assertEquals(List.of(1L, 3L, 1L, 2L), List.of(reach.cnf(), reach.rac(), reach.wl(), reach.regret()));
        assertEquals(List.of(new Gap("skill 3", 2), new Gap("skill 1", 1)), reach.gaps());
    }

    @Test
    @DisplayName("A job without requirements is open to everybody")
    void noRequirements() {
        assertEquals(2, JobReachService.count(new Job(), List.of(student(null), student("5"))).cnf());
    }

    private static Student student(String cgpa, long... skillIds) {
        Student student = new Student();
        student.setCgpa(cgpa == null ? null : new BigDecimal(cgpa));
        student.setSkills(new HashSet<>(skills(skillIds)));
        return student;
    }

    private static List<Skill> skills(long... ids) {
        return LongStream.of(ids).mapToObj(id -> {
            Skill skill = new Skill();
            skill.setId(id);
            skill.setName("skill " + id);
            return skill;
        }).toList();
    }
}

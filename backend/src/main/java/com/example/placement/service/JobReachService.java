package com.example.placement.service;

import com.example.placement.model.Job;
import com.example.placement.model.Skill;
import com.example.placement.model.Student;
import com.example.placement.repository.JobRepository;
import com.example.placement.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.stream.Collectors;

/** Counts how many students can apply for each open job, and which single skill holds back the others. No names. */
@Service
public class JobReachService {

    /** Students who miss only this one skill. */
    public record Gap(String skill, long students) {
    }

    public record JobReach(Long jobId, String title, String company, LocalDate deadline,
                           long cnf, long rac, long wl, long regret, List<Gap> gaps) {
    }

    private final JobRepository jobRepository;
    private final StudentRepository studentRepository;

    public JobReachService(JobRepository jobRepository, StudentRepository studentRepository) {
        this.jobRepository = jobRepository;
        this.studentRepository = studentRepository;
    }

    /** All open jobs, or only those of one company. */
    @Transactional(readOnly = true)
    public List<JobReach> reach(String companyEmail) {
        List<Student> students = studentRepository.findAllWithSkills();
        return jobRepository.findAll().stream()
                .filter(job -> job.getDeadline() != null && !job.getDeadline().isBefore(LocalDate.now()))
                .filter(job -> companyEmail == null || job.getCompany().getUser().getEmail().equalsIgnoreCase(companyEmail))
                .sorted(Comparator.comparing(Job::getDeadline).thenComparing(Job::getId))
                .map(job -> count(job, students))
                .toList();
    }

    public static JobReach count(Job job, List<Student> students) {
        Map<String, Long> gaps = new TreeMap<>();
        long cnf = 0, rac = 0, wl = 0, regret = 0;
        for (Student student : students) {
            if (job.getMinimumCgpa() != null
                    && (student.getCgpa() == null || student.getCgpa().compareTo(job.getMinimumCgpa()) < 0)) {
                regret++;
                continue;
            }
            Set<Long> has = student.getSkills().stream().map(Skill::getId).collect(Collectors.toSet());
            List<Skill> missing = job.getSkills().stream().filter(skill -> !has.contains(skill.getId())).toList();
            if (missing.isEmpty()) {
                cnf++;
            } else if (missing.size() == 1) {
                rac++;
                gaps.merge(missing.get(0).getName(), 1L, Long::sum);
            } else {
                wl++;
            }
        }
        List<Gap> sorted = gaps.entrySet().stream()
                .map(gap -> new Gap(gap.getKey(), gap.getValue()))
                .sorted(Comparator.comparingLong(Gap::students).reversed())
                .toList();
        return new JobReach(job.getId(), job.getTitle(), job.getCompany() == null ? null : job.getCompany().getCompanyName(),
                job.getDeadline(), cnf, rac, wl, regret, sorted);
    }
}

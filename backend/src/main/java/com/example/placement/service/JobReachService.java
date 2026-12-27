package com.example.placement.service;

import com.example.placement.model.Job;
import com.example.placement.model.Student;
import com.example.placement.repository.JobRepository;
import com.example.placement.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

/** Counts how many students can apply for each open job, and how many need a higher CGPA. No names. */
@Service
public class JobReachService {

    public record JobReach(Long jobId, String title, String company, LocalDate deadline,
                           long cnf, long regret) {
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
        List<Student> students = studentRepository.findAllWithUsers();
        return jobRepository.findAll().stream()
                .filter(job -> job.getDeadline() != null && !job.getDeadline().isBefore(LocalDate.now()))
                .filter(job -> companyEmail == null || job.getCompany().getUser().getEmail().equalsIgnoreCase(companyEmail))
                .sorted(Comparator.comparing(Job::getDeadline).thenComparing(Job::getId))
                .map(job -> count(job, students))
                .toList();
    }

    public static JobReach count(Job job, List<Student> students) {
        long cnf = students.stream().filter(student -> meetsCgpa(student, job)).count();
        return new JobReach(job.getId(), job.getTitle(), job.getCompany() == null ? null : job.getCompany().getCompanyName(),
                job.getDeadline(), cnf, students.size() - cnf);
    }

    private static boolean meetsCgpa(Student student, Job job) {
        return job.getMinimumCgpa() == null
                || (student.getCgpa() != null && student.getCgpa().compareTo(job.getMinimumCgpa()) >= 0);
    }
}

package com.example.placement.service;

import com.example.placement.model.Company;
import com.example.placement.model.Job;
import com.example.placement.model.Skill;
import com.example.placement.repository.ApplicationRepository;
import com.example.placement.repository.CompanyRepository;
import com.example.placement.repository.JobRepository;
import com.example.placement.repository.SkillRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final CompanyRepository companyRepository;
    private final SkillRepository skillRepository;

    public JobService(JobRepository jobRepository, ApplicationRepository applicationRepository, CompanyRepository companyRepository, SkillRepository skillRepository) {
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.companyRepository = companyRepository;
        this.skillRepository = skillRepository;
    }

    /** Longest time a job may accept applications. */
    static final int MAX_OPEN_DAYS = 50;

    public Job saveJob(Job job) {
        return saveJob(job, null);
    }

    public Job saveJob(Job job, String callerEmail) {
        if (job == null) {
            throw new IllegalArgumentException("Job cannot be null");
        }
        if (job.getTitle() == null || job.getTitle().trim().isEmpty()) {
            throw new IllegalArgumentException("Job title is required");
        }
        checkSize(job.getSalary());
        checkSize(job.getMinimumCgpa());
        if (job.getSalary() != null && job.getSalary().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Salary cannot be negative");
        }
        if (job.getMinimumCgpa() != null) {
            BigDecimal minCgpa = job.getMinimumCgpa();
            if (minCgpa.compareTo(BigDecimal.ZERO) < 0 || minCgpa.compareTo(BigDecimal.valueOf(10.0)) > 0) {
                throw new IllegalArgumentException("Minimum CGPA must be between 0.0 and 10.0");
            }
        }

        checkDeadline(job.getDeadline());

        if (job.getCompany() == null && callerEmail != null && companyRepository != null) {
            companyRepository.findByUserEmail(callerEmail).ifPresent(job::setCompany);
        }

        if (job.getCompany() == null) {
            throw new IllegalArgumentException("Company is required");
        }

        if (job.getCompany().getId() != null && companyRepository != null) {
            if (!companyRepository.existsById(job.getCompany().getId())) {
                throw new IllegalArgumentException("Company not found with ID: " + job.getCompany().getId());
            }
        }

        if (job.getSkills() != null && !job.getSkills().isEmpty()) {
            job.setSkills(skillRepository.require(job.getSkills().stream().map(Skill::getId).toList()));
        }

        return jobRepository.save(job);
    }

    /** A few letters such as 1e999999999 would become a text of a gigabyte on the way to the database. */
    private static void checkSize(BigDecimal number) {
        if (number != null && (number.precision() > 30 || Math.abs((long) number.scale()) > 30)) {
            throw new IllegalArgumentException("That number is too long");
        }
    }

    private static void checkDeadline(LocalDate deadline) {
        if (deadline == null) {
            return;
        }
        if (deadline.isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Deadline cannot be in the past");
        }
        if (deadline.isAfter(LocalDate.now().plusDays(MAX_OPEN_DAYS))) {
            throw new IllegalArgumentException("A job can stay open for " + MAX_OPEN_DAYS + " days at most");
        }
    }

    public List<Job> getAllJobs() {
        return jobRepository.findAll();
    }

    public Optional<Job> getJobById(Long id) {
        return jobRepository.findById(id);
    }

    @Transactional
    public Job updateJob(Long id, Job details, String companyEmail) {
        Job existing = jobRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Job not found: " + id));

        if (companyEmail != null) {
            String ownerEmail = existing.getCompany() != null && existing.getCompany().getUser() != null
                    ? existing.getCompany().getUser().getEmail()
                    : null;
            if (ownerEmail == null || !ownerEmail.equalsIgnoreCase(companyEmail)) {
                throw new AccessDeniedException("You can only modify jobs posted by your own company");
            }
        }

        if (details.getTitle() != null && !details.getTitle().trim().isEmpty()) {
            existing.setTitle(details.getTitle().trim());
        }
        if (details.getDescription() != null) {
            existing.setDescription(details.getDescription());
        }
        if (details.getLocation() != null) {
            existing.setLocation(details.getLocation());
        }
        checkSize(details.getSalary());
        checkSize(details.getMinimumCgpa());
        if (details.getSalary() != null) {
            if (details.getSalary().compareTo(BigDecimal.ZERO) < 0) {
                throw new IllegalArgumentException("Salary cannot be negative");
            }
            existing.setSalary(details.getSalary());
        }
        if (details.getMinimumCgpa() != null) {
            if (details.getMinimumCgpa().compareTo(BigDecimal.ZERO) < 0 || details.getMinimumCgpa().compareTo(BigDecimal.valueOf(10.0)) > 0) {
                throw new IllegalArgumentException("Minimum CGPA must be between 0.0 and 10.0");
            }
            existing.setMinimumCgpa(details.getMinimumCgpa());
        }
        if (details.getJobType() != null) {
            existing.setJobType(details.getJobType());
        }
        if (details.getExperienceRequired() != null) {
            existing.setExperienceRequired(details.getExperienceRequired());
        }
        // Closed jobs stay editable, so an unchanged deadline is not checked again
        if (details.getDeadline() != null && !details.getDeadline().equals(existing.getDeadline())) {
            checkDeadline(details.getDeadline());
            existing.setDeadline(details.getDeadline());
        }

        return jobRepository.save(existing);
    }

    public void deleteJob(Long id) {
        deleteJob(id, null);
    }

    @Transactional
    public void deleteJob(Long id, String companyEmail) {
        jobRepository.lockById(id);
        Job job = jobRepository.findById(id).orElse(null);
        if (job == null) {
            return;
        }

        if (companyEmail != null) {
            String ownerEmail = job.getCompany() != null && job.getCompany().getUser() != null
                    ? job.getCompany().getUser().getEmail()
                    : null;
            if (ownerEmail == null || !ownerEmail.equalsIgnoreCase(companyEmail)) {
                throw new AccessDeniedException("You can only delete jobs posted by your own company");
            }
        }

        var apps = applicationRepository.findByJobId(id);
        if (!apps.isEmpty()) {
            applicationRepository.deleteAllInBatch(apps);
        }
        job.getSkills().clear();
        jobRepository.saveAndFlush(job);
        jobRepository.delete(job);
    }
}

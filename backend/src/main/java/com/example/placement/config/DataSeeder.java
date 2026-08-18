package com.example.placement.config;

import com.example.placement.model.*;
import com.example.placement.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository,
                      StudentRepository studentRepository,
                      CompanyRepository companyRepository,
                      JobRepository jobRepository,
                      ApplicationRepository applicationRepository,
                      PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.companyRepository = companyRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.findByEmail("chakri@gmail.com").isPresent()) {
            return; // Already initialized with main dataset
        }

        System.out.println("[DataSeeder] Initializing MySQL database with primary placement dataset...");

        // 1. ADMIN (Chakri)
        User admin = new User();
        admin.setName("Chakri (Admin)");
        admin.setEmail("chakri@gmail.com");
        admin.setPassword(passwordEncoder.encode("chakri123"));
        admin.setRole("ADMIN");
        userRepository.save(admin);

        // Backup admin
        if (!userRepository.findByEmail("admin@example.com").isPresent()) {
            User adminBackup = new User();
            adminBackup.setName("Placement Admin");
            adminBackup.setEmail("admin@example.com");
            adminBackup.setPassword(passwordEncoder.encode("password123"));
            adminBackup.setRole("ADMIN");
            userRepository.save(adminBackup);
        }

        // 2. COMPANY RECRUITERS (Rohan, Vikram, Leela)
        User rohanUser = new User();
        rohanUser.setName("Rohan (Google Recruiter)");
        rohanUser.setEmail("rohan@example.com");
        rohanUser.setPassword(passwordEncoder.encode("rohan123"));
        rohanUser.setRole("COMPANY");
        userRepository.save(rohanUser);

        Company googleCompany = new Company();
        googleCompany.setUser(rohanUser);
        googleCompany.setCompanyName("Google Cloud");
        googleCompany.setDescription("Global tech leader in cloud computing and distributed microservices.");
        googleCompany.setLocation("Bengaluru / Hyderabad");
        googleCompany.setWebsite("https://careers.google.com");
        companyRepository.save(googleCompany);

        User vikramUser = new User();
        vikramUser.setName("Vikram (Microsoft Recruiter)");
        vikramUser.setEmail("vikram@example.com");
        vikramUser.setPassword(passwordEncoder.encode("vikram123"));
        vikramUser.setRole("COMPANY");
        userRepository.save(vikramUser);

        Company microsoftCompany = new Company();
        microsoftCompany.setUser(vikramUser);
        microsoftCompany.setCompanyName("Microsoft");
        microsoftCompany.setDescription("Empowering every person and organization on the planet to achieve more.");
        microsoftCompany.setLocation("Hyderabad, India");
        microsoftCompany.setWebsite("https://careers.microsoft.com");
        companyRepository.save(microsoftCompany);

        User leelaUser = new User();
        leelaUser.setName("Leela (Amazon Recruiter)");
        leelaUser.setEmail("leela@example.com");
        leelaUser.setPassword(passwordEncoder.encode("leela123"));
        leelaUser.setRole("COMPANY");
        userRepository.save(leelaUser);

        Company amazonCompany = new Company();
        amazonCompany.setUser(leelaUser);
        amazonCompany.setCompanyName("Amazon AWS");
        amazonCompany.setDescription("World-leading cloud infrastructure, distributed data systems, and e-commerce.");
        amazonCompany.setLocation("Bengaluru, India");
        amazonCompany.setWebsite("https://amazon.jobs");
        companyRepository.save(amazonCompany);

        // 3. STUDENTS (Exact records from MySQL Workbench)
        createStudent("Tara", "tara@example.com", "tara123", "Sample Institute of Technology", "B.Tech", "CSE", 2025, "8.50", "9000000001", "https://example.com/resume");
        createStudent("Kabir", "kabir@example.com", "kabir123", "Sample Engineering College", "B.Tech", "ECE", 2026, "7.15", "9000000002", "https://example.com/resume");
        createStudent("Ishan", "ishan@example.com", "ishan123", "Sample College of Engineering", "B.Tech", "ECE", 2026, "8.29", "9000000003", "https://example.com/resume");
        createStudent("Meera", "meera@example.com", "meera123", "Sample Technical University", "BTech", "CSE", 2026, "7.50", "9000000004", "https://example.com/resume");
        createStudent("Diya", "diya@example.com", "diya123", "Sample Institute of Technology", "B.Tech", "CSE", 2025, "9.00", "9000000005", "https://example.com/resume");

        // 4. JOBS
        Job job1 = new Job();
        job1.setCompany(googleCompany);
        job1.setTitle("Software Development Engineer (SDE-1)");
        job1.setDescription("Build high-performance distributed backend services using Java, Spring Boot, and React.");
        job1.setLocation("Bengaluru, India");
        job1.setSalary(new BigDecimal("2400000.00"));
        job1.setJobType("FULL_TIME");
        job1.setMinimumCgpa(new BigDecimal("7.50"));
        job1.setExperienceRequired("Fresher (2026 Batch)");
        job1.setDeadline(LocalDate.now().plusMonths(3));
        job1.setCreatedAt(LocalDateTime.now());
        jobRepository.save(job1);

        Job job2 = new Job();
        job2.setCompany(microsoftCompany);
        job2.setTitle("Cloud Solutions Engineer");
        job2.setDescription("Design and build scalable Azure enterprise cloud architectures.");
        job2.setLocation("Hyderabad, India");
        job2.setSalary(new BigDecimal("2100000.00"));
        job2.setJobType("FULL_TIME");
        job2.setMinimumCgpa(new BigDecimal("7.00"));
        job2.setExperienceRequired("Fresher");
        job2.setDeadline(LocalDate.now().plusMonths(4));
        job2.setCreatedAt(LocalDateTime.now());
        jobRepository.save(job2);

        Job job3 = new Job();
        job3.setCompany(amazonCompany);
        job3.setTitle("AWS DevOps & Backend Engineer");
        job3.setDescription("Develop high-scale cloud services, CI/CD automation, and microservices.");
        job3.setLocation("Bengaluru, India");
        job3.setSalary(new BigDecimal("2250000.00"));
        job3.setJobType("FULL_TIME");
        job3.setMinimumCgpa(new BigDecimal("8.00"));
        job3.setExperienceRequired("0-1 Year");
        job3.setDeadline(LocalDate.now().plusMonths(2));
        job3.setCreatedAt(LocalDateTime.now());
        jobRepository.save(job3);

        // 5. APPLICATIONS
        Student diyaStudent = studentRepository.findAll().stream().filter(s -> s.getUser().getEmail().equals("diya@example.com")).findFirst().orElse(null);
        Student taraStudent = studentRepository.findAll().stream().filter(s -> s.getUser().getEmail().equals("tara@example.com")).findFirst().orElse(null);
        Student ishanStudent = studentRepository.findAll().stream().filter(s -> s.getUser().getEmail().equals("ishan@example.com")).findFirst().orElse(null);

        if (diyaStudent != null) {
            Application app1 = new Application();
            app1.setStudent(diyaStudent);
            app1.setJob(job1);
            app1.setStatus("SELECTED");
            app1.setAppliedAt(LocalDateTime.now().minusDays(3));
            applicationRepository.save(app1);
        }

        if (taraStudent != null) {
            Application app2 = new Application();
            app2.setStudent(taraStudent);
            app2.setJob(job2);
            app2.setStatus("SHORTLISTED");
            app2.setAppliedAt(LocalDateTime.now().minusDays(2));
            applicationRepository.save(app2);
        }

        if (ishanStudent != null) {
            Application app3 = new Application();
            app3.setStudent(ishanStudent);
            app3.setJob(job3);
            app3.setStatus("PENDING");
            app3.setAppliedAt(LocalDateTime.now().minusDays(1));
            applicationRepository.save(app3);
        }

        System.out.println("[DataSeeder] Successfully initialized database with Chakri, Rohan, Vikram, Leela, Diya, Tara, Ishan, Kabir, and Meera!");
    }

    private void createStudent(String name, String email, String password, String college, String degree, String branch, int graduationYear, String cgpa, String phone, String resumeUrl) {
        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole("STUDENT");
        userRepository.save(user);

        Student student = new Student();
        student.setUser(user);
        student.setCollege(college);
        student.setDegree(degree);
        student.setBranch(branch);
        student.setGraduationYear(graduationYear);
        student.setCgpa(new BigDecimal(cgpa));
        student.setPhone(phone);
        student.setResumeUrl(resumeUrl);
        studentRepository.save(student);
    }
}

package com.example.placement.config;

import com.example.placement.model.*;
import com.example.placement.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

// Must run before PasswordAutoEncoderRunner, which creates the same users without profiles
@Component
@Order(2)
public class DataSeeder implements CommandLineRunner {

    private static final List<String> STARTER_SKILLS = List.of("Java", "Spring Boot", "Python", "JavaScript", "React",
            "SQL", "Data Structures", "Machine Learning", "Docker", "Kubernetes", "AWS", "Azure", "Linux", "Networking",
            "Cybersecurity", "Selenium", "Flutter", "Figma", "Power BI", "C++", "C");

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final PasswordEncoder passwordEncoder;
    private final SkillRepository skillRepository;

    public DataSeeder(UserRepository userRepository,
                      StudentRepository studentRepository,
                      CompanyRepository companyRepository,
                      JobRepository jobRepository,
                      ApplicationRepository applicationRepository,
                      PasswordEncoder passwordEncoder,
                      SkillRepository skillRepository) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.companyRepository = companyRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.passwordEncoder = passwordEncoder;
        this.skillRepository = skillRepository;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        // 1. ADMINS (Chakri)
        if (userRepository.findByEmail("chakri@gmail.com").isEmpty()) {
            User admin = new User();
            admin.setName("Chakri (Admin)");
            admin.setEmail("chakri@gmail.com");
            admin.setPassword(unusablePassword());
            admin.setRole("ADMIN");
            userRepository.save(admin);
        }

        if (userRepository.findByEmail("kcr1606137@gmail.com").isEmpty()) {
            User admin2 = new User();
            admin2.setName("Chakri (Admin)");
            admin2.setEmail("kcr1606137@gmail.com");
            admin2.setPassword(unusablePassword());
            admin2.setRole("ADMIN");
            userRepository.save(admin2);
        }

        // Without a list, nobody could pick a skill. Admins can add more.
        if (skillRepository.count() == 0) {
            skillRepository.saveAll(STARTER_SKILLS.stream().map(name -> {
                Skill skill = new Skill();
                skill.setName(name);
                return skill;
            }).toList());
        }

        if (companyRepository.findByUserEmail("rohan@example.com").isPresent()) {
            return; // Already initialized with main dataset
        }

        System.out.println("[DataSeeder] Initializing MySQL database with primary placement dataset...");

        // 2. COMPANY RECRUITERS (Rohan, Vikram, Leela)
        User rohanUser = userRepository.findByEmail("rohan@example.com").orElseGet(User::new);
        rohanUser.setName("Rohan (Quillbanyan Recruiter)");
        rohanUser.setEmail("rohan@example.com");
        rohanUser.setPassword(unusablePassword());
        rohanUser.setRole("COMPANY");
        userRepository.save(rohanUser);

        Company quillbanyanCompany = new Company();
        quillbanyanCompany.setUser(rohanUser);
        quillbanyanCompany.setCompanyName("Quillbanyan");
        quillbanyanCompany.setDescription("Software development company");
        quillbanyanCompany.setLocation("Hyderabad");
        quillbanyanCompany.setWebsite("https://example.com");
        companyRepository.save(quillbanyanCompany);

        User vikramUser = userRepository.findByEmail("vikram@example.com").orElseGet(User::new);
        vikramUser.setName("Vikram (Tamarind Orbit Recruiter)");
        vikramUser.setEmail("vikram@example.com");
        vikramUser.setPassword(unusablePassword());
        vikramUser.setRole("COMPANY");
        userRepository.save(vikramUser);

        Company tamarindOrbitCompany = new Company();
        tamarindOrbitCompany.setUser(vikramUser);
        tamarindOrbitCompany.setCompanyName("Tamarind Orbit");
        tamarindOrbitCompany.setDescription("Associate Technical Consultant");
        tamarindOrbitCompany.setLocation("Nagpur");
        tamarindOrbitCompany.setWebsite("https://example.com");
        companyRepository.save(tamarindOrbitCompany);

        User leelaUser = userRepository.findByEmail("leela@example.com").orElseGet(User::new);
        leelaUser.setName("Leela (Monsoonbyte Recruiter)");
        leelaUser.setEmail("leela@example.com");
        leelaUser.setPassword(unusablePassword());
        leelaUser.setRole("COMPANY");
        userRepository.save(leelaUser);

        Company monsoonbyteCompany = new Company();
        monsoonbyteCompany.setUser(leelaUser);
        monsoonbyteCompany.setCompanyName("Monsoonbyte");
        monsoonbyteCompany.setDescription("AI Engineer");
        monsoonbyteCompany.setLocation("Bangalore");
        monsoonbyteCompany.setWebsite("https://example.com");
        companyRepository.save(monsoonbyteCompany);

        // 3. STUDENTS with made-up phone numbers
        createStudent("Tara", "tara@example.com", "Sample Institute of Technology", "B.Tech", "CSE", 2025, "8.50", "9000000001", "https://example.com/resume", "Java", "SQL", "Azure", "Networking");
        createStudent("Kabir", "kabir@example.com", "Sample Engineering College", "B.Tech", "ECE", 2026, "7.15", "9000000002", "https://example.com/resume", "Python", "Linux");
        createStudent("Ishan", "ishan@example.com", "Sample College of Engineering", "B.Tech", "ECE", 2026, "8.29", "9000000003", "https://example.com/resume", "Python", "AWS", "Docker");
        createStudent("Meera", "meera@example.com", "Sample Technical University", "BTech", "CSE", 2026, "7.50", "9000000004", "https://example.com/resume", "JavaScript", "Figma");
        createStudent("Diya", "diya@example.com", "Sample Institute of Technology", "B.Tech", "CSE", 2025, "9.00", "9000000005", "https://example.com/resume", "Java", "Spring Boot", "React");

        // 4. JOBS
        Job job1 = new Job();
        job1.setCompany(quillbanyanCompany);
        job1.setTitle("Software Development Engineer (SDE-1)");
        job1.setDescription("Build high-performance distributed backend services using Java, Spring Boot, and React.");
        job1.setLocation("Bengaluru, India");
        job1.setSalary(new BigDecimal("2400000.00"));
        job1.setJobType("FULL_TIME");
        job1.setMinimumCgpa(new BigDecimal("7.50"));
        job1.setExperienceRequired("Fresher (2026 Batch)");
        job1.setDeadline(LocalDate.now().plusDays(40));
        job1.setCreatedAt(LocalDateTime.now());
        job1.setSkills(skills("Java", "Spring Boot", "React"));
        jobRepository.save(job1);

        Job job2 = new Job();
        job2.setCompany(tamarindOrbitCompany);
        job2.setTitle("Cloud Solutions Engineer");
        job2.setDescription("Design and build scalable Azure enterprise cloud architectures.");
        job2.setLocation("Hyderabad, India");
        job2.setSalary(new BigDecimal("2100000.00"));
        job2.setJobType("FULL_TIME");
        job2.setMinimumCgpa(new BigDecimal("7.00"));
        job2.setExperienceRequired("Fresher");
        job2.setDeadline(LocalDate.now().plusDays(50));
        job2.setCreatedAt(LocalDateTime.now());
        job2.setSkills(skills("Azure", "Networking"));
        jobRepository.save(job2);

        Job job3 = new Job();
        job3.setCompany(monsoonbyteCompany);
        job3.setTitle("AWS DevOps & Backend Engineer");
        job3.setDescription("Develop high-scale cloud services, CI/CD automation, and microservices.");
        job3.setLocation("Bengaluru, India");
        job3.setSalary(new BigDecimal("2250000.00"));
        job3.setJobType("FULL_TIME");
        job3.setMinimumCgpa(new BigDecimal("8.00"));
        job3.setExperienceRequired("0-1 Year");
        job3.setDeadline(LocalDate.now().plusDays(30));
        job3.setCreatedAt(LocalDateTime.now());
        job3.setSkills(skills("AWS", "Docker"));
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

    /** Random placeholder; PasswordAutoEncoderRunner applies the configured password afterwards. */
    private String unusablePassword() {
        return passwordEncoder.encode(java.util.UUID.randomUUID().toString());
    }

    private void createStudent(String name, String email, String college, String degree, String branch, int graduationYear, String cgpa, String phone, String resumeUrl, String... skillNames) {
        User user = userRepository.findByEmail(email).orElseGet(User::new);
        user.setName(name);
        user.setEmail(email);
        user.setPassword(unusablePassword());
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
        student.setSkills(skills(skillNames));
        studentRepository.save(student);
    }

    /** The named skills that exist; an admin may have replaced the starter list. */
    private Set<Skill> skills(String... names) {
        Set<String> wanted = new HashSet<>(Arrays.asList(names));
        Set<Skill> found = new HashSet<>();
        for (Skill skill : skillRepository.findAll()) {
            if (wanted.contains(skill.getName())) {
                found.add(skill);
            }
        }
        return found;
    }
}

package com.example.placement.config;

import com.example.placement.model.*;
import com.example.placement.repository.*;
import org.springframework.beans.factory.annotation.Value;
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
import java.util.Map;
import java.util.Set;

// Must run before PasswordAutoEncoderRunner, which creates the same users without profiles
@Component
@Order(2)
public class DataSeeder implements CommandLineRunner {

    private static final List<String> STARTER_SKILLS = List.of("Java", "Spring Boot", "Python", "JavaScript", "React",
            "SQL", "Data Structures", "Machine Learning", "Docker", "Kubernetes", "AWS", "Azure", "Linux", "Networking",
            "Cybersecurity", "Selenium", "Flutter", "Figma", "Power BI", "C++", "C");

    static final int BATCH = 2027;

    /** The placeholder colleges of earlier versions and the made-up ones used now. */
    private static final Map<String, String> RENAMED_COLLEGES = Map.of(
            "Sample Institute of Technology", "Neelakurinji Institute of Technology",
            "Sample Engineering College", "Vennelapuram Engineering College",
            "Sample College of Engineering", "Suryatara College of Engineering",
            "Sample Technical University", "Chandravanka Institute of Engineering");

    private static final List<String> SAMPLE_STUDENTS = List.of("swatirajput@gmail.com", "praval_635@gmail.com",
            "abhinav_789@gmail.com", "srita_842@gmail.com", "nitya_123@gmail.com");

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final PasswordEncoder passwordEncoder;
    private final SkillRepository skillRepository;
    private final boolean sampleSeason;

    public DataSeeder(UserRepository userRepository,
                      StudentRepository studentRepository,
                      CompanyRepository companyRepository,
                      JobRepository jobRepository,
                      ApplicationRepository applicationRepository,
                      PasswordEncoder passwordEncoder,
                      SkillRepository skillRepository,
                      @Value("${app.sample-season:false}") boolean sampleSeason) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.companyRepository = companyRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.passwordEncoder = passwordEncoder;
        this.skillRepository = skillRepository;
        this.sampleSeason = sampleSeason;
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

        moveSampleStudentsToThisSeason();

        if (companyRepository.findByUserEmail("ram_214@gmail.com").isPresent()) {
            return; // Already initialized with main dataset
        }

        System.out.println("[DataSeeder] Initializing MySQL database with primary placement dataset...");

        // 2. COMPANY RECRUITERS (Ram, Venki, Prasanna)
        User ramUser = userRepository.findByEmail("ram_214@gmail.com").orElseGet(User::new);
        ramUser.setName("Ram (Quillbanyan Recruiter)");
        ramUser.setEmail("ram_214@gmail.com");
        ramUser.setPassword(unusablePassword());
        ramUser.setRole("COMPANY");
        userRepository.save(ramUser);

        Company quillbanyanCompany = new Company();
        quillbanyanCompany.setUser(ramUser);
        quillbanyanCompany.setCompanyName("Quillbanyan");
        quillbanyanCompany.setDescription("Software development company");
        quillbanyanCompany.setLocation("Hyderabad");
        quillbanyanCompany.setWebsite("https://example.com");
        companyRepository.save(quillbanyanCompany);

        User venkiUser = userRepository.findByEmail("venki_387@gmail.com").orElseGet(User::new);
        venkiUser.setName("Venki (Tamarind Orbit Recruiter)");
        venkiUser.setEmail("venki_387@gmail.com");
        venkiUser.setPassword(unusablePassword());
        venkiUser.setRole("COMPANY");
        userRepository.save(venkiUser);

        Company tamarindOrbitCompany = new Company();
        tamarindOrbitCompany.setUser(venkiUser);
        tamarindOrbitCompany.setCompanyName("Tamarind Orbit");
        tamarindOrbitCompany.setDescription("Associate Technical Consultant");
        tamarindOrbitCompany.setLocation("Nagpur");
        tamarindOrbitCompany.setWebsite("https://example.com");
        companyRepository.save(tamarindOrbitCompany);

        User prasannaUser = userRepository.findByEmail("prasanna_562@gmail.com").orElseGet(User::new);
        prasannaUser.setName("Prasanna (Monsoonbyte Recruiter)");
        prasannaUser.setEmail("prasanna_562@gmail.com");
        prasannaUser.setPassword(unusablePassword());
        prasannaUser.setRole("COMPANY");
        userRepository.save(prasannaUser);

        Company monsoonbyteCompany = new Company();
        monsoonbyteCompany.setUser(prasannaUser);
        monsoonbyteCompany.setCompanyName("Monsoonbyte");
        monsoonbyteCompany.setDescription("AI Engineer");
        monsoonbyteCompany.setLocation("Bangalore");
        monsoonbyteCompany.setWebsite("https://example.com");
        companyRepository.save(monsoonbyteCompany);

        // 3. STUDENTS with made-up phone numbers
        createStudent("Swati Rajput", "swatirajput@gmail.com", "Neelakurinji Institute of Technology", "B.Tech", "CSE", BATCH, "7.80", "9000000001", "https://example.com/resume", "Java", "Spring Boot", "SQL", "JavaScript", "React", "Data Structures");
        createStudent("Praval", "praval_635@gmail.com", "Vennelapuram Engineering College", "B.Tech", "ECE", BATCH, "7.15", "9000000002", "https://example.com/resume", "Python", "SQL", "Linux", "Docker");
        createStudent("Abhinav", "abhinav_789@gmail.com", "Suryatara College of Engineering", "B.Tech", "ECE", BATCH, "8.29", "9000000003", "https://example.com/resume", "Python", "SQL", "Networking");
        createStudent("Srita", "srita_842@gmail.com", "Chandravanka Institute of Engineering", "B.Tech", "CSE", BATCH, "7.50", "9000000004", "https://example.com/resume", "JavaScript", "Figma");
        createStudent("Nitya", "nitya_123@gmail.com", "Neelakurinji Institute of Technology", "B.Tech", "CSE", BATCH, "9.00", "9000000005", "https://example.com/resume", "Java", "Spring Boot", "React", "JavaScript", "Data Structures");

        // 4. JOBS
        Job job1 = new Job();
        job1.setCompany(quillbanyanCompany);
        job1.setTitle("Software Development Engineer (SDE-1)");
        job1.setDescription("Build high-performance distributed backend services using Java, Spring Boot, and React.");
        job1.setLocation("Bengaluru, India");
        job1.setSalary(new BigDecimal("2400000.00"));
        job1.setJobType("FULL_TIME");
        job1.setMinimumCgpa(new BigDecimal("7.50"));
        job1.setExperienceRequired("Fresher (" + BATCH + " Batch)");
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

        // 5. APPLICATIONS. The full season brings its own, so these three would be extra there.
        if (!sampleSeason) {
            addStarterApplications(job1, job2, job3);
        }

        System.out.println("[DataSeeder] Successfully initialized database with Chakri, Ram, Venki, Prasanna, Nitya, Swati Rajput, Abhinav, Praval, and Srita!");
    }

    private void addStarterApplications(Job job1, Job job2, Job job3) {
        Student nityaStudent = studentRepository.findAll().stream().filter(s -> s.getUser().getEmail().equals("nitya_123@gmail.com")).findFirst().orElse(null);
        Student swatiStudent = studentRepository.findAll().stream().filter(s -> s.getUser().getEmail().equals("swatirajput@gmail.com")).findFirst().orElse(null);
        Student abhinavStudent = studentRepository.findAll().stream().filter(s -> s.getUser().getEmail().equals("abhinav_789@gmail.com")).findFirst().orElse(null);

        if (nityaStudent != null) {
            Application app1 = new Application();
            app1.setStudent(nityaStudent);
            app1.setJob(job1);
            app1.setStatus("SELECTED");
            app1.setAppliedAt(LocalDateTime.now().minusDays(3));
            applicationRepository.save(app1);
        }

        if (swatiStudent != null) {
            Application app2 = new Application();
            app2.setStudent(swatiStudent);
            app2.setJob(job2);
            app2.setStatus("SHORTLISTED");
            app2.setAppliedAt(LocalDateTime.now().minusDays(2));
            applicationRepository.save(app2);
        }

        if (abhinavStudent != null) {
            Application app3 = new Application();
            app3.setStudent(abhinavStudent);
            app3.setJob(job3);
            app3.setStatus("PENDING");
            app3.setAppliedAt(LocalDateTime.now().minusDays(1));
            applicationRepository.save(app3);
        }
    }

    /** For databases filled by an earlier version. A sample profile that somebody edited is left alone. */
    private void moveSampleStudentsToThisSeason() {
        for (String email : SAMPLE_STUDENTS) {
            studentRepository.findByUserEmail(email).ifPresent(student -> {
                String college = student.getCollege() == null ? null : RENAMED_COLLEGES.get(student.getCollege());
                if (college != null) {
                    student.setCollege(college);
                    student.setGraduationYear(BATCH);
                    studentRepository.save(student);
                }
            });
        }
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

package com.example.placement.config;

import com.example.placement.model.*;
import com.example.placement.repository.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.io.InputStream;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Fills the database once with the 2027 sample season: 800 students, 42 companies and their drives.
 * Off unless SAMPLE_SEASON=true, so a real database is never filled by accident.
 * The data comes from the browser demo (npm run export-season in the frontend folder).
 */
@Component
@Order(4)
@ConditionalOnProperty(name = "app.sample-season", havingValue = "true")
public class SeasonSeeder implements CommandLineRunner {

    /** Only this seeder creates this account, so it tells whether the season is already loaded. */
    static final String MARKER = "jobs_101@gmail.com";

    record Season(List<StudentRow> students, List<CompanyRow> companies, List<JobRow> jobs,
                  List<ApplicationRow> applications) {}

    record StudentRow(String name, String email, String college, String degree, String branch, Integer graduationYear,
                      BigDecimal cgpa, String phone, String resumeUrl, List<String> skills) {}

    record CompanyRow(String recruiter, String email, String name, String location, String description,
                      String website) {}

    record JobRow(long key, String company, String title, String description, String location, BigDecimal salary,
                  String jobType, BigDecimal minimumCgpa, String experienceRequired, int closesInDays,
                  List<String> skills) {}

    record ApplicationRow(String student, long job, String status, int appliedInDays) {}

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final SkillRepository skillRepository;
    private final PasswordEncoder passwordEncoder;
    private final ObjectMapper objectMapper;

    public SeasonSeeder(UserRepository userRepository, StudentRepository studentRepository,
                        CompanyRepository companyRepository, JobRepository jobRepository,
                        ApplicationRepository applicationRepository, SkillRepository skillRepository,
                        PasswordEncoder passwordEncoder, ObjectMapper objectMapper) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.companyRepository = companyRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.skillRepository = skillRepository;
        this.passwordEncoder = passwordEncoder;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (userRepository.findByEmail(MARKER).isPresent()) {
            return;
        }
        Season season = read(objectMapper);

        // Everything already stored is read once here and reused, never duplicated or overwritten.
        Map<String, User> users = byKey(userRepository.findAll(), User::getEmail);
        Map<String, Skill> skills = byKey(skillRepository.findAll(), Skill::getName);
        Map<String, Student> students = byKey(studentRepository.findAll(), s -> s.getUser().getEmail());
        Map<String, Company> companies = byKey(companyRepository.findAll(), Company::getCompanyName);
        Map<String, Deque<Job>> storedJobs = new HashMap<>();
        for (Job job : jobRepository.findAll()) {
            storedJobs.computeIfAbsent(jobKey(job.getCompany().getCompanyName(), job.getTitle()),
                    key -> new ArrayDeque<>()).add(job);
        }
        Set<String> stored = applicationRepository.findAll().stream()
                .map(a -> a.getStudent().getId() + "/" + a.getJob().getId())
                .collect(Collectors.toCollection(HashSet::new));

        // Nobody knows this password. One hash for all, because hashing 800 times takes minutes.
        String lockedPassword = passwordEncoder.encode(UUID.randomUUID().toString());

        for (CompanyRow row : season.companies()) {
            if (!companies.containsKey(row.name())) {
                Company company = new Company();
                company.setUser(user(users, row.recruiter(), row.email(), "COMPANY", lockedPassword));
                company.setCompanyName(row.name());
                company.setLocation(row.location());
                company.setDescription(row.description());
                company.setWebsite(row.website());
                companies.put(row.name(), companyRepository.save(company));
            }
        }

        for (StudentRow row : season.students()) {
            if (!students.containsKey(row.email())) {
                Student student = new Student();
                student.setUser(user(users, row.name(), row.email(), "STUDENT", lockedPassword));
                student.setCollege(row.college());
                student.setDegree(row.degree());
                student.setBranch(row.branch());
                student.setGraduationYear(row.graduationYear());
                student.setCgpa(row.cgpa());
                student.setPhone(row.phone());
                student.setResumeUrl(row.resumeUrl());
                student.setSkills(skills(skills, row.skills()));
                students.put(row.email(), studentRepository.save(student));
            }
        }

        LocalDate today = LocalDate.now();
        Map<Long, Job> jobs = new HashMap<>();
        for (JobRow row : season.jobs()) {
            Deque<Job> same = storedJobs.getOrDefault(jobKey(row.company(), row.title()), new ArrayDeque<>());
            Job job = same.poll();
            if (job == null) {
                job = new Job();
                job.setCompany(companies.get(row.company()));
                job.setTitle(row.title());
                job.setDescription(row.description());
                job.setLocation(row.location());
                job.setSalary(row.salary());
                job.setJobType(row.jobType());
                job.setMinimumCgpa(row.minimumCgpa());
                job.setExperienceRequired(row.experienceRequired());
                job.setDeadline(today.plusDays(row.closesInDays()));
                job.setCreatedAt(today.plusDays(Math.min(row.closesInDays(), 0) - 45L).atTime(9, 0));
                job.setSkills(skills(skills, row.skills()));
                job = jobRepository.save(job);
            }
            jobs.put(row.key(), job);
        }

        for (ApplicationRow row : season.applications()) {
            Student student = students.get(row.student());
            Job job = jobs.get(row.job());
            if (stored.add(student.getId() + "/" + job.getId())) {
                Application application = new Application();
                application.setStudent(student);
                application.setJob(job);
                application.setStatus(row.status());
                // A job that was already stored may be newer than the season's application to it.
                LocalDateTime applied = today.plusDays(row.appliedInDays()).atTime(9, 0);
                LocalDateTime posted = job.getCreatedAt();
                application.setAppliedAt(posted != null && posted.isAfter(applied) ? posted : applied);
                applicationRepository.save(application);
            }
        }
        System.out.println("[SeasonSeeder] Sample season loaded: " + students.size() + " students, "
                + companies.size() + " companies.");
    }

    static Season read(ObjectMapper objectMapper) throws IOException {
        try (InputStream file = new ClassPathResource("season-2027.json").getInputStream()) {
            return objectMapper.readValue(file, Season.class);
        }
    }

    private User user(Map<String, User> users, String name, String email, String role, String password) {
        return users.computeIfAbsent(email, key -> {
            User user = new User();
            user.setName(name);
            user.setEmail(email);
            user.setRole(role);
            user.setPassword(password);
            return userRepository.save(user);
        });
    }

    private Set<Skill> skills(Map<String, Skill> known, List<String> names) {
        Set<Skill> found = new HashSet<>();
        for (String name : names) {
            found.add(known.computeIfAbsent(name, key -> {
                Skill skill = new Skill();
                skill.setName(name);
                return skillRepository.save(skill);
            }));
        }
        return found;
    }

    private static String jobKey(String company, String title) {
        return company + "\n" + title;
    }

    private static <T> Map<String, T> byKey(List<T> rows, Function<T, String> key) {
        return rows.stream().collect(Collectors.toMap(key, Function.identity(), (first, second) -> first, HashMap::new));
    }
}

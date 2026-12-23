package com.example.placement;

import com.example.placement.controller.ApplicationController;
import com.example.placement.controller.JobController;
import com.example.placement.model.Application;
import com.example.placement.model.Company;
import com.example.placement.model.Job;
import com.example.placement.model.Skill;
import com.example.placement.model.Student;
import com.example.placement.model.User;
import com.example.placement.repository.ApplicationRepository;
import com.example.placement.repository.CompanyRepository;
import com.example.placement.repository.JobRepository;
import com.example.placement.repository.StudentRepository;
import com.example.placement.repository.UserRepository;
import com.example.placement.service.ApplicationService;
import com.example.placement.service.CompanyService;
import com.example.placement.service.JobService;
import com.example.placement.service.SkillService;
import com.example.placement.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.lang.reflect.Proxy;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;

import static org.junit.jupiter.api.Assertions.*;

public class EdgeCaseRegressionTest {

    private final Authentication companyA = auth("a@corp.com", "ROLE_COMPANY");
    private final Authentication companyB = auth("b@corp.com", "ROLE_COMPANY");
    private final Authentication student1 = auth("s1@uni.com", "ROLE_STUDENT");

    private Company corpA;
    private Company corpB;
    private Student studentOne;
    private Student studentTwo;
    private Job jobB;
    private Application storedApplication;

    private JobController jobController;
    private ApplicationController applicationController;
    private CompanyService companyService;

    @BeforeEach
    void setUp() {
        corpA = company(1L, 10L, "a@corp.com");
        corpB = company(2L, 20L, "b@corp.com");
        studentOne = student(1L, 30L, "s1@uni.com");
        studentTwo = student(2L, 40L, "s2@uni.com");

        jobB = new Job();
        jobB.setId(5L);
        jobB.setTitle("Engineer");
        jobB.setCompany(corpB);
        jobB.setDeadline(LocalDate.now().plusDays(10));

        storedApplication = new Application();
        storedApplication.setId(9L);
        storedApplication.setJob(jobB);
        storedApplication.setStudent(studentTwo);
        storedApplication.setStatus("PENDING");

        CompanyRepository companies = repo(CompanyRepository.class, Map.of(
                "lockByUserEmail", args -> null,
                "findByUserEmail", args -> "a@corp.com".equals(args[0]) ? Optional.of(corpA)
                        : "b@corp.com".equals(args[0]) ? Optional.of(corpB) : Optional.empty(),
                "existsById", args -> true,
                "save", args -> args[0]));
        JobRepository jobs = repo(JobRepository.class, Map.of(
                "findById", args -> Optional.of(jobB),
                "save", args -> args[0]));
        StudentRepository students = repo(StudentRepository.class, Map.of(
                "lockByUserEmail", args -> null,
                "findById", args -> Optional.of(studentTwo),
                "findByUserEmail", args -> Optional.of(studentOne)));
        ApplicationRepository applications = repo(ApplicationRepository.class, Map.of(
                "findById", args -> Optional.of(storedApplication),
                "existsByStudentIdAndJobId", args -> false,
                "save", args -> args[0]));

        jobController = new JobController(new JobService(jobs, applications, companies, null));
        applicationController = new ApplicationController(new ApplicationService(applications, students, jobs));
        companyService = new CompanyService(companies, jobs, applications);
    }

    @Test
    @DisplayName("Creating a job ignores a client-supplied id and a rival company")
    void createJobCannotOverwriteOrImpersonate() {
        Job job = new Job();
        job.setId(5L);
        job.setTitle("New role");
        job.setCompany(corpB);

        Job created = jobController.createJob(job, companyA).getBody();
        assertNull(created.getId());
        assertSame(corpA, created.getCompany());
    }

    @Test
    @DisplayName("A job cannot be created with a deadline in the past, but today is fine")
    void createJobDeadline() {
        Job past = new Job();
        past.setTitle("Expired");
        past.setDeadline(LocalDate.now().minusDays(1));
        assertThrows(IllegalArgumentException.class, () -> jobController.createJob(past, companyA));

        Job today = new Job();
        today.setTitle("Closes today");
        today.setDeadline(LocalDate.now());
        assertEquals(HttpStatus.OK, jobController.createJob(today, companyA).getStatusCode());
    }

    @Test
    @DisplayName("A job can stay open for 50 days, not longer")
    void createJobMaximumDeadline() {
        Job longest = new Job();
        longest.setTitle("Closes in 50 days");
        longest.setDeadline(LocalDate.now().plusDays(50));
        assertEquals(HttpStatus.OK, jobController.createJob(longest, companyA).getStatusCode());

        Job tooLong = new Job();
        tooLong.setTitle("Closes in 51 days");
        tooLong.setDeadline(LocalDate.now().plusDays(51));
        assertThrows(IllegalArgumentException.class, () -> jobController.createJob(tooLong, companyA));
    }

    @Test
    @DisplayName("A student cannot apply on behalf of another student")
    void applyAlwaysUsesCaller() {
        Application request = new Application();
        request.setId(9L);
        request.setStudent(studentTwo);
        request.setJob(jobB);

        Application created = applicationController.createApplication(request, student1).getBody();
        assertNull(created.getId());
        assertSame(studentOne, created.getStudent());
    }

    @Test
    @DisplayName("A company can read an application only for its own job")
    void readApplicationRequiresOwnership() {
        assertEquals(HttpStatus.FORBIDDEN, applicationController.getApplicationById(9L, companyA).getStatusCode());
        assertEquals(HttpStatus.OK, applicationController.getApplicationById(9L, companyB).getStatusCode());
    }

    @Test
    @DisplayName("Unknown application statuses are rejected")
    void unknownStatusRejected() {
        var response = applicationController.updateApplicationStatus(9L, Map.of("status", "banana"), companyB);
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals("PENDING", storedApplication.getStatus());
    }

    @Test
    @DisplayName("Updating a company profile keeps its id and owner")
    void profileUpdateKeepsOwner() {
        Company details = company(2L, 20L, "b@corp.com");
        details.setCompanyName("Renamed");

        Company saved = companyService.updateProfile("a@corp.com", details, null);
        assertEquals("Renamed", saved.getCompanyName());
        assertEquals(1L, saved.getId());
        assertEquals("a@corp.com", saved.getUser().getEmail());
    }

    @Test
    @DisplayName("Blank skills and unknown user roles are rejected")
    void skillAndRoleValidation() {
        assertThrows(IllegalArgumentException.class, () -> new SkillService(null).saveSkill(new Skill()));

        UserRepository users = repo(UserRepository.class, Map.of(
                "findByEmail", args -> Optional.empty(),
                "save", args -> args[0]));
        UserService userService = new UserService(users, null, null, null, null, new BCryptPasswordEncoder());
        User user = user(null, " new@uni.com ");
        user.setPassword("secret");
        user.setRole("WIZARD");
        assertThrows(IllegalArgumentException.class, () -> userService.saveUser(user));

        user.setRole("student");
        User saved = userService.saveUser(user);
        assertEquals("STUDENT", saved.getRole());
        assertEquals("new@uni.com", saved.getEmail());
    }

    private static Authentication auth(String email, String role) {
        return new UsernamePasswordAuthenticationToken(email, null, List.of(new SimpleGrantedAuthority(role)));
    }

    private static User user(Long id, String email) {
        User user = new User();
        user.setId(id);
        user.setName("Test");
        user.setEmail(email);
        return user;
    }

    private static Company company(Long id, Long userId, String email) {
        Company company = new Company();
        company.setId(id);
        company.setCompanyName("Corp " + id);
        company.setUser(user(userId, email));
        return company;
    }

    private static Student student(Long id, Long userId, String email) {
        Student student = new Student();
        student.setId(id);
        student.setUser(user(userId, email));
        return student;
    }

    @SuppressWarnings("unchecked")
    private static <T> T repo(Class<T> type, Map<String, Function<Object[], Object>> methods) {
        return (T) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[]{type}, (proxy, method, args) -> {
            Function<Object[], Object> handler = methods.get(method.getName());
            if (handler == null) {
                throw new UnsupportedOperationException(method.getName());
            }
            return handler.apply(args);
        });
    }
}

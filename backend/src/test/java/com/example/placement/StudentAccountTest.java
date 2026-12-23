package com.example.placement;

import com.example.placement.dto.LoginResponse;
import com.example.placement.dto.RegisterRequest;
import com.example.placement.dto.StudentProfileRequest;
import com.example.placement.model.Application;
import com.example.placement.model.Skill;
import com.example.placement.model.Student;
import com.example.placement.model.User;
import com.example.placement.repository.ApplicationRepository;
import com.example.placement.repository.SkillRepository;
import com.example.placement.repository.StudentRepository;
import com.example.placement.repository.UserRepository;
import com.example.placement.service.JwtService;
import com.example.placement.service.StudentAccountService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.lang.reflect.InvocationHandler;
import java.lang.reflect.Proxy;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

public class StudentAccountTest {

    private static final String EMAIL = "new.student@uni.com";

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(4);
    private final Map<String, User> users = new HashMap<>();
    private final Map<String, Student> students = new HashMap<>();
    private final List<Application> applications = new ArrayList<>();
    private StudentAccountService service;

    @BeforeEach
    void setUp() {
        JwtService jwt = new JwtService();
        ReflectionTestUtils.setField(jwt, "expirationTime", 60_000L);
        jwt.init();

        service = new StudentAccountService(
                repo(UserRepository.class, (proxy, method, args) -> switch (method.getName()) {
                    case "findByEmail" -> Optional.ofNullable(users.get((String) args[0]));
                    case "save" -> {
                        User user = (User) args[0];
                        if (user.getId() == null) user.setId(100L + users.size());
                        users.put(user.getEmail(), user);
                        yield user;
                    }
                    default -> throw new UnsupportedOperationException(method.getName());
                }),
                repo(StudentRepository.class, (proxy, method, args) -> switch (method.getName()) {
                    case "lockByUserEmail" -> null;
                    case "findByUserEmail" -> Optional.ofNullable(students.get((String) args[0]));
                    case "save" -> {
                        Student student = (Student) args[0];
                        students.put(student.getUser().getEmail(), student);
                        yield student;
                    }
                    default -> throw new UnsupportedOperationException(method.getName());
                }),
                repo(ApplicationRepository.class, (proxy, method, args) -> applications),
                encoder, jwt,
                repo(SkillRepository.class, (proxy, method, args) -> method.isDefault()
                        ? InvocationHandler.invokeDefault(proxy, method, args)
                        : method.getName().equals("findAll") ? List.of(named(1L, "Java"), named(2L, "C++"))
                        : ((Set<?>) args[0]).stream().filter(id -> (Long) id <= 3).map(id -> skill((Long) id)).toList()));
    }

    private static Skill named(Long id, String name) {
        Skill skill = skill(id);
        skill.setName(name);
        return skill;
    }

    private static StudentProfileRequest withExtra(List<Long> ids, List<String> extra) {
        return new StudentProfileRequest("Asha", "Sample Institute of Technology", "B.Tech", "CSE", 2027, new BigDecimal("8"), null, null, ids, extra);
    }

    @Test
    @DisplayName("Students can add skills that are not on the list; listed ones count as listed")
    void extraSkills() {
        service.register(new RegisterRequest(EMAIL, "good-password", profile("8")));
        service.updateProfile(EMAIL, withExtra(List.of(1L), List.of("  Spring   Security ", "spring security", "java", "c++", "R")), null);
        Student student = students.get(EMAIL);
        assertEquals(List.of("Spring Security", "R"), student.getExtraSkills());
        assertEquals(Set.of(1L, 2L), student.getSkills().stream().map(Skill::getId).collect(java.util.stream.Collectors.toSet()));
        assertEquals(2, student.getSkills().size());

        String version = student.getProfileVersion();
        service.updateProfile(EMAIL, withExtra(null, null), version);
        assertEquals(List.of("Spring Security", "R"), student.getExtraSkills());
        service.updateProfile(EMAIL, withExtra(null, List.of()), null);
        assertTrue(student.getExtraSkills().isEmpty());
        assertNotEquals(version, student.getProfileVersion());
    }

    @Test
    @DisplayName("Skill names that are empty, too long, unsafe or too many are refused")
    void badExtraSkills() {
        for (String bad : new String[]{"", "   ", "123", "+++", "a,b", "<b>x</b>", "x".repeat(41), null}) {
            rejects("A skill needs", EMAIL, "good-password", withExtra(null, java.util.Collections.singletonList(bad)));
        }
        rejects("up to 15", EMAIL, "good-password",
                withExtra(null, java.util.stream.IntStream.range(0, 16).mapToObj(i -> "Skill " + i).toList()));
    }

    @Test
    @DisplayName("Typed skills survive the way to the database and back")
    void extraSkillsColumn() {
        com.example.placement.model.SkillNames column = new com.example.placement.model.SkillNames();
        assertEquals(List.of("Go", "Spring Security"), column.convertToEntityAttribute(column.convertToDatabaseColumn(List.of("Go", "Spring Security"))));
        assertNull(column.convertToDatabaseColumn(List.of()));
        assertEquals(List.of(), column.convertToEntityAttribute(null));
    }

    private static Skill skill(Long id) {
        Skill skill = new Skill();
        skill.setId(id);
        return skill;
    }

    @Test
    @DisplayName("Sign-up creates a student login and profile and signs the student in")
    void registerCreatesStudent() {
        LoginResponse response = service.register(new RegisterRequest(" New.Student@Uni.com ", "good-password", profile("8.25")));

        assertEquals("STUDENT", response.getRole());
        assertNotNull(response.getToken());
        assertTrue(encoder.matches("good-password", users.get(EMAIL).getPassword()));
        assertEquals("Asha", students.get(EMAIL).getUser().getName());
        assertEquals("9876543210", students.get(EMAIL).getPhone());
    }

    @Test
    @DisplayName("Sign-up rejects duplicate, built-in and invalid accounts without saving anything")
    void registerRejectsBadAccounts() {
        rejects("already exists", "chakri@gmail.com", "good-password", profile("8"));
        rejects("valid email", "not-an-email", "good-password", profile("8"));
        rejects("8 to 72", EMAIL, "short", profile("8"));
        rejects("space", EMAIL, " good-password", profile("8"));
        rejects("Profile details", EMAIL, "good-password", null);
        assertTrue(users.isEmpty());

        service.register(new RegisterRequest(EMAIL, "good-password", profile("8")));
        rejects("already exists", EMAIL.toUpperCase(), "good-password", profile("8"));
    }

    @Test
    @DisplayName("Profile details are validated")
    void profileValidation() {
        rejects("CGPA must be", EMAIL, "good-password", profile("10.01"));
        rejects("CGPA must be", EMAIL, "good-password", profile("-1"));
        rejects("2 decimal", EMAIL, "good-password", profile("8.123"));
        rejects("http", EMAIL, "good-password", profile("Asha", 2027, "9876543210", "javascript:alert(1)"));
        rejects("phone", EMAIL, "good-password", profile("Asha", 2027, "12ab", null));
        rejects("Graduation year", EMAIL, "good-password", profile("Asha", 1890, null, null));
        rejects("Name is required", EMAIL, "good-password", profile("  ", 2027, null, null));
        assertTrue(users.isEmpty());
    }

    @Test
    @DisplayName("CGPA can be corrected until the first application, other details always")
    void cgpaLocksAfterApplying() {
        service.register(new RegisterRequest(EMAIL, "good-password", profile("7.5")));
        service.updateProfile(EMAIL, profile("7.8"), null);
        assertEquals(new BigDecimal("7.8"), students.get(EMAIL).getCgpa());

        applications.add(new Application());
        assertThrows(IllegalArgumentException.class, () -> service.updateProfile(EMAIL, profile("9.9"), null));

        students.get(EMAIL).setCgpa(new BigDecimal("7.80")); // the transaction rolls back in the real app
        service.updateProfile(EMAIL, profile("Asha R", 2028, null, "https://example.com/cv.pdf", "7.8"), null);
        assertEquals("Asha R", students.get(EMAIL).getUser().getName());
        assertNull(students.get(EMAIL).getPhone());
    }

    @Test
    @DisplayName("An edit made on an outdated screen is refused")
    void outdatedEditIsRefused() {
        service.register(new RegisterRequest(EMAIL, "good-password", profile("8.50")));
        String version = students.get(EMAIL).getProfileVersion();

        service.updateProfile(EMAIL, profile("8.6"), version);
        assertThrows(OptimisticLockingFailureException.class, () -> service.updateProfile(EMAIL, profile("8.7"), version));
        assertEquals(new BigDecimal("8.6"), students.get(EMAIL).getCgpa());
    }

    @Test
    @DisplayName("Skills can be chosen, are kept when not sent, and unknown ones are refused")
    void skills() {
        service.register(new RegisterRequest(EMAIL, "good-password", profile("8")));
        String version = students.get(EMAIL).getProfileVersion();

        service.updateProfile(EMAIL, withSkills(List.of(1L, 2L, 2L)), version);
        assertEquals(2, students.get(EMAIL).getSkills().size());
        assertThrows(OptimisticLockingFailureException.class,
                () -> service.updateProfile(EMAIL, withSkills(List.of(3L)), version));

        service.updateProfile(EMAIL, profile("8"), null);
        assertEquals(2, students.get(EMAIL).getSkills().size());

        assertThrows(IllegalArgumentException.class, () -> service.updateProfile(EMAIL, withSkills(List.of(1L, 99L)), null));
        service.updateProfile(EMAIL, withSkills(List.of()), null);
        assertTrue(students.get(EMAIL).getSkills().isEmpty());
    }

    private static StudentProfileRequest withSkills(List<Long> ids) {
        return new StudentProfileRequest("Asha", "Sample Institute of Technology", "B.Tech", "CSE", 2027, new BigDecimal("8"), null, null, ids, null);
    }

    private void rejects(String message, String email, String password, StudentProfileRequest profile) {
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> service.register(new RegisterRequest(email, password, profile)));
        assertTrue(ex.getMessage().contains(message), ex.getMessage());
    }

    private static StudentProfileRequest profile(String cgpa) {
        return profile("Asha", 2027, "98765 43210", "https://example.com/cv.pdf", cgpa);
    }

    private static StudentProfileRequest profile(String name, int year, String phone, String resume) {
        return profile(name, year, phone, resume, "8");
    }

    private static StudentProfileRequest profile(String name, int year, String phone, String resume, String cgpa) {
        return new StudentProfileRequest(name, "Sample Institute of Technology", "B.Tech", "CSE", year, new BigDecimal(cgpa), phone, resume, null, null);
    }

    private static <T> T repo(Class<T> type, InvocationHandler handler) {
        return type.cast(Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[]{type}, handler));
    }
}

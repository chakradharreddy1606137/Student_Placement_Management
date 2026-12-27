package com.example.placement;

import com.example.placement.config.DataSeeder;
import com.example.placement.config.SeasonSeeder;
import com.example.placement.model.*;
import com.example.placement.repository.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.lang.reflect.Proxy;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.*;

public class SeasonSeederTest {

    private final List<User> users = new ArrayList<>();
    private final List<Student> students = new ArrayList<>();
    private final List<Company> companies = new ArrayList<>();
    private final List<Job> jobs = new ArrayList<>();
    private final List<Application> applications = new ArrayList<>();
    private final List<Skill> skills = new ArrayList<>();

    private final SeasonSeeder seeder = new SeasonSeeder(
            repository(UserRepository.class, users), repository(StudentRepository.class, students),
            repository(CompanyRepository.class, companies), repository(JobRepository.class, jobs),
            repository(ApplicationRepository.class, applications), repository(SkillRepository.class, skills),
            new BCryptPasswordEncoder(4), new ObjectMapper());

    @Test
    @DisplayName("It only runs when the setting is exactly true")
    void offByDefault() {
        ConditionalOnProperty condition = SeasonSeeder.class.getAnnotation(ConditionalOnProperty.class);
        assertArrayEquals(new String[]{"app.sample-season"}, condition.name());
        assertEquals("true", condition.havingValue());
        assertFalse(condition.matchIfMissing());
    }

    @Test
    @DisplayName("An empty database gets 800 students of the 2027 batch, 42 companies and valid applications")
    void fillsTheSeason() throws Exception {
        seeder.run();

        assertEquals(800, students.size());
        assertEquals(42, companies.size());
        assertEquals(122, jobs.size());
        assertEquals(842, users.size());
        assertTrue(users.stream().allMatch(u -> u.getEmail().equals("swatirajput@gmail.com")
                || u.getEmail().matches("[a-z]+_\\d+@gmail\\.com")));
        assertEquals(842, users.stream().map(User::getEmail).distinct().count());
        assertEquals(5682, applications.size());
        assertEquals(Map.of("PENDING", 366L, "SHORTLISTED", 77L, "SELECTED", 30L, "REJECTED", 70L), applications.stream()
                .filter(a -> "Quillbanyan".equals(a.getJob().getCompany().getCompanyName()))
                .collect(Collectors.groupingBy(Application::getStatus, Collectors.counting())));
        assertTrue(students.stream().allMatch(s -> s.getGraduationYear() == 2027));
        assertEquals(800, students.stream().map(s -> s.getUser().getEmail()).distinct().count());
        assertEquals(applications.size(), applications.stream()
                .map(a -> a.getStudent().getId() + "/" + a.getJob().getId()).distinct().count());
        assertEquals(applications.size(), applications.stream()
                .map(a -> a.getStudent().getId() + "/" + a.getJob().getCompany().getId()).distinct().count(),
                "a student appears once per company");
        for (Application application : applications) {
            assertTrue(application.getStudent().getCgpa().compareTo(application.getJob().getMinimumCgpa()) >= 0);
            assertFalse(application.getAppliedAt().toLocalDate().isAfter(LocalDate.now()));
            assertFalse(application.getAppliedAt().isBefore(application.getJob().getCreatedAt()));
            assertFalse(application.getAppliedAt().toLocalDate().isAfter(application.getJob().getDeadline()));
        }
        long selected = applications.stream().filter(a -> "SELECTED".equals(a.getStatus()))
                .map(a -> a.getStudent().getId()).distinct().count();
        assertEquals(610, selected);
    }

    @Test
    @DisplayName("A second start adds and changes nothing")
    void runsOnce() throws Exception {
        seeder.run();
        students.get(0).setCollege("Changed by hand");
        int before = applications.size();

        seeder.run();

        assertEquals(800, students.size());
        assertEquals(842, users.size());
        assertEquals(before, applications.size());
        assertEquals("Changed by hand", students.get(0).getCollege());
    }

    @Test
    @DisplayName("Rows that are already stored are reused, not doubled or overwritten")
    void keepsStoredRows() throws Exception {
        User user = new User();
        user.setId(9001L);
        user.setName("Swati");
        user.setEmail("swatirajput@gmail.com");
        user.setRole("STUDENT");
        user.setPassword("kept");
        users.add(user);
        Student student = new Student();
        student.setId(9001L);
        student.setUser(user);
        student.setCollege("My own entry");
        students.add(student);

        seeder.run();

        assertEquals(800, students.size());
        assertEquals("My own entry", student.getCollege());
        assertEquals("kept", user.getPassword());
        assertTrue(applications.stream().anyMatch(a -> a.getStudent() == student));
    }

    @Test
    @DisplayName("Nobody can log in to a season account with a guessable password")
    void accountsAreLocked() throws Exception {
        seeder.run();
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(4);
        Set<String> hashes = users.stream().map(User::getPassword).collect(Collectors.toSet());
        for (String hash : hashes) {
            assertTrue(hash.startsWith("$2"));
            for (String guess : List.of("", "password", "demo", "123456", "jobs_101@gmail.com")) {
                assertFalse(encoder.matches(guess, hash));
            }
        }
        assertTrue(users.stream().noneMatch(u -> "ADMIN".equals(u.getRole())));
    }

    @Test
    @DisplayName("The three starter applications are left out when the full season is on")
    void starterApplicationsOnlyWithoutTheSeason() throws Exception {
        starter(true).run();
        assertEquals(0, applications.size());

        List.of(users, students, companies, jobs, skills).forEach(List::clear);
        starter(false).run();
        assertEquals(List.of("SELECTED", "SHORTLISTED", "PENDING"),
                applications.stream().map(Application::getStatus).toList());
    }

    private DataSeeder starter(boolean sampleSeason) {
        return new DataSeeder(
                repository(UserRepository.class, users), repository(StudentRepository.class, students),
                repository(CompanyRepository.class, companies), repository(JobRepository.class, jobs),
                repository(ApplicationRepository.class, applications), new BCryptPasswordEncoder(4),
                repository(SkillRepository.class, skills), sampleSeason);
    }

    @SuppressWarnings("unchecked")
    private static <R, T> R repository(Class<R> type, List<T> rows) {
        return (R) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[]{type}, (proxy, method, args) ->
                switch (method.getName()) {
                    case "findAll" -> new ArrayList<>(rows);
                    case "findByEmail" -> rows.stream()
                            .filter(row -> args[0].equals(((User) row).getEmail())).findFirst();
                    case "findByUserEmail" -> rows.stream().filter(row -> args[0].equals(
                            (row instanceof Student s ? s.getUser() : ((Company) row).getUser()).getEmail())).findFirst();
                    case "count" -> (long) rows.size();
                    case "saveAll" -> {
                        ((Iterable<T>) args[0]).forEach(rows::add);
                        yield args[0];
                    }
                    case "save" -> {
                        ReflectionTestUtils.setField(args[0], "id", rows.size() + 1L);
                        rows.add((T) args[0]);
                        yield args[0];
                    }
                    default -> throw new UnsupportedOperationException(method.getName());
                });
    }
}

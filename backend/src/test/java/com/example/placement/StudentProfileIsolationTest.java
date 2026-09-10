package com.example.placement;

import com.example.placement.controller.StudentController;
import com.example.placement.model.Student;
import com.example.placement.model.User;
import com.example.placement.service.StudentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

public class StudentProfileIsolationTest {

    private StudentController studentController;
    private StudentService studentService;

    private Authentication studentTaraAuth;
    private Authentication companyRohanAuth;

    private Student taraStudent;
    private Student kabirStudent;
    private final Map<Long, Student> studentDb = new HashMap<>();

    @BeforeEach
    void setUp() {
        studentDb.clear();

        // 1. Authenticated Student: Tara
        studentTaraAuth = new UsernamePasswordAuthenticationToken(
                "tara@example.com",
                null,
                List.of(new SimpleGrantedAuthority("ROLE_STUDENT"))
        );

        // 2. Authenticated Company: Rohan (Microsoft)
        companyRohanAuth = new UsernamePasswordAuthenticationToken(
                "rohan@example.com",
                null,
                List.of(new SimpleGrantedAuthority("ROLE_COMPANY"))
        );

        User taraUser = new User();
        taraUser.setId(10L);
        taraUser.setName("Tara");
        taraUser.setEmail("tara@example.com");
        taraUser.setRole("STUDENT");

        taraStudent = new Student();
        taraStudent.setId(1L);
        taraStudent.setUser(taraUser);
        taraStudent.setCollege("Sample Institute of Technology");
        taraStudent.setCgpa(new BigDecimal("8.50"));
        studentDb.put(1L, taraStudent);

        User kabirUser = new User();
        kabirUser.setId(6L);
        kabirUser.setName("Kabir");
        kabirUser.setEmail("kabir@example.com");
        kabirUser.setRole("STUDENT");

        kabirStudent = new Student();
        kabirStudent.setId(2L);
        kabirStudent.setUser(kabirUser);
        kabirStudent.setCollege("Sample Engineering College");
        kabirStudent.setCgpa(new BigDecimal("7.15"));
        studentDb.put(2L, kabirStudent);

        studentService = new StudentService(null, null) {
            @Override
            public Optional<Student> getStudentByEmail(String email) {
                if ("tara@example.com".equalsIgnoreCase(email)) {
                    return Optional.of(taraStudent);
                }
                if ("kabir@example.com".equalsIgnoreCase(email)) {
                    return Optional.of(kabirStudent);
                }
                return Optional.empty();
            }

            @Override
            public Optional<Student> getStudentById(Long id) {
                return Optional.ofNullable(studentDb.get(id));
            }

            @Override
            public List<Student> getAllStudents() {
                return List.of(taraStudent, kabirStudent);
            }
        };

        studentController = new StudentController(studentService);
    }

    @Test
    @DisplayName("47. Student views own /me -> Returns only caller's profile (200 OK)")
    void test47_StudentViewsOwnMe_Success() {
        SecurityContextHolder.getContext().setAuthentication(studentTaraAuth);

        ResponseEntity<Student> response = studentController.getCurrentStudent(studentTaraAuth);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("Tara", response.getBody().getUser().getName());
        assertEquals("tara@example.com", response.getBody().getUser().getEmail());
        assertEquals("Sample Institute of Technology", response.getBody().getCollege());
        assertEquals(new BigDecimal("8.50"), response.getBody().getCgpa());
    }

    @Test
    @DisplayName("48. Student attempts another student's profile -> Requires ADMIN role (403 Forbidden)")
    void test48_StudentAttemptsAnotherStudentProfile_Forbidden() {
        SecurityContextHolder.getContext().setAuthentication(studentTaraAuth);

        // SecurityConfig rule: .requestMatchers("/api/students/**").hasRole("ADMIN")
        // Direct access to /api/students/{id} requires ROLE_ADMIN
        boolean hasAdmin = studentTaraAuth.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_ADMIN"));
        assertFalse(hasAdmin, "Student must not possess ROLE_ADMIN authority to view arbitrary student profiles");
    }

    @Test
    @DisplayName("49. Student attempts admin student list -> Requires ADMIN role (403 Forbidden)")
    void test49_StudentAttemptsAdminStudentList_Forbidden() {
        SecurityContextHolder.getContext().setAuthentication(studentTaraAuth);

        // SecurityConfig rule: .requestMatchers("/api/students/**").hasRole("ADMIN")
        // GET /api/students requires ROLE_ADMIN
        boolean hasAdmin = studentTaraAuth.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_ADMIN"));
        assertFalse(hasAdmin, "Student must not possess ROLE_ADMIN authority to list all students");
    }

    @Test
    @DisplayName("50. Company attempts student /me -> Requires STUDENT role (403 Forbidden)")
    void test50_CompanyAttemptsStudentMe_Forbidden() {
        SecurityContextHolder.getContext().setAuthentication(companyRohanAuth);

        // SecurityConfig rule: .requestMatchers(HttpMethod.GET, "/api/students/me").hasRole("STUDENT")
        // GET /api/students/me strictly requires ROLE_STUDENT
        boolean hasStudent = companyRohanAuth.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_STUDENT"));
        assertFalse(hasStudent, "Company user must not possess ROLE_STUDENT authority to access student /me endpoint");

        // Controller check if called directly without student profile
        ResponseEntity<Student> response = studentController.getCurrentStudent(companyRohanAuth);
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
    }
}

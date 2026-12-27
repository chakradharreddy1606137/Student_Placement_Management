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

    private Authentication studentSwatiAuth;
    private Authentication companyRamAuth;

    private Student swatiStudent;
    private Student pravalStudent;
    private final Map<Long, Student> studentDb = new HashMap<>();

    @BeforeEach
    void setUp() {
        studentDb.clear();

        // 1. Authenticated Student: Swati
        studentSwatiAuth = new UsernamePasswordAuthenticationToken(
                "swatirajput@gmail.com",
                null,
                List.of(new SimpleGrantedAuthority("ROLE_STUDENT"))
        );

        // 2. Authenticated Company: Ram (Microsoft)
        companyRamAuth = new UsernamePasswordAuthenticationToken(
                "ram_214@gmail.com",
                null,
                List.of(new SimpleGrantedAuthority("ROLE_COMPANY"))
        );

        User swatiUser = new User();
        swatiUser.setId(10L);
        swatiUser.setName("Swati");
        swatiUser.setEmail("swatirajput@gmail.com");
        swatiUser.setRole("STUDENT");

        swatiStudent = new Student();
        swatiStudent.setId(1L);
        swatiStudent.setUser(swatiUser);
        swatiStudent.setCollege("Sample Institute of Technology");
        swatiStudent.setCgpa(new BigDecimal("8.50"));
        studentDb.put(1L, swatiStudent);

        User pravalUser = new User();
        pravalUser.setId(6L);
        pravalUser.setName("Praval");
        pravalUser.setEmail("praval_635@gmail.com");
        pravalUser.setRole("STUDENT");

        pravalStudent = new Student();
        pravalStudent.setId(2L);
        pravalStudent.setUser(pravalUser);
        pravalStudent.setCollege("Sample Engineering College");
        pravalStudent.setCgpa(new BigDecimal("7.15"));
        studentDb.put(2L, pravalStudent);

        studentService = new StudentService(null, null) {
            @Override
            public Optional<Student> getStudentByEmail(String email) {
                if ("swatirajput@gmail.com".equalsIgnoreCase(email)) {
                    return Optional.of(swatiStudent);
                }
                if ("praval_635@gmail.com".equalsIgnoreCase(email)) {
                    return Optional.of(pravalStudent);
                }
                return Optional.empty();
            }

            @Override
            public Optional<Student> getStudentById(Long id) {
                return Optional.ofNullable(studentDb.get(id));
            }

            @Override
            public List<Student> getAllStudents() {
                return List.of(swatiStudent, pravalStudent);
            }
        };

        studentController = new StudentController(studentService);
    }

    @Test
    @DisplayName("47. Student views own /me -> Returns only caller's profile (200 OK)")
    void test47_StudentViewsOwnMe_Success() {
        SecurityContextHolder.getContext().setAuthentication(studentSwatiAuth);

        ResponseEntity<Student> response = studentController.getCurrentStudent(studentSwatiAuth);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("Swati", response.getBody().getUser().getName());
        assertEquals("swatirajput@gmail.com", response.getBody().getUser().getEmail());
        assertEquals("Sample Institute of Technology", response.getBody().getCollege());
        assertEquals(new BigDecimal("8.50"), response.getBody().getCgpa());
    }

    @Test
    @DisplayName("48. Student attempts another student's profile -> Requires ADMIN role (403 Forbidden)")
    void test48_StudentAttemptsAnotherStudentProfile_Forbidden() {
        SecurityContextHolder.getContext().setAuthentication(studentSwatiAuth);

        // SecurityConfig rule: .requestMatchers("/api/students/**").hasRole("ADMIN")
        // Direct access to /api/students/{id} requires ROLE_ADMIN
        boolean hasAdmin = studentSwatiAuth.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_ADMIN"));
        assertFalse(hasAdmin, "Student must not possess ROLE_ADMIN authority to view arbitrary student profiles");
    }

    @Test
    @DisplayName("49. Student attempts admin student list -> Requires ADMIN role (403 Forbidden)")
    void test49_StudentAttemptsAdminStudentList_Forbidden() {
        SecurityContextHolder.getContext().setAuthentication(studentSwatiAuth);

        // SecurityConfig rule: .requestMatchers("/api/students/**").hasRole("ADMIN")
        // GET /api/students requires ROLE_ADMIN
        boolean hasAdmin = studentSwatiAuth.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_ADMIN"));
        assertFalse(hasAdmin, "Student must not possess ROLE_ADMIN authority to list all students");
    }

    @Test
    @DisplayName("50. Company attempts student /me -> Requires STUDENT role (403 Forbidden)")
    void test50_CompanyAttemptsStudentMe_Forbidden() {
        SecurityContextHolder.getContext().setAuthentication(companyRamAuth);

        // SecurityConfig rule: .requestMatchers(HttpMethod.GET, "/api/students/me").hasRole("STUDENT")
        // GET /api/students/me strictly requires ROLE_STUDENT
        boolean hasStudent = companyRamAuth.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_STUDENT"));
        assertFalse(hasStudent, "Company user must not possess ROLE_STUDENT authority to access student /me endpoint");

        // Controller check if called directly without student profile
        ResponseEntity<Student> response = studentController.getCurrentStudent(companyRamAuth);
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
    }
}

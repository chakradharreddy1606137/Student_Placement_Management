package com.example.placement;

import com.example.placement.config.SampleAccountCleanup;
import com.example.placement.model.*;
import com.example.placement.repository.CompanyRepository;
import com.example.placement.repository.StudentRepository;
import com.example.placement.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.lang.reflect.Proxy;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

public class SampleAccountCleanupTest {

    private final List<User> users = new ArrayList<>();
    private int saved;

    private final SampleAccountCleanup cleanup = new SampleAccountCleanup(userRepository(),
            unused(StudentRepository.class), unused(CompanyRepository.class), new BCryptPasswordEncoder(4), new ObjectMapper());

    @Test
    @DisplayName("Sample accounts get their new email and keep everything else, other accounts are not touched")
    void movesOnlySampleAccounts() throws Exception {
        User ram = add("Ram", "ram@example.com");
        User season = add("Lakshmi Gupta", "lakshmi.gupta@example.com");
        User recruiter = add("Recruiter", "jobs101@example.com");
        User other = add("Someone", "someone.else@example.com");
        User admin = add("Chakri", "chakri@gmail.com");

        cleanup.run();

        assertEquals("ram_214@gmail.com", ram.getEmail());
        assertTrue(season.getEmail().matches("lakshmigupta_\\d{3}@gmail\\.com"), season.getEmail());
        assertEquals("jobs_101@gmail.com", recruiter.getEmail());
        assertEquals("someone.else@example.com", other.getEmail());
        assertEquals("chakri@gmail.com", admin.getEmail());
        assertEquals(3, saved);
        assertTrue(users.stream().allMatch(user -> "kept".equals(user.getPassword())));
        assertEquals("Lakshmi Gupta", season.getName());

        cleanup.run();
        assertEquals(3, saved);
    }

    @Test
    @DisplayName("Without the season only the built-in sample accounts move")
    void leavesSeasonNamesAloneWithoutTheSeason() throws Exception {
        User swati = add("Swati", "Swati@Example.com");
        User sameName = add("Lakshmi Gupta", "lakshmi.gupta@example.com");

        cleanup.run();

        assertEquals("swatirajput@gmail.com", swati.getEmail());
        assertEquals("lakshmi.gupta@example.com", sameName.getEmail());
    }

    @Test
    @DisplayName("An empty database and one without sample accounts stay as they are")
    void nothingToDo() throws Exception {
        cleanup.run();
        User user = add("Someone", "someone.else@example.com");
        cleanup.run();
        assertEquals("someone.else@example.com", user.getEmail());
        assertEquals(0, saved);
    }

    private User add(String name, String email) {
        User user = new User();
        user.setId(users.size() + 1L);
        user.setName(name);
        user.setEmail(email);
        user.setPassword("kept");
        users.add(user);
        return user;
    }

    private UserRepository userRepository() {
        return (UserRepository) Proxy.newProxyInstance(getClass().getClassLoader(), new Class<?>[]{UserRepository.class},
                (proxy, method, args) -> switch (method.getName()) {
                    case "findAll" -> new ArrayList<>(users);
                    case "findByEmail" -> users.stream()
                            .filter(user -> user.getEmail().equalsIgnoreCase((String) args[0])).findFirst();
                    case "save" -> {
                        saved++;
                        yield args[0];
                    }
                    default -> throw new UnsupportedOperationException(method.getName());
                });
    }

    private static <R> R unused(Class<R> type) {
        return type.cast(Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[]{type}, (proxy, method, args) -> {
            throw new UnsupportedOperationException(method.getName());
        }));
    }
}

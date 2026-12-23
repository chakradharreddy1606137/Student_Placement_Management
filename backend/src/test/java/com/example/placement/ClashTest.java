package com.example.placement;

import com.example.placement.config.JwtAuthenticationFilter;
import com.example.placement.model.Application;
import com.example.placement.model.User;
import com.example.placement.repository.AccountSecurityRepository;
import com.example.placement.repository.ApplicationRepository;
import com.example.placement.repository.UserRepository;
import com.example.placement.service.ApplicationService;
import com.example.placement.service.JwtService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.util.ReflectionTestUtils;

import java.lang.reflect.InvocationHandler;
import java.lang.reflect.Proxy;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

/** Two people, or two devices, acting on the same record. */
public class ClashTest {

    @AfterEach
    void clearLogin() {
        SecurityContextHolder.clearContext();
    }

    @Test
    @DisplayName("A status change based on an outdated screen is refused")
    void outdatedStatusChangeIsRefused() {
        Application application = new Application();
        application.setStatus("SELECTED");
        ApplicationService service = new ApplicationService(
                repo(ApplicationRepository.class, (proxy, method, args) -> switch (method.getName()) {
                    case "findById" -> Optional.of(application);
                    case "save" -> args[0];
                    default -> null;
                }), null, null);

        assertThrows(OptimisticLockingFailureException.class,
                () -> service.updateApplicationStatus(1L, "REJECTED", null, "PENDING"));
        assertEquals("SELECTED", application.getStatus());

        service.updateApplicationStatus(1L, "REJECTED", null, "SELECTED");
        assertEquals("REJECTED", application.getStatus());
    }

    @Test
    @DisplayName("A token stops working when its account is deleted, replaced or changes role")
    void tokenNeedsItsAccount() throws Exception {
        assertTrue(isLoggedIn(user("a@uni.com", "STUDENT")));
        assertFalse(isLoggedIn(null));
        assertFalse(isLoggedIn(user("other@uni.com", "STUDENT")));
        assertFalse(isLoggedIn(user("a@uni.com", "COMPANY")));
    }

    @Test
    @DisplayName("A password change ends older logins")
    void passwordChangeEndsOlderLogins() throws Exception {
        validFrom = System.currentTimeMillis() / 1000 + 5;
        assertFalse(isLoggedIn(user("a@uni.com", "STUDENT")));
    }

    private long validFrom = 0;

    private boolean isLoggedIn(User stored) throws Exception {
        SecurityContextHolder.clearContext();
        JwtService jwt = new JwtService();
        ReflectionTestUtils.setField(jwt, "expirationTime", 60_000L);
        jwt.init();
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/jobs");
        request.addHeader("Authorization", "Bearer " + jwt.generateToken(7L, "a@uni.com", "STUDENT"));
        new JwtAuthenticationFilter(jwt, repo(UserRepository.class, (proxy, method, args) -> Optional.ofNullable(stored)),
                repo(AccountSecurityRepository.class, (proxy, method, args) -> Optional.of(validFrom)))
                .doFilter(request, new MockHttpServletResponse(), new MockFilterChain());
        return SecurityContextHolder.getContext().getAuthentication() != null;
    }

    private static User user(String email, String role) {
        User user = new User();
        user.setEmail(email);
        user.setRole(role);
        return user;
    }

    private static <T> T repo(Class<T> type, InvocationHandler handler) {
        return type.cast(Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[]{type}, handler));
    }
}

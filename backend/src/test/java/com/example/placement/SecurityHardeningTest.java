package com.example.placement;

import com.example.placement.config.BodySizeFilter;
import com.example.placement.config.GlobalExceptionHandler;
import com.example.placement.model.Company;
import com.example.placement.model.Job;
import com.example.placement.model.User;
import com.example.placement.service.JobService;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.io.IOException;
import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

public class SecurityHardeningTest {

    @Test
    @DisplayName("Jobs do not show the login email of the recruiter, a company's own profile does")
    void recruiterEmailStaysPrivate() throws Exception {
        User user = new User();
        user.setName("Ram");
        user.setEmail("ram_214@gmail.com");
        Company company = new Company();
        company.setCompanyName("Quillbanyan");
        company.setUser(user);
        Job job = new Job();
        job.setTitle("Engineer");
        job.setCompany(company);
        ObjectMapper json = new ObjectMapper().registerModule(new JavaTimeModule());

        String text = json.writeValueAsString(job);
        assertTrue(text.contains("Quillbanyan"), text);
        assertFalse(text.contains("ram_214@gmail.com"), text);
        assertTrue(json.writeValueAsString(company).contains("ram_214@gmail.com"));
    }

    @Test
    @DisplayName("Unexpected errors do not show SQL to the visitor")
    void errorsStayPrivate() {
        var answer = new GlobalExceptionHandler().handleRuntimeException(new IllegalStateException("SELECT password FROM users"));
        assertEquals(500, answer.getStatusCode().value());
        assertFalse(String.valueOf(answer.getBody()).contains("SELECT"));
    }

    @Test
    @DisplayName("Large requests are refused, with and without a stated size")
    void largeRequests() throws Exception {
        BodySizeFilter filter = new BodySizeFilter();
        MockHttpServletRequest big = new MockHttpServletRequest("POST", "/api/auth/login");
        big.setContent(new byte[600 * 1024]);
        MockHttpServletResponse response = new MockHttpServletResponse();
        MockFilterChain chain = new MockFilterChain();
        filter.doFilter(big, response, chain);
        assertEquals(413, response.getStatus());
        assertNull(chain.getRequest());

        MockHttpServletRequest unstated = new MockHttpServletRequest("POST", "/api/auth/login") {
            @Override
            public long getContentLengthLong() {
                return -1;
            }
        };
        unstated.setContent(new byte[600 * 1024]);
        MockFilterChain passed = new MockFilterChain();
        filter.doFilter(unstated, new MockHttpServletResponse(), passed);
        assertThrows(IOException.class, () -> passed.getRequest().getInputStream().readAllBytes());
    }

    @Test
    @DisplayName("Numbers that would explode into a gigabyte of text are refused")
    void hugeNumbers() {
        Job job = new Job();
        job.setTitle("Engineer");
        job.setSalary(new BigDecimal("1e999999999"));
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> new JobService(null, null, null, null).saveJob(job));
        assertEquals("That number is too long", ex.getMessage());
    }
}

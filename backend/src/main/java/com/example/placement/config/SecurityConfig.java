package com.example.placement.config;

import jakarta.servlet.DispatcherType;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final com.example.placement.service.CustomUserDetailsService userDetailsService;

    @Value("${cors.allowed-origins:http://localhost:5173,http://localhost:5174}")
    private String allowedOrigins;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter, com.example.placement.service.CustomUserDetailsService userDetailsService) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.userDetailsService = userDetailsService;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            // The API only sends data, so a browser must never run or frame anything from it
            .headers(headers -> headers
                .contentSecurityPolicy(csp -> csp.policyDirectives("default-src 'none'; frame-ancestors 'none'"))
                .referrerPolicy(referrer -> referrer.policy(
                        org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter.ReferrerPolicy.NO_REFERRER))
            )
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            // 401 (not 403) for missing or expired tokens, so the frontend can end the session
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED))
            )
            .authorizeHttpRequests(auth -> auth
                // Let the error page render, otherwise a 403 for a wrong role turns into a 401
                .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()

                // Allow CORS preflight requests
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // Public Health and Status Endpoints
                .requestMatchers("/", "/api/health", "/api/status", "/actuator/health/**").permitAll()

                // Public Auth Endpoints
                .requestMatchers("/api/auth/**").permitAll()

                // Admin only endpoints
                .requestMatchers("/api/users/**").hasRole("ADMIN")

                // A setup pass (password right, no second step yet) opens these two and nothing else
                .requestMatchers(HttpMethod.POST, "/api/account/two-step/start", "/api/account/two-step/finish")
                    .hasAnyRole("SETUP", "STUDENT", "COMPANY", "ADMIN")

                // Student endpoints
                .requestMatchers(HttpMethod.GET, "/api/students/me").hasRole("STUDENT")
                .requestMatchers(HttpMethod.PUT, "/api/students/me").hasRole("STUDENT")
                .requestMatchers(HttpMethod.GET, "/api/applications/my").hasRole("STUDENT")
                .requestMatchers(HttpMethod.POST, "/api/applications/**").hasAnyRole("STUDENT", "ADMIN")
                .requestMatchers("/api/students/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/skills/**").hasAnyRole("STUDENT", "COMPANY", "ADMIN")
                .requestMatchers("/api/skills/**").hasRole("ADMIN")

                // Company endpoints
                .requestMatchers(HttpMethod.GET, "/api/jobs/reach").hasAnyRole("COMPANY", "ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/companies/me").hasRole("COMPANY")
                .requestMatchers(HttpMethod.PUT, "/api/companies/me").hasRole("COMPANY")
                .requestMatchers(HttpMethod.POST, "/api/jobs/**").hasAnyRole("COMPANY", "ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/jobs/**").hasAnyRole("COMPANY", "ADMIN")
                .requestMatchers(HttpMethod.PATCH, "/api/jobs/**").hasAnyRole("COMPANY", "ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/jobs/**").hasAnyRole("COMPANY", "ADMIN")
                .requestMatchers("/api/companies/**").hasRole("ADMIN")

                // Shared authenticated endpoints
                .requestMatchers(HttpMethod.GET, "/api/jobs/**").hasAnyRole("STUDENT", "COMPANY", "ADMIN")
                .requestMatchers("/api/applications/**").hasAnyRole("COMPANY", "ADMIN")

                // All other endpoints require a complete login
                .anyRequest().hasAnyRole("STUDENT", "COMPANY", "ADMIN")
            )
            .userDetailsService(userDetailsService)
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        
        List<String> origins = Arrays.stream(allowedOrigins.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();

        if (origins.contains("*")) {
            configuration.setAllowedOriginPatterns(List.of("*"));
        } else {
            configuration.setAllowedOrigins(origins);
        }

        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        configuration.setAllowedHeaders(List.of("*"));
        // Logins travel in the Authorization header, never in cookies, so credentials stay off

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}


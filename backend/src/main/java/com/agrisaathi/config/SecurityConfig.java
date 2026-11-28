package com.agrisaathi.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfigurationSource;

import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Instant;

/**
 * Real security rules (replaces the Phase 1 permit-all placeholder):
 * - /api/auth/**  and /api/health are public
 * - every OPTIONS request (CORS preflight) is permitted unconditionally —
 *   without this, Spring Security rejects the browser's preflight for any
 *   authenticated endpoint before CORS headers are attached, which the
 *   browser then reports as a CORS error rather than a 401/403
 * - everything else under /api/** requires a valid JWT
 * Stateless (no sessions) since the frontend is a pure JSON/JWT client.
 * Password checks happen directly in AuthServiceImpl via PasswordEncoder
 * (no UserDetailsService/AuthenticationManager needed for this simple case).
 */
@Configuration
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;
    private final CorsConfigurationSource corsConfigurationSource;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter, CorsConfigurationSource corsConfigurationSource) {
        this.jwtAuthFilter = jwtAuthFilter;
        this.corsConfigurationSource = corsConfigurationSource;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(cors -> cors.configurationSource(corsConfigurationSource))
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                    .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                    .requestMatchers("/api/auth/**", "/api/health", "/api/health/outbound", "/error").permitAll()
                    .anyRequest().authenticated()
            )
            // Without these, Spring Security answers a missing/expired token with an empty 403.
            // The frontend needs a 401 (to send the user back to login) in the same JSON shape as other errors.
            .exceptionHandling(ex -> ex
                    .authenticationEntryPoint((req, res, e) ->
                            writeError(res, 401, "Unauthorized", "Please log in again.", req.getRequestURI()))
                    .accessDeniedHandler((req, res, e) ->
                            writeError(res, 403, "Forbidden", "You do not have access to this.", req.getRequestURI())))
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    private static void writeError(HttpServletResponse res, int status, String error, String message, String path)
            throws IOException {
        res.setStatus(status);
        res.setContentType("application/json");
        res.setCharacterEncoding("UTF-8");
        String safePath = path == null ? "" : path.replace("\\", "").replace("\"", "");
        res.getWriter().write("{\"timestamp\":\"" + Instant.now() + "\",\"status\":" + status
                + ",\"error\":\"" + error + "\",\"message\":\"" + message + "\",\"path\":\"" + safePath + "\"}");
    }
}

package com.agrisaathi.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Slows down password guessing: at most 10 login/register attempts per client address per 15 minutes
 * (in memory, per server instance). The client address is the first X-Forwarded-For entry, which the Caddy
 * proxy sets itself; the API port is not reachable from outside, so clients cannot forge it.
 */
@Component
public class AuthRateLimitFilter extends OncePerRequestFilter {

    private static final int MAX_ATTEMPTS = 10;
    private static final long WINDOW_MS = 15 * 60 * 1000L;
    private static final int MAX_TRACKED = 20_000;

    private final Map<String, Deque<Long>> hits = new ConcurrentHashMap<>();

    @Value("${app.rate-limit.enabled:true}")
    private boolean enabled;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        return !enabled || !"POST".equalsIgnoreCase(request.getMethod())
                || !("/api/auth/login".equals(path) || "/api/auth/register".equals(path));
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        long now = System.currentTimeMillis();
        if (hits.size() > MAX_TRACKED) hits.clear(); // crude memory guard

        String forwarded = request.getHeader("X-Forwarded-For");
        String ip = forwarded != null && !forwarded.isBlank() ? forwarded.split(",")[0].trim() : request.getRemoteAddr();
        Deque<Long> q = hits.computeIfAbsent(ip, k -> new ArrayDeque<>());
        boolean blocked;
        synchronized (q) {
            while (!q.isEmpty() && now - q.peekFirst() > WINDOW_MS) q.pollFirst();
            blocked = q.size() >= MAX_ATTEMPTS;
            if (!blocked) q.addLast(now);
        }
        if (blocked) {
            response.setStatus(429);
            response.setContentType("application/json");
            response.setHeader("Retry-After", "900");
            response.getWriter().write("{\"status\":429,\"message\":\"Too many attempts. Please wait 15 minutes and try again.\"}");
            return;
        }
        chain.doFilter(request, response);
    }
}

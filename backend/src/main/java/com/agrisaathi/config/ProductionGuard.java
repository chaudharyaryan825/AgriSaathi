package com.agrisaathi.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;

/** In the "prod" profile the app refuses to start with development defaults. */
@Component
@Profile("prod")
public class ProductionGuard {

    @Value("${app.jwt.secret:}")
    private String jwtSecret;

    @Value("${spring.datasource.password:}")
    private String dbPassword;

    @Value("${app.demo-data:true}")
    private boolean demoData;

    @PostConstruct
    void check() {
        if (jwtSecret == null || jwtSecret.length() < 48 || jwtSecret.contains("change-this") || jwtSecret.contains("dev-only")) {
            throw new IllegalStateException("Refusing to start: set JWT_SECRET to a random value of at least 48 characters (openssl rand -base64 48).");
        }
        if (dbPassword == null || dbPassword.length() < 12 || dbPassword.equals("root")) {
            throw new IllegalStateException("Refusing to start: set DB_PASSWORD to a strong password (12+ characters).");
        }
        if (demoData) {
            throw new IllegalStateException("Refusing to start: APP_DEMO_DATA must be false in production (it creates a known demo login and made-up prices).");
        }
    }
}

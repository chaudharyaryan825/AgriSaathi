package com.agrisaathi;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class AgriSaathiApplication {
    public static void main(String[] args) {
        SpringApplication.run(AgriSaathiApplication.class, args);
    }
}

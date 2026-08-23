package com.medipredx;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class MedipredxApplication {
    public static void main(String[] args) {
        SpringApplication.run(MedipredxApplication.class, args);
    }
}

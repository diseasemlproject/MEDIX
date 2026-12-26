package com.medipredx.controller;

import com.medipredx.dto.CommonDTOs.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class HealthController {

    @GetMapping({"/", "/health"})
    public ResponseEntity<ApiResponse<Map<String, String>>> health() {
        Map<String, String> info = Map.of(
                "service", "MEDIPRED-X Backend API",
                "status", "UP",
                "diseasesEndpoint", "/api/diseases",
                "docs", "/swagger-ui.html"
        );
        return ResponseEntity.ok(new ApiResponse<>(true, "MEDIPRED-X Backend API is running.", info));
    }
}

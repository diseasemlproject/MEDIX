package com.medipredx.controller;

import com.medipredx.dto.AnalyticsDTOs.PersonalAnalyticsDTO;
import com.medipredx.dto.CommonDTOs.ApiResponse;
import com.medipredx.security.UserPrincipal;
import com.medipredx.service.AnalyticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analytics")
@Tag(name = "Analytics", description = "Personal Health Risk Analytics and Trends")
public class AnalyticsController {

    @Autowired
    private AnalyticsService analyticsService;

    @GetMapping("/personal")
    @Operation(summary = "Get personal health risk analytics dashboard data")
    public ResponseEntity<ApiResponse<PersonalAnalyticsDTO>> getPersonalAnalytics(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        PersonalAnalyticsDTO analytics = analyticsService.getPersonalAnalytics(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.ok(analytics));
    }
}

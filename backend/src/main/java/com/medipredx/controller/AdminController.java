package com.medipredx.controller;

import com.medipredx.dto.AnalyticsDTOs.AdminDashboardDTO;
import com.medipredx.dto.CommonDTOs.*;
import com.medipredx.security.UserPrincipal;
import com.medipredx.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin Operations", description = "Administrative Dashboard, User Management, Model Registry and Audit Trail")
public class AdminController {

    @Autowired
    private AdminService adminService;

    @GetMapping("/dashboard")
    @Operation(summary = "Get platform administrative overview metrics")
    public ResponseEntity<ApiResponse<AdminDashboardDTO>> getDashboard() {
        AdminDashboardDTO dashboard = adminService.getAdminDashboard();
        return ResponseEntity.ok(ApiResponse.ok(dashboard));
    }

    @GetMapping("/users")
    @Operation(summary = "Get paginated user directory with search")
    public ResponseEntity<ApiResponse<Page<AdminUserDTO>>> getUsers(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<AdminUserDTO> users = adminService.getUsers(search, pageable);
        return ResponseEntity.ok(ApiResponse.ok(users));
    }

    @PutMapping("/users/{userId}/toggle-active")
    @Operation(summary = "Toggle user active/deactivated state")
    public ResponseEntity<ApiResponse<String>> toggleUserActive(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long userId,
            HttpServletRequest request) {
        adminService.toggleUserActive(userId, userPrincipal.getId(), request.getRemoteAddr());
        return ResponseEntity.ok(ApiResponse.ok("User status updated successfully.", null));
    }

    @GetMapping("/models")
    @Operation(summary = "Get all 20 AI model metadata, versions, and validation metrics")
    public ResponseEntity<ApiResponse<List<ModelMetricDTO>>> getAllModels() {
        List<ModelMetricDTO> models = adminService.getAllModelMetrics();
        return ResponseEntity.ok(ApiResponse.ok(models));
    }

    @GetMapping("/audit-logs")
    @Operation(summary = "Get paginated platform audit logs")
    public ResponseEntity<ApiResponse<Page<AuditLogDTO>>> getAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<AuditLogDTO> logs = adminService.getAuditLogs(pageable);
        return ResponseEntity.ok(ApiResponse.ok(logs));
    }
}

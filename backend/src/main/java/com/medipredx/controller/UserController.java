package com.medipredx.controller;

import com.medipredx.dto.CommonDTOs.ApiResponse;
import com.medipredx.dto.UserDTOs.*;
import com.medipredx.security.UserPrincipal;
import com.medipredx.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@Tag(name = "User Management", description = "User profile retrieval and update endpoints")
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping("/me")
    @Operation(summary = "Get current authenticated user profile")
    public ResponseEntity<ApiResponse<UserProfileDTO>> getMyProfile(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        UserProfileDTO profile = userService.getUserProfile(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.ok(profile));
    }

    @PutMapping("/me")
    @Operation(summary = "Update current user profile information")
    public ResponseEntity<ApiResponse<UserProfileDTO>> updateMyProfile(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestBody UpdateProfileRequest req,
            HttpServletRequest request) {
        UserProfileDTO profile = userService.updateProfile(userPrincipal.getId(), req, request.getRemoteAddr());
        return ResponseEntity.ok(ApiResponse.ok("Profile updated successfully.", profile));
    }

    @DeleteMapping("/me")
    @Operation(summary = "Deactivate current user account")
    public ResponseEntity<ApiResponse<String>> deleteAccount(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            HttpServletRequest request) {
        userService.deleteAccount(userPrincipal.getId(), request.getRemoteAddr());
        return ResponseEntity.ok(ApiResponse.ok("Account deactivated successfully.", null));
    }
}

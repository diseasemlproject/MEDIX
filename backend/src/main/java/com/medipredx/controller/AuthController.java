package com.medipredx.controller;

import com.medipredx.dto.AuthDTOs.*;
import com.medipredx.dto.CommonDTOs.ApiResponse;
import com.medipredx.security.UserPrincipal;
import com.medipredx.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication", description = "User Registration, Login, Token Refresh and Password Management")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/register")
    @Operation(summary = "Register a new user account")
    public ResponseEntity<ApiResponse<AuthResponse>> register(
            @Valid @RequestBody RegisterRequest req,
            HttpServletRequest request) {
        String ip = request.getRemoteAddr();
        AuthResponse response = authService.register(req, ip);
        return ResponseEntity.ok(ApiResponse.ok("Registration successful. Welcome to MEDIPRED-X!", response));
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate user with email and password")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest req,
            HttpServletRequest request) {
        String ip = request.getRemoteAddr();
        AuthResponse response = authService.login(req, ip);
        return ResponseEntity.ok(ApiResponse.ok("Login successful.", response));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Refresh expired access token")
    public ResponseEntity<ApiResponse<TokenRefreshResponse>> refreshToken(
            @Valid @RequestBody TokenRefreshRequest req) {
        TokenRefreshResponse response = authService.refreshToken(req);
        return ResponseEntity.ok(ApiResponse.ok("Token refreshed successfully.", response));
    }

    @PostMapping("/logout")
    @Operation(summary = "Logout user and invalidate active session")
    public ResponseEntity<ApiResponse<String>> logout(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            HttpServletRequest request) {
        if (userPrincipal != null) {
            authService.logout(userPrincipal.getId(), request.getRemoteAddr());
        }
        return ResponseEntity.ok(ApiResponse.ok("Logged out successfully.", null));
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Request password reset email")
    public ResponseEntity<ApiResponse<String>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest req,
            HttpServletRequest request) {
        authService.forgotPassword(req, request.getRemoteAddr());
        return ResponseEntity.ok(ApiResponse.ok("If the email is registered, password reset instructions have been dispatched.", null));
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Reset password using reset token")
    public ResponseEntity<ApiResponse<String>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest req,
            HttpServletRequest request) {
        authService.resetPassword(req, request.getRemoteAddr());
        return ResponseEntity.ok(ApiResponse.ok("Password reset successfully. You can now login with your new password.", null));
    }

    @PostMapping("/change-password")
    @Operation(summary = "Change password for authenticated user")
    public ResponseEntity<ApiResponse<String>> changePassword(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody ChangePasswordRequest req,
            HttpServletRequest request) {
        authService.changePassword(userPrincipal.getId(), req, request.getRemoteAddr());
        return ResponseEntity.ok(ApiResponse.ok("Password changed successfully.", null));
    }
}

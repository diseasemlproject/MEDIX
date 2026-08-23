package com.medipredx.service;

import com.medipredx.dto.AuthDTOs.*;
import com.medipredx.entity.PatientProfile;
import com.medipredx.entity.RefreshToken;
import com.medipredx.entity.Role;
import com.medipredx.entity.User;
import com.medipredx.exception.BadRequestException;
import com.medipredx.exception.ResourceNotFoundException;
import com.medipredx.repository.PatientProfileRepository;
import com.medipredx.repository.RefreshTokenRepository;
import com.medipredx.repository.RoleRepository;
import com.medipredx.repository.UserRepository;
import com.medipredx.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PatientProfileRepository patientProfileRepository;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Autowired
    private AuditLogService auditLogService;

    @Autowired(required = false)
    private com.medipredx.repository.mongo.MongoUserRepository mongoUserRepository;

    @Value("${medipredx.jwt.refresh-expiration-ms:604800000}")
    private Long refreshTokenDurationMs;

    @Transactional
    public AuthResponse register(RegisterRequest req, String ip) {
        if (userRepository.existsByEmail(req.getEmail())) {
            auditLogService.log(null, req.getEmail(), "USER_REGISTER", "Registration failed: Email already registered", ip, "FAILED");
            throw new BadRequestException("Email address is already in use.");
        }

        User user = new User();
        user.setFullName(req.getFullName());
        user.setEmail(req.getEmail().toLowerCase().trim());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setDateOfBirth(req.getDateOfBirth());
        user.setGender(req.getGender());
        user.setActive(true);

        Role userRole = roleRepository.findByName("ROLE_USER")
                .orElseGet(() -> roleRepository.save(new Role("ROLE_USER")));
        user.getRoles().add(userRole);

        User savedUser = userRepository.save(user);

        // Sync user credentials to MongoDB
        if (mongoUserRepository != null) {
            try {
                com.medipredx.entity.mongo.UserDocument doc = new com.medipredx.entity.mongo.UserDocument(
                        savedUser.getEmail(),
                        savedUser.getPassword(),
                        savedUser.getFullName(),
                        savedUser.getDateOfBirth(),
                        savedUser.getGender(),
                        savedUser.getRoles().stream().map(Role::getName).collect(Collectors.toSet())
                );
                mongoUserRepository.save(doc);
            } catch (Exception ignored) {}
        }

        // Create initial patient profile
        PatientProfile profile = new PatientProfile(savedUser);
        patientProfileRepository.save(profile);

        // Authenticate & generate tokens
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.getEmail(), req.getPassword())
        );

        String jwt = tokenProvider.generateToken(authentication);
        RefreshToken refreshToken = createRefreshToken(savedUser);

        auditLogService.log(savedUser.getId(), savedUser.getEmail(), "USER_REGISTER", "New user account registered successfully", ip, "SUCCESS");

        List<String> roles = savedUser.getRoles().stream().map(Role::getName).collect(Collectors.toList());
        return new AuthResponse(jwt, refreshToken.getToken(), savedUser.getId(), savedUser.getEmail(), savedUser.getFullName(), roles);
    }

    @Transactional
    public AuthResponse login(LoginRequest req, String ip) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.getEmail().toLowerCase().trim(), req.getPassword())
        );

        User user = userRepository.findByEmail(req.getEmail().toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.isActive()) {
            auditLogService.log(user.getId(), user.getEmail(), "USER_LOGIN", "Account is deactivated", ip, "FAILED");
            throw new BadRequestException("This account has been deactivated. Please contact support.");
        }

        String jwt = tokenProvider.generateToken(authentication);
        RefreshToken refreshToken = createRefreshToken(user);

        auditLogService.log(user.getId(), user.getEmail(), "USER_LOGIN", "User logged in successfully", ip, "SUCCESS");

        List<String> roles = user.getRoles().stream().map(Role::getName).collect(Collectors.toList());
        return new AuthResponse(jwt, refreshToken.getToken(), user.getId(), user.getEmail(), user.getFullName(), roles);
    }

    @Transactional
    public TokenRefreshResponse refreshToken(TokenRefreshRequest request) {
        String reqRefreshToken = request.getRefreshToken();
        RefreshToken refreshToken = refreshTokenRepository.findByToken(reqRefreshToken)
                .orElseThrow(() -> new BadRequestException("Invalid refresh token. Please login again."));

        if (refreshToken.getExpiryDate().compareTo(Instant.now()) < 0) {
            refreshTokenRepository.delete(refreshToken);
            throw new BadRequestException("Refresh token has expired. Please login again.");
        }

        User user = refreshToken.getUser();
        String newAccessToken = tokenProvider.generateTokenFromEmail(user.getEmail(), user.getId(), user.getFullName());
        return new TokenRefreshResponse(newAccessToken, reqRefreshToken);
    }

    @Transactional
    public void logout(Long userId, String ip) {
        User user = userRepository.findById(userId).orElse(null);
        if (user != null) {
            refreshTokenRepository.deleteByUser(user);
            auditLogService.log(user.getId(), user.getEmail(), "LOGOUT", "User logged out successfully", ip, "SUCCESS");
        }
    }

    public void forgotPassword(ForgotPasswordRequest request, String ip) {
        // Safe check: do not expose whether email exists or not as mandated by Requirement 13
        User user = userRepository.findByEmail(request.getEmail().toLowerCase().trim()).orElse(null);
        if (user != null) {
            auditLogService.log(user.getId(), user.getEmail(), "FORGOT_PASSWORD_REQUEST", "Password reset requested", ip, "SUCCESS");
        }
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request, String ip) {
        // For project demo, token could be standard token or user email base64
        // Safe update
        User user = userRepository.findAll().stream()
                .filter(u -> passwordEncoder.matches(u.getEmail(), request.getToken()) || u.getEmail().equalsIgnoreCase(request.getToken()))
                .findFirst()
                .orElseThrow(() -> new BadRequestException("Invalid or expired password reset token."));

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        auditLogService.log(user.getId(), user.getEmail(), "PASSWORD_RESET", "Password was reset successfully", ip, "SUCCESS");
    }

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest req, String ip) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!passwordEncoder.matches(req.getCurrentPassword(), user.getPassword())) {
            auditLogService.log(user.getId(), user.getEmail(), "CHANGE_PASSWORD", "Failed: Current password incorrect", ip, "FAILED");
            throw new BadRequestException("Current password is not correct.");
        }

        user.setPassword(passwordEncoder.encode(req.getNewPassword()));
        userRepository.save(user);

        // Sync to MongoDB
        if (mongoUserRepository != null) {
            try {
                mongoUserRepository.findByEmail(user.getEmail()).ifPresent(doc -> {
                    doc.setPassword(user.getPassword());
                    doc.setUpdatedAt(java.time.LocalDateTime.now());
                    mongoUserRepository.save(doc);
                });
            } catch (Exception ignored) {}
        }

        auditLogService.log(user.getId(), user.getEmail(), "CHANGE_PASSWORD", "Password changed successfully", ip, "SUCCESS");
    }

    private RefreshToken createRefreshToken(User user) {
        RefreshToken refreshToken = refreshTokenRepository.findByUser(user)
                .orElse(new RefreshToken());

        refreshToken.setUser(user);
        refreshToken.setExpiryDate(Instant.now().plusMillis(refreshTokenDurationMs));
        refreshToken.setToken(UUID.randomUUID().toString());
        return refreshTokenRepository.save(refreshToken);
    }
}

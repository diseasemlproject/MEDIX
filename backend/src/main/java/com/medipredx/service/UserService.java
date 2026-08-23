package com.medipredx.service;

import com.medipredx.dto.UserDTOs.*;
import com.medipredx.entity.PatientProfile;
import com.medipredx.entity.User;
import com.medipredx.exception.ResourceNotFoundException;
import com.medipredx.repository.PatientProfileRepository;
import com.medipredx.repository.PredictionRepository;
import com.medipredx.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PatientProfileRepository profileRepository;

    @Autowired
    private PredictionRepository predictionRepository;

    @Autowired
    private AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public UserProfileDTO getUserProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        PatientProfile profile = profileRepository.findByUser(user)
                .orElseGet(() -> profileRepository.save(new PatientProfile(user)));

        UserProfileDTO dto = new UserProfileDTO();
        dto.setId(user.getId());
        dto.setEmail(user.getEmail());
        dto.setFullName(user.getFullName());
        dto.setDateOfBirth(user.getDateOfBirth());
        dto.setGender(user.getGender());
        dto.setHeightCm(profile.getHeightCm());
        dto.setWeightKg(profile.getWeightKg());
        
        if (profile.getHeightCm() != null && profile.getWeightKg() != null && profile.getHeightCm() > 0) {
            double heightM = profile.getHeightCm() / 100.0;
            double bmi = profile.getWeightKg() / (heightM * heightM);
            dto.setBmi(Math.round(bmi * 10.0) / 10.0);
        }

        dto.setPhone(profile.getPhone());
        dto.setBloodGroup(profile.getBloodGroup());
        dto.setProfileImageUrl(profile.getProfileImageUrl());
        dto.setEmergencyContact(profile.getEmergencyContact());
        dto.setBio(profile.getBio());
        dto.setTotalAssessments(predictionRepository.countByUser(user));
        dto.setMemberSince(user.getCreatedAt());

        return dto;
    }

    @Transactional
    public UserProfileDTO updateProfile(Long userId, UpdateProfileRequest req, String ip) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        if (req.getFullName() != null) user.setFullName(req.getFullName());
        if (req.getDateOfBirth() != null) user.setDateOfBirth(req.getDateOfBirth());
        if (req.getGender() != null) user.setGender(req.getGender());
        userRepository.save(user);

        PatientProfile profile = profileRepository.findByUser(user)
                .orElse(new PatientProfile(user));

        profile.setHeightCm(req.getHeightCm());
        profile.setWeightKg(req.getWeightKg());
        profile.setPhone(req.getPhone());
        profile.setBloodGroup(req.getBloodGroup());
        profile.setProfileImageUrl(req.getProfileImageUrl());
        profile.setEmergencyContact(req.getEmergencyContact());
        profile.setBio(req.getBio());
        profileRepository.save(profile);

        auditLogService.log(user.getId(), user.getEmail(), "PROFILE_UPDATED", "User updated profile details", ip, "SUCCESS");

        return getUserProfile(userId);
    }

    @Transactional
    public void deleteAccount(Long userId, String ip) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        user.setActive(false);
        userRepository.save(user);
        auditLogService.log(user.getId(), user.getEmail(), "ACCOUNT_DEACTIVATED", "User requested account deactivation", ip, "SUCCESS");
    }
}

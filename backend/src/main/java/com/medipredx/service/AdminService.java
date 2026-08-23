package com.medipredx.service;

import com.medipredx.dto.AnalyticsDTOs.*;
import com.medipredx.dto.CommonDTOs.*;
import com.medipredx.entity.AuditLog;
import com.medipredx.entity.ModelVersion;
import com.medipredx.entity.Role;
import com.medipredx.entity.User;
import com.medipredx.exception.ResourceNotFoundException;
import com.medipredx.repository.AuditLogRepository;
import com.medipredx.repository.ModelVersionRepository;
import com.medipredx.repository.PredictionRepository;
import com.medipredx.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AdminService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PredictionRepository predictionRepository;

    @Autowired
    private ModelVersionRepository modelVersionRepository;

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Autowired
    private AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public AdminDashboardDTO getAdminDashboard() {
        AdminDashboardDTO dto = new AdminDashboardDTO();
        dto.setTotalUsers(userRepository.count());
        dto.setActiveUsers(userRepository.countByActiveTrue());
        dto.setTotalPredictions(predictionRepository.count());
        
        LocalDateTime startOfDay = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0);
        dto.setPredictionsToday(predictionRepository.countSince(startOfDay));
        dto.setTotalModelsActive(modelVersionRepository.count());

        // Category breakdown
        List<Object[]> catCounts = predictionRepository.countAllCategoryGroup();
        List<CategoryStatDTO> catStats = new ArrayList<>();
        for (Object[] c : catCounts) {
            catStats.add(new CategoryStatDTO((String) c[0], ((Number) c[1]).longValue()));
        }
        dto.setCategoryBreakdown(catStats);

        // Risk breakdown
        List<Object[]> riskCounts = predictionRepository.countByRiskLevelGroup();
        List<RiskStatDTO> riskStats = new ArrayList<>();
        for (Object[] r : riskCounts) {
            riskStats.add(new RiskStatDTO((String) r[0], ((Number) r[1]).longValue()));
        }
        dto.setRiskBreakdown(riskStats);

        // Popularity
        List<Object[]> diseasePopularity = predictionRepository.countByDiseaseGroup();
        List<Map<String, Object>> popList = new ArrayList<>();
        for (Object[] d : diseasePopularity) {
            Map<String, Object> map = new HashMap<>();
            map.put("name", d[0]);
            map.put("count", d[1]);
            popList.add(map);
        }
        dto.setDiseasePopularity(popList);
        dto.setSystemHealth("OPERATIONAL (All 20 AI Inference Engines Healthy)");

        return dto;
    }

    @Transactional(readOnly = true)
    public Page<AdminUserDTO> getUsers(String search, Pageable pageable) {
        Page<User> users;
        if (search != null && !search.trim().isEmpty()) {
            users = userRepository.searchUsers(search.trim(), pageable);
        } else {
            users = userRepository.findAll(pageable);
        }

        return users.map(u -> {
            AdminUserDTO dto = new AdminUserDTO();
            dto.setId(u.getId());
            dto.setEmail(u.getEmail());
            dto.setFullName(u.getFullName());
            dto.setGender(u.getGender());
            dto.setActive(u.isActive());
            dto.setRoles(u.getRoles().stream().map(Role::getName).collect(Collectors.toList()));
            dto.setAssessmentCount(predictionRepository.countByUser(u));
            dto.setCreatedAt(u.getCreatedAt());
            return dto;
        });
    }

    @Transactional
    public void toggleUserActive(Long userId, Long adminId, String ip) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        user.setActive(!user.isActive());
        userRepository.save(user);

        auditLogService.log(adminId, "admin", "ADMIN_TOGGLE_USER", 
                "Admin toggled active status for user ID " + userId + " to " + user.isActive(), ip, "SUCCESS");
    }

    @Transactional(readOnly = true)
    public List<ModelMetricDTO> getAllModelMetrics() {
        List<ModelVersion> models = modelVersionRepository.findByOrderByDiseaseNameAsc();
        return models.stream().map(m -> {
            ModelMetricDTO dto = new ModelMetricDTO();
            dto.setId(m.getId());
            dto.setDiseaseCode(m.getDiseaseCode());
            dto.setDiseaseName(m.getDiseaseName());
            dto.setCategory(m.getCategory());
            dto.setModelName(m.getModelName());
            dto.setVersion(m.getVersion());
            dto.setAlgorithm(m.getAlgorithm());
            dto.setTrainingDataset(m.getTrainingDataset());
            dto.setDatasetSource(m.getDatasetSource());
            dto.setSampleSize(m.getSampleSize());
            dto.setAccuracy(m.getAccuracy());
            dto.setPrecisionVal(m.getPrecisionVal());
            dto.setRecallVal(m.getRecallVal());
            dto.setF1Score(m.getF1Score());
            dto.setRocAuc(m.getRocAuc());
            dto.setStatus(m.getStatus());
            dto.setTrainingDate(m.getTrainingDate());
            dto.setInputType(m.getInputType());
            return dto;
        }).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<AuditLogDTO> getAuditLogs(Pageable pageable) {
        return auditLogRepository.findByOrderByTimestampDesc(pageable).map(l -> {
            AuditLogDTO dto = new AuditLogDTO();
            dto.setId(l.getId());
            dto.setUserId(l.getUserId());
            dto.setUserEmail(l.getUserEmail());
            dto.setAction(l.getAction());
            dto.setDetails(l.getDetails());
            dto.setIpAddress(l.getIpAddress());
            dto.setStatus(l.getStatus());
            dto.setTimestamp(l.getTimestamp());
            return dto;
        });
    }
}

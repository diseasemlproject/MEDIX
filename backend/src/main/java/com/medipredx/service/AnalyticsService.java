package com.medipredx.service;

import com.medipredx.dto.AnalyticsDTOs.*;
import com.medipredx.dto.PredictionDTOs.PredictionHistoryDTO;
import com.medipredx.entity.Prediction;
import com.medipredx.entity.User;
import com.medipredx.exception.ResourceNotFoundException;
import com.medipredx.repository.PredictionRepository;
import com.medipredx.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PredictionRepository predictionRepository;

    @Transactional(readOnly = true)
    public PersonalAnalyticsDTO getPersonalAnalytics(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        PersonalAnalyticsDTO dto = new PersonalAnalyticsDTO();
        dto.setTotalAssessments(predictionRepository.countByUser(user));
        dto.setHighRiskCount(predictionRepository.countByUserAndRiskLevel(user, "HIGH"));
        dto.setModerateRiskCount(predictionRepository.countByUserAndRiskLevel(user, "MODERATE"));
        dto.setLowRiskCount(predictionRepository.countByUserAndRiskLevel(user, "LOW"));

        // Risk distribution
        List<Object[]> riskCounts = predictionRepository.countUserRiskLevelGroup(user);
        List<RiskStatDTO> riskStats = new ArrayList<>();
        for (Object[] r : riskCounts) {
            riskStats.add(new RiskStatDTO((String) r[0], ((Number) r[1]).longValue()));
        }
        dto.setRiskDistribution(riskStats);

        // Category distribution
        List<Object[]> catCounts = predictionRepository.countUserCategoryGroup(user);
        List<CategoryStatDTO> catStats = new ArrayList<>();
        String mostAssessed = "None";
        long maxCount = 0;
        for (Object[] c : catCounts) {
            String cat = (String) c[0];
            long count = ((Number) c[1]).longValue();
            catStats.add(new CategoryStatDTO(cat, count));
            if (count > maxCount) {
                maxCount = count;
                mostAssessed = cat;
            }
        }
        dto.setCategoryDistribution(catStats);
        dto.setMostAssessedCategory(mostAssessed);

        // Recent timeline
        List<Prediction> recent = predictionRepository.findByUserOrderByCreatedAtDesc(user, PageRequest.of(0, 10)).getContent();
        dto.setRecentTimeline(recent.stream().map(p -> {
            PredictionHistoryDTO h = new PredictionHistoryDTO();
            h.setId(p.getId());
            h.setDiseaseCode(p.getDiseaseCode());
            h.setDiseaseName(p.getDiseaseName());
            h.setCategory(p.getDisease() != null ? p.getDisease().getCategory() : "Clinical");
            h.setPredictionResult(p.getPredictionResult());
            h.setRiskLevel(p.getRiskLevel());
            h.setRiskScore(p.getRiskScore());
            h.setProbability(p.getProbability());
            h.setModelName(p.getModelName());
            h.setCreatedAt(p.getCreatedAt());
            return h;
        }).collect(Collectors.toList()));

        return dto;
    }
}

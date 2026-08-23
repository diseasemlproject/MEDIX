package com.medipredx.dto;

import java.util.List;
import java.util.Map;

public class AnalyticsDTOs {

    public static class CategoryStatDTO {
        private String category;
        private long count;

        public CategoryStatDTO() {}
        public CategoryStatDTO(String category, long count) {
            this.category = category;
            this.count = count;
        }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public long getCount() { return count; }
        public void setCount(long count) { this.count = count; }
    }

    public static class RiskStatDTO {
        private String riskLevel;
        private long count;

        public RiskStatDTO() {}
        public RiskStatDTO(String riskLevel, long count) {
            this.riskLevel = riskLevel;
            this.count = count;
        }
        public String getRiskLevel() { return riskLevel; }
        public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }
        public long getCount() { return count; }
        public void setCount(long count) { this.count = count; }
    }

    public static class PersonalAnalyticsDTO {
        private long totalAssessments;
        private long highRiskCount;
        private long moderateRiskCount;
        private long lowRiskCount;
        private String mostAssessedCategory;
        private List<CategoryStatDTO> categoryDistribution;
        private List<RiskStatDTO> riskDistribution;
        private List<PredictionDTOs.PredictionHistoryDTO> recentTimeline;

        public long getTotalAssessments() { return totalAssessments; }
        public void setTotalAssessments(long totalAssessments) { this.totalAssessments = totalAssessments; }
        public long getHighRiskCount() { return highRiskCount; }
        public void setHighRiskCount(long highRiskCount) { this.highRiskCount = highRiskCount; }
        public long getModerateRiskCount() { return moderateRiskCount; }
        public void setModerateRiskCount(long moderateRiskCount) { this.moderateRiskCount = moderateRiskCount; }
        public long getLowRiskCount() { return lowRiskCount; }
        public void setLowRiskCount(long lowRiskCount) { this.lowRiskCount = lowRiskCount; }
        public String getMostAssessedCategory() { return mostAssessedCategory; }
        public void setMostAssessedCategory(String mostAssessedCategory) { this.mostAssessedCategory = mostAssessedCategory; }
        public List<CategoryStatDTO> getCategoryDistribution() { return categoryDistribution; }
        public void setCategoryDistribution(List<CategoryStatDTO> categoryDistribution) { this.categoryDistribution = categoryDistribution; }
        public List<RiskStatDTO> getRiskDistribution() { return riskDistribution; }
        public void setRiskDistribution(List<RiskStatDTO> riskDistribution) { this.riskDistribution = riskDistribution; }
        public List<PredictionDTOs.PredictionHistoryDTO> getRecentTimeline() { return recentTimeline; }
        public void setRecentTimeline(List<PredictionDTOs.PredictionHistoryDTO> recentTimeline) { this.recentTimeline = recentTimeline; }
    }

    public static class AdminDashboardDTO {
        private long totalUsers;
        private long activeUsers;
        private long totalPredictions;
        private long predictionsToday;
        private long totalModelsActive;
        private List<CategoryStatDTO> categoryBreakdown;
        private List<RiskStatDTO> riskBreakdown;
        private List<Map<String, Object>> diseasePopularity;
        private String systemHealth;

        public long getTotalUsers() { return totalUsers; }
        public void setTotalUsers(long totalUsers) { this.totalUsers = totalUsers; }
        public long getActiveUsers() { return activeUsers; }
        public void setActiveUsers(long activeUsers) { this.activeUsers = activeUsers; }
        public long getTotalPredictions() { return totalPredictions; }
        public void setTotalPredictions(long totalPredictions) { this.totalPredictions = totalPredictions; }
        public long getPredictionsToday() { return predictionsToday; }
        public void setPredictionsToday(long predictionsToday) { this.predictionsToday = predictionsToday; }
        public long getTotalModelsActive() { return totalModelsActive; }
        public void setTotalModelsActive(long totalModelsActive) { this.totalModelsActive = totalModelsActive; }
        public List<CategoryStatDTO> getCategoryBreakdown() { return categoryBreakdown; }
        public void setCategoryBreakdown(List<CategoryStatDTO> categoryBreakdown) { this.categoryBreakdown = categoryBreakdown; }
        public List<RiskStatDTO> getRiskBreakdown() { return riskBreakdown; }
        public void setRiskBreakdown(List<RiskStatDTO> riskBreakdown) { this.riskBreakdown = riskBreakdown; }
        public List<Map<String, Object>> getDiseasePopularity() { return diseasePopularity; }
        public void setDiseasePopularity(List<Map<String, Object>> diseasePopularity) { this.diseasePopularity = diseasePopularity; }
        public String getSystemHealth() { return systemHealth; }
        public void setSystemHealth(String systemHealth) { this.systemHealth = systemHealth; }
    }
}

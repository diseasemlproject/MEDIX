package com.medipredx.dto;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class PredictionDTOs {

    public static class PredictionRequestDTO {
        private Map<String, Object> features;

        public Map<String, Object> getFeatures() { return features; }
        public void setFeatures(Map<String, Object> features) { this.features = features; }
    }

    public static class FactorExplanationDTO {
        private String feature;
        private String featureName;
        private Object patientValue;
        private String referenceRange;
        private String impact;
        private String description;

        public FactorExplanationDTO() {}

        public FactorExplanationDTO(String feature, String featureName, Object patientValue, String referenceRange, String impact, String description) {
            this.feature = feature;
            this.featureName = featureName;
            this.patientValue = patientValue;
            this.referenceRange = referenceRange;
            this.impact = impact;
            this.description = description;
        }

        public String getFeature() { return feature; }
        public void setFeature(String feature) { this.feature = feature; }
        public String getFeatureName() { return featureName; }
        public void setFeatureName(String featureName) { this.featureName = featureName; }
        public Object getPatientValue() { return patientValue; }
        public void setPatientValue(Object patientValue) { this.patientValue = patientValue; }
        public String getReferenceRange() { return referenceRange; }
        public void setReferenceRange(String referenceRange) { this.referenceRange = referenceRange; }
        public String getImpact() { return impact; }
        public void setImpact(String impact) { this.impact = impact; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }

    public static class PredictionResponseDTO {
        private Long predictionId;
        private String diseaseCode;
        private String diseaseName;
        private String category;
        private String predictionResult;
        private String riskLevel;
        private Double riskScore;
        private Double probability;
        private String modelName;
        private String modelVersion;
        private List<FactorExplanationDTO> topFactors;
        private String clinicalNotes;
        private String disclaimer;
        private LocalDateTime assessmentDate;

        public Long getPredictionId() { return predictionId; }
        public void setPredictionId(Long predictionId) { this.predictionId = predictionId; }
        public String getDiseaseCode() { return diseaseCode; }
        public void setDiseaseCode(String diseaseCode) { this.diseaseCode = diseaseCode; }
        public String getDiseaseName() { return diseaseName; }
        public void setDiseaseName(String diseaseName) { this.diseaseName = diseaseName; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getPredictionResult() { return predictionResult; }
        public void setPredictionResult(String predictionResult) { this.predictionResult = predictionResult; }
        public String getRiskLevel() { return riskLevel; }
        public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }
        public Double getRiskScore() { return riskScore; }
        public void setRiskScore(Double riskScore) { this.riskScore = riskScore; }
        public Double getProbability() { return probability; }
        public void setProbability(Double probability) { this.probability = probability; }
        public String getModelName() { return modelName; }
        public void setModelName(String modelName) { this.modelName = modelName; }
        public String getModelVersion() { return modelVersion; }
        public void setModelVersion(String modelVersion) { this.modelVersion = modelVersion; }
        public List<FactorExplanationDTO> getTopFactors() { return topFactors; }
        public void setTopFactors(List<FactorExplanationDTO> topFactors) { this.topFactors = topFactors; }
        public String getClinicalNotes() { return clinicalNotes; }
        public void setClinicalNotes(String clinicalNotes) { this.clinicalNotes = clinicalNotes; }
        public String getDisclaimer() { return disclaimer; }
        public void setDisclaimer(String disclaimer) { this.disclaimer = disclaimer; }
        public LocalDateTime getAssessmentDate() { return assessmentDate; }
        public void setAssessmentDate(LocalDateTime assessmentDate) { this.assessmentDate = assessmentDate; }
    }

    public static class PredictionHistoryDTO {
        private Long id;
        private String diseaseCode;
        private String diseaseName;
        private String category;
        private String predictionResult;
        private String riskLevel;
        private Double riskScore;
        private Double probability;
        private String modelName;
        private LocalDateTime createdAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getDiseaseCode() { return diseaseCode; }
        public void setDiseaseCode(String diseaseCode) { this.diseaseCode = diseaseCode; }
        public String getDiseaseName() { return diseaseName; }
        public void setDiseaseName(String diseaseName) { this.diseaseName = diseaseName; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getPredictionResult() { return predictionResult; }
        public void setPredictionResult(String predictionResult) { this.predictionResult = predictionResult; }
        public String getRiskLevel() { return riskLevel; }
        public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }
        public Double getRiskScore() { return riskScore; }
        public void setRiskScore(Double riskScore) { this.riskScore = riskScore; }
        public Double getProbability() { return probability; }
        public void setProbability(Double probability) { this.probability = probability; }
        public String getModelName() { return modelName; }
        public void setModelName(String modelName) { this.modelName = modelName; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }

    public static class PredictionInputItemDTO {
        private String fieldName;
        private String fieldLabel;
        private String fieldValue;
        private String unit;

        public PredictionInputItemDTO() {}

        public PredictionInputItemDTO(String fieldName, String fieldLabel, String fieldValue, String unit) {
            this.fieldName = fieldName;
            this.fieldLabel = fieldLabel;
            this.fieldValue = fieldValue;
            this.unit = unit;
        }

        public String getFieldName() { return fieldName; }
        public void setFieldName(String fieldName) { this.fieldName = fieldName; }
        public String getFieldLabel() { return fieldLabel; }
        public void setFieldLabel(String fieldLabel) { this.fieldLabel = fieldLabel; }
        public String getFieldValue() { return fieldValue; }
        public void setFieldValue(String fieldValue) { this.fieldValue = fieldValue; }
        public String getUnit() { return unit; }
        public void setUnit(String unit) { this.unit = unit; }
    }

    public static class PredictionDetailDTO {
        private Long id;
        private String patientName;
        private String patientEmail;
        private String diseaseCode;
        private String diseaseName;
        private String category;
        private String predictionResult;
        private String riskLevel;
        private Double riskScore;
        private Double probability;
        private String modelName;
        private String modelVersion;
        private List<FactorExplanationDTO> topFactors;
        private List<PredictionInputItemDTO> inputs;
        private String clinicalNotes;
        private String disclaimer;
        private String uploadedImageUrl;
        private LocalDateTime createdAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getPatientName() { return patientName; }
        public void setPatientName(String patientName) { this.patientName = patientName; }
        public String getPatientEmail() { return patientEmail; }
        public void setPatientEmail(String patientEmail) { this.patientEmail = patientEmail; }
        public String getDiseaseCode() { return diseaseCode; }
        public void setDiseaseCode(String diseaseCode) { this.diseaseCode = diseaseCode; }
        public String getDiseaseName() { return diseaseName; }
        public void setDiseaseName(String diseaseName) { this.diseaseName = diseaseName; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getPredictionResult() { return predictionResult; }
        public void setPredictionResult(String predictionResult) { this.predictionResult = predictionResult; }
        public String getRiskLevel() { return riskLevel; }
        public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }
        public Double getRiskScore() { return riskScore; }
        public void setRiskScore(Double riskScore) { this.riskScore = riskScore; }
        public Double getProbability() { return probability; }
        public void setProbability(Double probability) { this.probability = probability; }
        public String getModelName() { return modelName; }
        public void setModelName(String modelName) { this.modelName = modelName; }
        public String getModelVersion() { return modelVersion; }
        public void setModelVersion(String modelVersion) { this.modelVersion = modelVersion; }
        public List<FactorExplanationDTO> getTopFactors() { return topFactors; }
        public void setTopFactors(List<FactorExplanationDTO> topFactors) { this.topFactors = topFactors; }
        public List<PredictionInputItemDTO> getInputs() { return inputs; }
        public void setInputs(List<PredictionInputItemDTO> inputs) { this.inputs = inputs; }
        public String getClinicalNotes() { return clinicalNotes; }
        public void setClinicalNotes(String clinicalNotes) { this.clinicalNotes = clinicalNotes; }
        public String getDisclaimer() { return disclaimer; }
        public void setDisclaimer(String disclaimer) { this.disclaimer = disclaimer; }
        public String getUploadedImageUrl() { return uploadedImageUrl; }
        public void setUploadedImageUrl(String uploadedImageUrl) { this.uploadedImageUrl = uploadedImageUrl; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }
}

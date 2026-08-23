package com.medipredx.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;
import java.util.List;

public class CommonDTOs {

    public static class ApiResponse<T> {
        private boolean success;
        private String message;
        private T data;
        private LocalDateTime timestamp = LocalDateTime.now();

        public ApiResponse() {}
        public ApiResponse(boolean success, String message, T data) {
            this.success = success;
            this.message = message;
            this.data = data;
        }

        public static <T> ApiResponse<T> ok(String message, T data) {
            return new ApiResponse<>(true, message, data);
        }

        public static <T> ApiResponse<T> ok(T data) {
            return new ApiResponse<>(true, "Operation successful", data);
        }

        public static <T> ApiResponse<T> error(String message) {
            return new ApiResponse<>(false, message, null);
        }

        public boolean isSuccess() { return success; }
        public void setSuccess(boolean success) { this.success = success; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public T getData() { return data; }
        public void setData(T data) { this.data = data; }
        public LocalDateTime getTimestamp() { return timestamp; }
        public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
    }

    public static class ContactRequestDTO {
        @NotBlank(message = "Name is required")
        private String name;

        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        private String email;

        @NotBlank(message = "Subject is required")
        private String subject;

        @NotBlank(message = "Message is required")
        private String message;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getSubject() { return subject; }
        public void setSubject(String subject) { this.subject = subject; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }

    public static class ModelMetricDTO {
        private Long id;
        private String diseaseCode;
        private String diseaseName;
        private String category;
        private String modelName;
        private String version;
        private String algorithm;
        private String trainingDataset;
        private String datasetSource;
        private Integer sampleSize;
        private Double accuracy;
        private Double precisionVal;
        private Double recallVal;
        private Double f1Score;
        private Double rocAuc;
        private String status;
        private String trainingDate;
        private String inputType;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getDiseaseCode() { return diseaseCode; }
        public void setDiseaseCode(String diseaseCode) { this.diseaseCode = diseaseCode; }
        public String getDiseaseName() { return diseaseName; }
        public void setDiseaseName(String diseaseName) { this.diseaseName = diseaseName; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getModelName() { return modelName; }
        public void setModelName(String modelName) { this.modelName = modelName; }
        public String getVersion() { return version; }
        public void setVersion(String version) { this.version = version; }
        public String getAlgorithm() { return algorithm; }
        public void setAlgorithm(String algorithm) { this.algorithm = algorithm; }
        public String getTrainingDataset() { return trainingDataset; }
        public void setTrainingDataset(String trainingDataset) { this.trainingDataset = trainingDataset; }
        public String getDatasetSource() { return datasetSource; }
        public void setDatasetSource(String datasetSource) { this.datasetSource = datasetSource; }
        public Integer getSampleSize() { return sampleSize; }
        public void setSampleSize(Integer sampleSize) { this.sampleSize = sampleSize; }
        public Double getAccuracy() { return accuracy; }
        public void setAccuracy(Double accuracy) { this.accuracy = accuracy; }
        public Double getPrecisionVal() { return precisionVal; }
        public void setPrecisionVal(Double precisionVal) { this.precisionVal = precisionVal; }
        public Double getRecallVal() { return recallVal; }
        public void setRecallVal(Double recallVal) { this.recallVal = recallVal; }
        public Double getF1Score() { return f1Score; }
        public void setF1Score(Double f1Score) { this.f1Score = f1Score; }
        public Double getRocAuc() { return rocAuc; }
        public void setRocAuc(Double rocAuc) { this.rocAuc = rocAuc; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getTrainingDate() { return trainingDate; }
        public void setTrainingDate(String trainingDate) { this.trainingDate = trainingDate; }
        public String getInputType() { return inputType; }
        public void setInputType(String inputType) { this.inputType = inputType; }
    }

    public static class AdminUserDTO {
        private Long id;
        private String email;
        private String fullName;
        private String gender;
        private boolean active;
        private List<String> roles;
        private long assessmentCount;
        private LocalDateTime createdAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getGender() { return gender; }
        public void setGender(String gender) { this.gender = gender; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public List<String> getRoles() { return roles; }
        public void setRoles(List<String> roles) { this.roles = roles; }
        public long getAssessmentCount() { return assessmentCount; }
        public void setAssessmentCount(long assessmentCount) { this.assessmentCount = assessmentCount; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }

    public static class AuditLogDTO {
        private Long id;
        private Long userId;
        private String userEmail;
        private String action;
        private String details;
        private String ipAddress;
        private String status;
        private LocalDateTime timestamp;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getUserEmail() { return userEmail; }
        public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
        public String getAction() { return action; }
        public void setAction(String action) { this.action = action; }
        public String getDetails() { return details; }
        public void setDetails(String details) { this.details = details; }
        public String getIpAddress() { return ipAddress; }
        public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public LocalDateTime getTimestamp() { return timestamp; }
        public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
    }
}

package com.medipredx.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "model_versions")
public class ModelVersion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String diseaseCode;

    @Column(nullable = false, length = 100)
    private String diseaseName;

    @Column(nullable = false, length = 50)
    private String category;

    @Column(nullable = false, length = 100)
    private String modelName;

    @Column(nullable = false, length = 100)
    private String version;

    @Column(nullable = false, length = 100)
    private String algorithm;

    @Column(length = 255)
    private String trainingDataset;

    @Column(length = 255)
    private String datasetSource;

    private Integer sampleSize;

    private Double accuracy;
    private Double precisionVal;
    private Double recallVal;
    private Double f1Score;
    private Double rocAuc;

    @Column(length = 20)
    private String status = "ACTIVE"; // ACTIVE, ARCHIVED, RETRAINING

    private String trainingDate;

    @Column(length = 20)
    private String inputType; // TABULAR, IMAGE, HYBRID

    private LocalDateTime updatedAt = LocalDateTime.now();

    public ModelVersion() {}

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getDiseaseCode() {
        return diseaseCode;
    }

    public void setDiseaseCode(String diseaseCode) {
        this.diseaseCode = diseaseCode;
    }

    public String getDiseaseName() {
        return diseaseName;
    }

    public void setDiseaseName(String diseaseName) {
        this.diseaseName = diseaseName;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getModelName() {
        return modelName;
    }

    public void setModelName(String modelName) {
        this.modelName = modelName;
    }

    public String getVersion() {
        return version;
    }

    public void setVersion(String version) {
        this.version = version;
    }

    public String getAlgorithm() {
        return algorithm;
    }

    public void setAlgorithm(String algorithm) {
        this.algorithm = algorithm;
    }

    public String getTrainingDataset() {
        return trainingDataset;
    }

    public void setTrainingDataset(String trainingDataset) {
        this.trainingDataset = trainingDataset;
    }

    public String getDatasetSource() {
        return datasetSource;
    }

    public void setDatasetSource(String datasetSource) {
        this.datasetSource = datasetSource;
    }

    public Integer getSampleSize() {
        return sampleSize;
    }

    public void setSampleSize(Integer sampleSize) {
        this.sampleSize = sampleSize;
    }

    public Double getAccuracy() {
        return accuracy;
    }

    public void setAccuracy(Double accuracy) {
        this.accuracy = accuracy;
    }

    public Double getPrecisionVal() {
        return precisionVal;
    }

    public void setPrecisionVal(Double precisionVal) {
        this.precisionVal = precisionVal;
    }

    public Double getRecallVal() {
        return recallVal;
    }

    public void setRecallVal(Double recallVal) {
        this.recallVal = recallVal;
    }

    public Double getF1Score() {
        return f1Score;
    }

    public void setF1Score(Double f1Score) {
        this.f1Score = f1Score;
    }

    public Double getRocAuc() {
        return rocAuc;
    }

    public void setRocAuc(Double rocAuc) {
        this.rocAuc = rocAuc;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getTrainingDate() {
        return trainingDate;
    }

    public void setTrainingDate(String trainingDate) {
        this.trainingDate = trainingDate;
    }

    public String getInputType() {
        return inputType;
    }

    public void setInputType(String inputType) {
        this.inputType = inputType;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}

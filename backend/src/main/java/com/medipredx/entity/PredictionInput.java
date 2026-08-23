package com.medipredx.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "prediction_inputs")
public class PredictionInput {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "prediction_id", nullable = false)
    private Prediction prediction;

    @Column(nullable = false, length = 50)
    private String fieldName;

    @Column(length = 100)
    private String fieldLabel;

    @Column(length = 500)
    private String fieldValue;

    @Column(length = 30)
    private String unit;

    public PredictionInput() {}

    public PredictionInput(String fieldName, String fieldLabel, String fieldValue, String unit) {
        this.fieldName = fieldName;
        this.fieldLabel = fieldLabel;
        this.fieldValue = fieldValue;
        this.unit = unit;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Prediction getPrediction() {
        return prediction;
    }

    public void setPrediction(Prediction prediction) {
        this.prediction = prediction;
    }

    public String getFieldName() {
        return fieldName;
    }

    public void setFieldName(String fieldName) {
        this.fieldName = fieldName;
    }

    public String getFieldLabel() {
        return fieldLabel;
    }

    public void setFieldLabel(String fieldLabel) {
        this.fieldLabel = fieldLabel;
    }

    public String getFieldValue() {
        return fieldValue;
    }

    public void setFieldValue(String fieldValue) {
        this.fieldValue = fieldValue;
    }

    public String getUnit() {
        return unit;
    }

    public void setUnit(String unit) {
        this.unit = unit;
    }
}

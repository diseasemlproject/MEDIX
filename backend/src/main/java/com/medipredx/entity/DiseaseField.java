package com.medipredx.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "disease_fields")
public class DiseaseField {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "disease_id", nullable = false)
    private Disease disease;

    @Column(nullable = false, length = 50)
    private String fieldName;

    @Column(nullable = false, length = 100)
    private String label;

    @Column(nullable = false, length = 30)
    private String fieldType; // NUMBER, SELECT, RADIO, SLIDER, CHECKBOX, IMAGE

    private Double minVal;
    private Double maxVal;
    private Double stepVal;

    @Column(length = 30)
    private String unit;

    @Column(length = 2000)
    private String optionsJson; // e.g. [{"label":"Male","value":"male"},{"label":"Female","value":"female"}]

    @Column(length = 500)
    private String tooltip;

    @Column(length = 100)
    private String defaultValue;

    private boolean required = true;
    private int displayOrder;

    public DiseaseField() {}

    public DiseaseField(String fieldName, String label, String fieldType, Double minVal, Double maxVal, Double stepVal, String unit, String optionsJson, String tooltip, String defaultValue, boolean required, int displayOrder) {
        this.fieldName = fieldName;
        this.label = label;
        this.fieldType = fieldType;
        this.minVal = minVal;
        this.maxVal = maxVal;
        this.stepVal = stepVal;
        this.unit = unit;
        this.optionsJson = optionsJson;
        this.tooltip = tooltip;
        this.defaultValue = defaultValue;
        this.required = required;
        this.displayOrder = displayOrder;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Disease getDisease() {
        return disease;
    }

    public void setDisease(Disease disease) {
        this.disease = disease;
    }

    public String getFieldName() {
        return fieldName;
    }

    public void setFieldName(String fieldName) {
        this.fieldName = fieldName;
    }

    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
    }

    public String getFieldType() {
        return fieldType;
    }

    public void setFieldType(String fieldType) {
        this.fieldType = fieldType;
    }

    public Double getMinVal() {
        return minVal;
    }

    public void setMinVal(Double minVal) {
        this.minVal = minVal;
    }

    public Double getMaxVal() {
        return maxVal;
    }

    public void setMaxVal(Double maxVal) {
        this.maxVal = maxVal;
    }

    public Double getStepVal() {
        return stepVal;
    }

    public void setStepVal(Double stepVal) {
        this.stepVal = stepVal;
    }

    public String getUnit() {
        return unit;
    }

    public void setUnit(String unit) {
        this.unit = unit;
    }

    public String getOptionsJson() {
        return optionsJson;
    }

    public void setOptionsJson(String optionsJson) {
        this.optionsJson = optionsJson;
    }

    public String getTooltip() {
        return tooltip;
    }

    public void setTooltip(String tooltip) {
        this.tooltip = tooltip;
    }

    public String getDefaultValue() {
        return defaultValue;
    }

    public void setDefaultValue(String defaultValue) {
        this.defaultValue = defaultValue;
    }

    public boolean isRequired() {
        return required;
    }

    public void setRequired(boolean required) {
        this.required = required;
    }

    public int getDisplayOrder() {
        return displayOrder;
    }

    public void setDisplayOrder(int displayOrder) {
        this.displayOrder = displayOrder;
    }
}

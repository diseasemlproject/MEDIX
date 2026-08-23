package com.medipredx.dto;

import java.util.List;

public class DiseaseDTOs {

    public static class DiseaseSummaryDTO {
        private Long id;
        private String code;
        private String name;
        private String category;
        private String description;
        private String assessmentType;
        private String modelName;
        private String modelVersion;
        private String iconName;
        private int displayOrder;
        private int totalFields;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getCode() { return code; }
        public void setCode(String code) { this.code = code; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getAssessmentType() { return assessmentType; }
        public void setAssessmentType(String assessmentType) { this.assessmentType = assessmentType; }
        public String getModelName() { return modelName; }
        public void setModelName(String modelName) { this.modelName = modelName; }
        public String getModelVersion() { return modelVersion; }
        public void setModelVersion(String modelVersion) { this.modelVersion = modelVersion; }
        public String getIconName() { return iconName; }
        public void setIconName(String iconName) { this.iconName = iconName; }
        public int getDisplayOrder() { return displayOrder; }
        public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }
        public int getTotalFields() { return totalFields; }
        public void setTotalFields(int totalFields) { this.totalFields = totalFields; }
    }

    public static class DiseaseFieldDTO {
        private Long id;
        private String fieldName;
        private String label;
        private String fieldType;
        private Double minVal;
        private Double maxVal;
        private Double stepVal;
        private String unit;
        private String optionsJson;
        private String tooltip;
        private String defaultValue;
        private boolean required;
        private int displayOrder;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getFieldName() { return fieldName; }
        public void setFieldName(String fieldName) { this.fieldName = fieldName; }
        public String getLabel() { return label; }
        public void setLabel(String label) { this.label = label; }
        public String getFieldType() { return fieldType; }
        public void setFieldType(String fieldType) { this.fieldType = fieldType; }
        public Double getMinVal() { return minVal; }
        public void setMinVal(Double minVal) { this.minVal = minVal; }
        public Double getMaxVal() { return maxVal; }
        public void setMaxVal(Double maxVal) { this.maxVal = maxVal; }
        public Double getStepVal() { return stepVal; }
        public void setStepVal(Double stepVal) { this.stepVal = stepVal; }
        public String getUnit() { return unit; }
        public void setUnit(String unit) { this.unit = unit; }
        public String getOptionsJson() { return optionsJson; }
        public void setOptionsJson(String optionsJson) { this.optionsJson = optionsJson; }
        public String getTooltip() { return tooltip; }
        public void setTooltip(String tooltip) { this.tooltip = tooltip; }
        public String getDefaultValue() { return defaultValue; }
        public void setDefaultValue(String defaultValue) { this.defaultValue = defaultValue; }
        public boolean isRequired() { return required; }
        public void setRequired(boolean required) { this.required = required; }
        public int getDisplayOrder() { return displayOrder; }
        public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }
    }

    public static class DiseaseDetailDTO {
        private Long id;
        private String code;
        private String name;
        private String category;
        private String description;
        private String assessmentType;
        private String modelName;
        private String modelVersion;
        private String iconName;
        private List<DiseaseFieldDTO> fields;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getCode() { return code; }
        public void setCode(String code) { this.code = code; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getAssessmentType() { return assessmentType; }
        public void setAssessmentType(String assessmentType) { this.assessmentType = assessmentType; }
        public String getModelName() { return modelName; }
        public void setModelName(String modelName) { this.modelName = modelName; }
        public String getModelVersion() { return modelVersion; }
        public void setModelVersion(String modelVersion) { this.modelVersion = modelVersion; }
        public String getIconName() { return iconName; }
        public void setIconName(String iconName) { this.iconName = iconName; }
        public List<DiseaseFieldDTO> getFields() { return fields; }
        public void setFields(List<DiseaseFieldDTO> fields) { this.fields = fields; }
    }
}

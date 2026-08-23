package com.medipredx.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "diseases")
public class Disease {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 50)
    private String code;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 50)
    private String category;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false, length = 20)
    private String assessmentType; // TABULAR, IMAGE, HYBRID

    @Column(length = 100)
    private String modelName;

    @Column(length = 100)
    private String modelVersion;

    @Column(length = 50)
    private String iconName;

    private boolean active = true;

    private int displayOrder;

    @OneToMany(mappedBy = "disease", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("displayOrder ASC")
    private List<DiseaseField> fields = new ArrayList<>();

    public Disease() {}

    public Disease(String code, String name, String category, String description, String assessmentType, String modelName, String modelVersion, String iconName, int displayOrder) {
        this.code = code;
        this.name = name;
        this.category = category;
        this.description = description;
        this.assessmentType = assessmentType;
        this.modelName = modelName;
        this.modelVersion = modelVersion;
        this.iconName = iconName;
        this.displayOrder = displayOrder;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getAssessmentType() {
        return assessmentType;
    }

    public void setAssessmentType(String assessmentType) {
        this.assessmentType = assessmentType;
    }

    public String getModelName() {
        return modelName;
    }

    public void setModelName(String modelName) {
        this.modelName = modelName;
    }

    public String getModelVersion() {
        return modelVersion;
    }

    public void setModelVersion(String modelVersion) {
        this.modelVersion = modelVersion;
    }

    public String getIconName() {
        return iconName;
    }

    public void setIconName(String iconName) {
        this.iconName = iconName;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public int getDisplayOrder() {
        return displayOrder;
    }

    public void setDisplayOrder(int displayOrder) {
        this.displayOrder = displayOrder;
    }

    public List<DiseaseField> getFields() {
        return fields;
    }

    public void setFields(List<DiseaseField> fields) {
        this.fields = fields;
    }

    public void addField(DiseaseField field) {
        fields.add(field);
        field.setDisease(this);
    }
}

package com.medipredx.service;

import com.medipredx.dto.DiseaseDTOs.*;
import com.medipredx.entity.Disease;
import com.medipredx.entity.DiseaseField;
import com.medipredx.exception.ResourceNotFoundException;
import com.medipredx.repository.DiseaseFieldRepository;
import com.medipredx.repository.DiseaseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DiseaseService {

    @Autowired
    private DiseaseRepository diseaseRepository;

    @Autowired
    private DiseaseFieldRepository diseaseFieldRepository;

    @Transactional(readOnly = true)
    public List<DiseaseSummaryDTO> getAllActiveDiseases(String category, String search) {
        List<Disease> diseases;
        if (search != null && !search.trim().isEmpty()) {
            diseases = diseaseRepository.searchActiveDiseases(search.trim());
        } else if (category != null && !category.trim().isEmpty() && !category.equalsIgnoreCase("All")) {
            diseases = diseaseRepository.findByCategoryAndActiveTrue(category.trim());
        } else {
            diseases = diseaseRepository.findByActiveTrueOrderByDisplayOrderAsc();
        }

        return diseases.stream().map(this::mapToSummaryDTO).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public DiseaseDetailDTO getDiseaseByCode(String code) {
        Disease disease = diseaseRepository.findByCode(code.toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Disease module not found with code: " + code));

        List<DiseaseField> fields = diseaseFieldRepository.findByDiseaseOrderByDisplayOrderAsc(disease);

        DiseaseDetailDTO dto = new DiseaseDetailDTO();
        dto.setId(disease.getId());
        dto.setCode(disease.getCode());
        dto.setName(disease.getName());
        dto.setCategory(disease.getCategory());
        dto.setDescription(disease.getDescription());
        dto.setAssessmentType(disease.getAssessmentType());
        dto.setModelName(disease.getModelName());
        dto.setModelVersion(disease.getModelVersion());
        dto.setIconName(disease.getIconName());
        dto.setFields(fields.stream().map(this::mapToFieldDTO).collect(Collectors.toList()));
        return dto;
    }

    @Transactional(readOnly = true)
    public List<String> getCategories() {
        return diseaseRepository.findDistinctCategories();
    }

    private DiseaseSummaryDTO mapToSummaryDTO(Disease d) {
        DiseaseSummaryDTO dto = new DiseaseSummaryDTO();
        dto.setId(d.getId());
        dto.setCode(d.getCode());
        dto.setName(d.getName());
        dto.setCategory(d.getCategory());
        dto.setDescription(d.getDescription());
        dto.setAssessmentType(d.getAssessmentType());
        dto.setModelName(d.getModelName());
        dto.setModelVersion(d.getModelVersion());
        dto.setIconName(d.getIconName());
        dto.setDisplayOrder(d.getDisplayOrder());
        dto.setTotalFields(d.getFields() != null ? d.getFields().size() : 0);
        return dto;
    }

    private DiseaseFieldDTO mapToFieldDTO(DiseaseField f) {
        DiseaseFieldDTO dto = new DiseaseFieldDTO();
        dto.setId(f.getId());
        dto.setFieldName(f.getFieldName());
        dto.setLabel(f.getLabel());
        dto.setFieldType(f.getFieldType());
        dto.setMinVal(f.getMinVal());
        dto.setMaxVal(f.getMaxVal());
        dto.setStepVal(f.getStepVal());
        dto.setUnit(f.getUnit());
        dto.setOptionsJson(f.getOptionsJson());
        dto.setTooltip(f.getTooltip());
        dto.setDefaultValue(f.getDefaultValue());
        dto.setRequired(f.isRequired());
        dto.setDisplayOrder(f.getDisplayOrder());
        return dto;
    }
}

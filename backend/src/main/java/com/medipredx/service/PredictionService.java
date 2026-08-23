package com.medipredx.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.medipredx.client.MlClientService;
import com.medipredx.dto.PredictionDTOs.*;
import com.medipredx.entity.*;
import com.medipredx.exception.BadRequestException;
import com.medipredx.exception.ResourceNotFoundException;
import com.medipredx.repository.DiseaseFieldRepository;
import com.medipredx.repository.DiseaseRepository;
import com.medipredx.repository.PredictionInputRepository;
import com.medipredx.repository.PredictionRepository;
import com.medipredx.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class PredictionService {
    private static final Logger logger = LoggerFactory.getLogger(PredictionService.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DiseaseRepository diseaseRepository;

    @Autowired
    private DiseaseFieldRepository diseaseFieldRepository;

    @Autowired
    private PredictionRepository predictionRepository;

    @Autowired
    private PredictionInputRepository predictionInputRepository;

    @Autowired
    private MlClientService mlClientService;

    @Autowired
    private AuditLogService auditLogService;

    @Autowired(required = false)
    private com.medipredx.repository.mongo.MongoPredictionRepository mongoPredictionRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Transactional
    public PredictionResponseDTO runPrediction(Long userId, String diseaseCode, Map<String, Object> features, String ip) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Disease disease = diseaseRepository.findByCode(diseaseCode.toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Disease module not found: " + diseaseCode));

        // Call ML microservice
        PredictionResponseDTO mlResult = mlClientService.predictTabular(disease.getCode(), features);

        // Save prediction record
        Prediction prediction = new Prediction();
        prediction.setUser(user);
        prediction.setDisease(disease);
        prediction.setDiseaseCode(disease.getCode());
        prediction.setDiseaseName(disease.getName());
        prediction.setPredictionResult(mlResult.getPredictionResult());
        prediction.setRiskLevel(mlResult.getRiskLevel());
        prediction.setRiskScore(mlResult.getRiskScore());
        prediction.setProbability(mlResult.getProbability());
        prediction.setModelName(mlResult.getModelName() != null ? mlResult.getModelName() : disease.getModelName());
        prediction.setModelVersion(mlResult.getModelVersion() != null ? mlResult.getModelVersion() : disease.getModelVersion());
        prediction.setClinicalNotes(mlResult.getClinicalNotes());
        prediction.setDisclaimer(mlResult.getDisclaimer());

        try {
            prediction.setExplanationJson(objectMapper.writeValueAsString(mlResult.getTopFactors()));
        } catch (Exception e) {
            prediction.setExplanationJson("[]");
        }

        Prediction savedPrediction = predictionRepository.save(prediction);

        // Map and save inputs
        List<DiseaseField> fields = diseaseFieldRepository.findByDiseaseOrderByDisplayOrderAsc(disease);
        Map<String, DiseaseField> fieldMap = fields.stream().collect(Collectors.toMap(DiseaseField::getFieldName, f -> f, (a, b) -> a));

        if (features != null) {
            for (Map.Entry<String, Object> entry : features.entrySet()) {
                DiseaseField fieldMeta = fieldMap.get(entry.getKey());
                String label = fieldMeta != null ? fieldMeta.getLabel() : entry.getKey();
                String unit = fieldMeta != null ? fieldMeta.getUnit() : "";
                String valStr = entry.getValue() != null ? String.valueOf(entry.getValue()) : "";

                PredictionInput input = new PredictionInput(entry.getKey(), label, valStr, unit);
                savedPrediction.addInput(input);
                predictionInputRepository.save(input);
            }
        }

        // Sync assessment to MongoDB
        if (mongoPredictionRepository != null) {
            try {
                com.medipredx.entity.mongo.PredictionDocument mongoDoc = new com.medipredx.entity.mongo.PredictionDocument();
                mongoDoc.setUserEmail(user.getEmail());
                mongoDoc.setUserName(user.getFullName());
                mongoDoc.setDiseaseCode(disease.getCode());
                mongoDoc.setDiseaseName(disease.getName());
                mongoDoc.setPredictionResult(mlResult.getPredictionResult());
                mongoDoc.setRiskLevel(mlResult.getRiskLevel());
                mongoDoc.setRiskScore(mlResult.getRiskScore());
                mongoDoc.setProbability(mlResult.getProbability());
                mongoDoc.setModelName(mlResult.getModelName() != null ? mlResult.getModelName() : disease.getModelName());
                mongoDoc.setModelVersion(mlResult.getModelVersion() != null ? mlResult.getModelVersion() : disease.getModelVersion());
                mongoDoc.setInputFeatures(features);
                mongoDoc.setExplanationJson(prediction.getExplanationJson());
                mongoDoc.setCreatedAt(savedPrediction.getCreatedAt());
                mongoPredictionRepository.save(mongoDoc);
            } catch (Exception ignored) {}
        }

        auditLogService.log(user.getId(), user.getEmail(), "ASSESSMENT_RUN", 
                "Risk assessment completed for " + disease.getName() + " -> " + mlResult.getPredictionResult(), ip, "SUCCESS");

        mlResult.setPredictionId(savedPrediction.getId());
        mlResult.setCategory(disease.getCategory());
        mlResult.setAssessmentDate(savedPrediction.getCreatedAt());

        return mlResult;
    }

    @Transactional
    public PredictionResponseDTO runImagePrediction(Long userId, String diseaseCode, MultipartFile file, String ip) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Disease disease = diseaseRepository.findByCode(diseaseCode.toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Disease module not found: " + diseaseCode));

        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select an image file to upload.");
        }

        PredictionResponseDTO mlResult = mlClientService.predictImage(disease.getCode(), file);

        Prediction prediction = new Prediction();
        prediction.setUser(user);
        prediction.setDisease(disease);
        prediction.setDiseaseCode(disease.getCode());
        prediction.setDiseaseName(disease.getName());
        prediction.setPredictionResult(mlResult.getPredictionResult());
        prediction.setRiskLevel(mlResult.getRiskLevel());
        prediction.setRiskScore(mlResult.getRiskScore());
        prediction.setProbability(mlResult.getProbability());
        prediction.setModelName(mlResult.getModelName());
        prediction.setModelVersion(mlResult.getModelVersion());
        prediction.setClinicalNotes(mlResult.getClinicalNotes());
        prediction.setDisclaimer(mlResult.getDisclaimer());
        prediction.setUploadedImageUrl(file.getOriginalFilename());

        try {
            prediction.setExplanationJson(objectMapper.writeValueAsString(mlResult.getTopFactors()));
        } catch (Exception e) {
            prediction.setExplanationJson("[]");
        }

        Prediction savedPrediction = predictionRepository.save(prediction);

        PredictionInput imageInput = new PredictionInput("image_file", "Uploaded Medical Image", file.getOriginalFilename(), "Image");
        savedPrediction.addInput(imageInput);
        predictionInputRepository.save(imageInput);

        auditLogService.log(user.getId(), user.getEmail(), "IMAGE_ASSESSMENT_RUN", 
                "Image assessment for " + disease.getName() + " -> " + mlResult.getPredictionResult(), ip, "SUCCESS");

        mlResult.setPredictionId(savedPrediction.getId());
        mlResult.setCategory(disease.getCategory());
        mlResult.setAssessmentDate(savedPrediction.getCreatedAt());

        return mlResult;
    }

    @Transactional(readOnly = true)
    public Page<PredictionHistoryDTO> getUserPredictionHistory(Long userId, Pageable pageable) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return predictionRepository.findByUserOrderByCreatedAtDesc(user, pageable)
                .map(this::mapToHistoryDTO);
    }

    @Transactional(readOnly = true)
    public List<PredictionHistoryDTO> getAllUserPredictions(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return predictionRepository.findByUserOrderByCreatedAtDesc(user).stream()
                .map(this::mapToHistoryDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    @SuppressWarnings("unchecked")
    public PredictionDetailDTO getPredictionDetail(Long userId, Long predictionId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Prediction p = predictionRepository.findByIdAndUser(predictionId, user)
                .orElseThrow(() -> new ResourceNotFoundException("Prediction record not found with ID: " + predictionId));

        PredictionDetailDTO dto = new PredictionDetailDTO();
        dto.setId(p.getId());
        dto.setPatientName(user.getFullName());
        dto.setPatientEmail(user.getEmail());
        dto.setDiseaseCode(p.getDiseaseCode());
        dto.setDiseaseName(p.getDiseaseName());
        dto.setCategory(p.getDisease() != null ? p.getDisease().getCategory() : "Clinical");
        dto.setPredictionResult(p.getPredictionResult());
        dto.setRiskLevel(p.getRiskLevel());
        dto.setRiskScore(p.getRiskScore());
        dto.setProbability(p.getProbability());
        dto.setModelName(p.getModelName());
        dto.setModelVersion(p.getModelVersion());
        dto.setClinicalNotes(p.getClinicalNotes());
        dto.setDisclaimer(p.getDisclaimer());
        dto.setUploadedImageUrl(p.getUploadedImageUrl());
        dto.setCreatedAt(p.getCreatedAt());

        // Parse factors
        List<FactorExplanationDTO> factors = new ArrayList<>();
        try {
            if (p.getExplanationJson() != null && !p.getExplanationJson().isEmpty()) {
                factors = objectMapper.readValue(p.getExplanationJson(), objectMapper.getTypeFactory().constructCollectionType(List.class, FactorExplanationDTO.class));
            }
        } catch (Exception e) {
            logger.warn("Could not parse explanation json: {}", e.getMessage());
        }
        dto.setTopFactors(factors);

        // Inputs
        List<PredictionInput> inputs = predictionInputRepository.findByPrediction(p);
        dto.setInputs(inputs.stream().map(i -> new PredictionInputItemDTO(i.getFieldName(), i.getFieldLabel(), i.getFieldValue(), i.getUnit())).collect(Collectors.toList()));

        return dto;
    }

    @Transactional
    public void deletePrediction(Long userId, Long predictionId, String ip) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Prediction p = predictionRepository.findByIdAndUser(predictionId, user)
                .orElseThrow(() -> new ResourceNotFoundException("Prediction not found with ID: " + predictionId));

        predictionRepository.delete(p);
        auditLogService.log(user.getId(), user.getEmail(), "ASSESSMENT_DELETED", "Deleted assessment ID " + predictionId, ip, "SUCCESS");
    }

    private PredictionHistoryDTO mapToHistoryDTO(Prediction p) {
        PredictionHistoryDTO dto = new PredictionHistoryDTO();
        dto.setId(p.getId());
        dto.setDiseaseCode(p.getDiseaseCode());
        dto.setDiseaseName(p.getDiseaseName());
        dto.setCategory(p.getDisease() != null ? p.getDisease().getCategory() : "Clinical");
        dto.setPredictionResult(p.getPredictionResult());
        dto.setRiskLevel(p.getRiskLevel());
        dto.setRiskScore(p.getRiskScore());
        dto.setProbability(p.getProbability());
        dto.setModelName(p.getModelName());
        dto.setCreatedAt(p.getCreatedAt());
        return dto;
    }
}

package com.medipredx.controller;

import com.medipredx.dto.CommonDTOs.ApiResponse;
import com.medipredx.dto.PredictionDTOs.*;
import com.medipredx.security.UserPrincipal;
import com.medipredx.service.PredictionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/predictions")
@Tag(name = "AI Predictions", description = "AI Multi-Disease Risk Inference and History Endpoints")
public class PredictionController {

    @Autowired
    private PredictionService predictionService;

    @PostMapping("/{diseaseCode}")
    @Operation(summary = "Submit clinical parameters for AI risk assessment")
    public ResponseEntity<ApiResponse<PredictionResponseDTO>> runPrediction(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String diseaseCode,
            @RequestBody PredictionRequestDTO requestDTO,
            HttpServletRequest request) {
        String ip = request.getRemoteAddr();
        PredictionResponseDTO result = predictionService.runPrediction(
                userPrincipal.getId(), diseaseCode, requestDTO.getFeatures(), ip);
        return ResponseEntity.ok(ApiResponse.ok("Assessment completed successfully.", result));
    }

    @PostMapping(value = "/{diseaseCode}/upload-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload medical image for computer vision AI analysis")
    public ResponseEntity<ApiResponse<PredictionResponseDTO>> runImagePrediction(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String diseaseCode,
            @RequestParam("file") MultipartFile file,
            HttpServletRequest request) {
        String ip = request.getRemoteAddr();
        PredictionResponseDTO result = predictionService.runImagePrediction(
                userPrincipal.getId(), diseaseCode, file, ip);
        return ResponseEntity.ok(ApiResponse.ok("Image AI inference completed successfully.", result));
    }

    @GetMapping
    @Operation(summary = "Get paginated user prediction history")
    public ResponseEntity<ApiResponse<Page<PredictionHistoryDTO>>> getPredictionHistory(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<PredictionHistoryDTO> history = predictionService.getUserPredictionHistory(userPrincipal.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.ok(history));
    }

    @GetMapping("/all")
    @Operation(summary = "Get all user predictions (unpaginated for comparisons and charts)")
    public ResponseEntity<ApiResponse<List<PredictionHistoryDTO>>> getAllPredictions(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<PredictionHistoryDTO> all = predictionService.getAllUserPredictions(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.ok(all));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get detailed prediction result, inputs, and explainability factors")
    public ResponseEntity<ApiResponse<PredictionDetailDTO>> getPredictionDetail(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id) {
        PredictionDetailDTO detail = predictionService.getPredictionDetail(userPrincipal.getId(), id);
        return ResponseEntity.ok(ApiResponse.ok(detail));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete an assessment record from history")
    public ResponseEntity<ApiResponse<String>> deletePrediction(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id,
            HttpServletRequest request) {
        predictionService.deletePrediction(userPrincipal.getId(), id, request.getRemoteAddr());
        return ResponseEntity.ok(ApiResponse.ok("Assessment deleted from history.", null));
    }
}

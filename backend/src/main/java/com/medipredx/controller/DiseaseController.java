package com.medipredx.controller;

import com.medipredx.dto.CommonDTOs.ApiResponse;
import com.medipredx.dto.DiseaseDTOs.*;
import com.medipredx.service.DiseaseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/diseases")
@Tag(name = "Diseases", description = "Disease module catalog and dynamic form schema definitions")
public class DiseaseController {

    @Autowired
    private DiseaseService diseaseService;

    @GetMapping
    @Operation(summary = "Get list of all active disease assessment modules")
    public ResponseEntity<ApiResponse<List<DiseaseSummaryDTO>>> getAllDiseases(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search) {
        List<DiseaseSummaryDTO> diseases = diseaseService.getAllActiveDiseases(category, search);
        return ResponseEntity.ok(ApiResponse.ok(diseases));
    }

    @GetMapping("/{code}")
    @Operation(summary = "Get detailed disease module information including required dynamic input schema")
    public ResponseEntity<ApiResponse<DiseaseDetailDTO>> getDiseaseByCode(
            @PathVariable String code) {
        DiseaseDetailDTO disease = diseaseService.getDiseaseByCode(code);
        return ResponseEntity.ok(ApiResponse.ok(disease));
    }

    @GetMapping("/categories")
    @Operation(summary = "Get list of all disease categories")
    public ResponseEntity<ApiResponse<List<String>>> getCategories() {
        List<String> categories = diseaseService.getCategories();
        return ResponseEntity.ok(ApiResponse.ok(categories));
    }
}

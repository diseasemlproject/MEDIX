package com.medipredx.controller;

import com.medipredx.security.UserPrincipal;
import com.medipredx.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
@Tag(name = "Reports", description = "Clinical AI Assessment PDF Report Generation")
public class ReportController {

    @Autowired
    private ReportService reportService;

    @GetMapping("/{predictionId}/pdf")
    @Operation(summary = "Generate and download a professional PDF medical risk assessment report")
    public ResponseEntity<byte[]> downloadReportPdf(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long predictionId,
            HttpServletRequest request) {
        byte[] pdfBytes = reportService.generatePredictionPdf(userPrincipal.getId(), predictionId, request.getRemoteAddr());

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", "MEDIPRED-X_Assessment_" + predictionId + ".pdf");
        headers.setContentLength(pdfBytes.length);

        return ResponseEntity.ok()
                .headers(headers)
                .body(pdfBytes);
    }
}

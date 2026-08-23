package com.medipredx.service;

import com.medipredx.dto.PredictionDTOs.PredictionDetailDTO;
import com.medipredx.entity.User;
import com.medipredx.exception.ResourceNotFoundException;
import com.medipredx.repository.UserRepository;
import com.medipredx.util.PdfGeneratorUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ReportService {

    @Autowired
    private PredictionService predictionService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PdfGeneratorUtil pdfGeneratorUtil;

    @Autowired
    private AuditLogService auditLogService;

    public byte[] generatePredictionPdf(Long userId, Long predictionId, String ip) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        PredictionDetailDTO detail = predictionService.getPredictionDetail(userId, predictionId);
        byte[] pdfBytes = pdfGeneratorUtil.generateAssessmentReport(detail);

        auditLogService.log(user.getId(), user.getEmail(), "REPORT_DOWNLOAD", 
                "Generated PDF report for assessment ID " + predictionId, ip, "SUCCESS");

        return pdfBytes;
    }
}

package com.medipredx.controller;

import com.medipredx.dto.CommonDTOs.ApiResponse;
import com.medipredx.dto.CommonDTOs.ContactRequestDTO;
import com.medipredx.entity.ContactMessage;
import com.medipredx.repository.ContactMessageRepository;
import com.medipredx.service.AuditLogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/contact")
@Tag(name = "Contact & Support", description = "Public inquiries and support messaging")
public class ContactController {

    @Autowired
    private ContactMessageRepository contactMessageRepository;

    @Autowired
    private AuditLogService auditLogService;

    @PostMapping
    @Operation(summary = "Submit contact or inquiry form")
    public ResponseEntity<ApiResponse<String>> submitContact(
            @Valid @RequestBody ContactRequestDTO req,
            HttpServletRequest request) {
        ContactMessage msg = new ContactMessage(req.getName(), req.getEmail(), req.getSubject(), req.getMessage());
        contactMessageRepository.save(msg);

        auditLogService.log(null, req.getEmail(), "CONTACT_SUBMITTED", "Inquiry submitted: " + req.getSubject(), request.getRemoteAddr(), "SUCCESS");

        return ResponseEntity.ok(ApiResponse.ok("Thank you! Your message has been received by the MEDIPRED-X clinical support team.", null));
    }
}

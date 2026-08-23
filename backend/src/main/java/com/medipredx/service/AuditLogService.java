package com.medipredx.service;

import com.medipredx.entity.AuditLog;
import com.medipredx.repository.AuditLogRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class AuditLogService {
    private static final Logger logger = LoggerFactory.getLogger(AuditLogService.class);

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Async
    public void logAsync(Long userId, String email, String action, String details, String ipAddress, String status) {
        try {
            AuditLog log = new AuditLog(userId, email, action, details, ipAddress, status);
            auditLogRepository.save(log);
        } catch (Exception e) {
            logger.error("Failed to persist audit log: {}", e.getMessage());
        }
    }

    public void log(Long userId, String email, String action, String details, String ipAddress, String status) {
        try {
            AuditLog log = new AuditLog(userId, email, action, details, ipAddress, status);
            auditLogRepository.save(log);
        } catch (Exception e) {
            logger.error("Failed to persist audit log: {}", e.getMessage());
        }
    }
}

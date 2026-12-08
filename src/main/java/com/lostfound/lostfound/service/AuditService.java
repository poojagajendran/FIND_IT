package com.lostfound.lostfound.service;

import com.lostfound.lostfound.model.AuditLog;
import com.lostfound.lostfound.repository.AuditLogRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public AuditService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void log(Long userId, String userEmail, String role, String action, Long itemId, Long claimId, String details) {
        AuditLog log = new AuditLog(userId, userEmail, role, action, itemId, claimId, details);
        auditLogRepository.save(log);
    }

    public List<AuditLog> getAllLogs() {
        return auditLogRepository.findAllByOrderByTimestampDesc();
    }
}

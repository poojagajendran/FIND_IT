package com.lostfound.lostfound.service;

import com.lostfound.lostfound.dto.ReportDto;
import com.lostfound.lostfound.model.*;
import com.lostfound.lostfound.repository.ItemRepository;
import com.lostfound.lostfound.repository.ReportRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReportService {

    private final ReportRepository reportRepository;
    private final ItemRepository itemRepository;
    private final AuditService auditService;
    private final EmailNotificationService emailNotificationService;

    public ReportService(ReportRepository reportRepository, ItemRepository itemRepository, AuditService auditService, EmailNotificationService emailNotificationService) {
        this.reportRepository = reportRepository;
        this.itemRepository = itemRepository;
        this.auditService = auditService;
        this.emailNotificationService = emailNotificationService;
    }

    @Transactional
    public Report submitReport(ReportDto dto, User reportingUser) {
        Item item = itemRepository.findById(dto.getItemId())
                .orElseThrow(() -> new IllegalArgumentException("Item not found: " + dto.getItemId()));

        String founderId = item.getFounderId() != null ? item.getFounderId() : "FND-UNKNOWN";

        Report report = new Report(reportingUser, founderId, item, dto.getReason(), dto.getDescription());
        Report savedReport = reportRepository.save(report);

        // Mark item as disputed if serious report
        item.setStatus(ItemStatus.DISPUTED);
        itemRepository.save(item);

        auditService.log(reportingUser.getId(), reportingUser.getEmail(), reportingUser.getRole(), "REPORT_SUBMITTED", item.getId(), null, "Reported Founder: " + founderId + " Reason: " + dto.getReason());
        emailNotificationService.sendEmail(
                reportingUser.getEmail(),
                "Report Submitted (#" + savedReport.getId() + ")",
                "Hello " + reportingUser.getName() + ",\n\nYour report regarding item '" + item.getItemName() + "' (Founder: " + founderId + ") has been received and is pending Admin investigation."
        );

        return savedReport;
    }

    @Transactional(readOnly = true)
    public List<Report> getAllReports() {
        return reportRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public List<Report> getReportsForFounder(String founderId) {
        return reportRepository.findByFounderIdOrderByCreatedAtDesc(founderId);
    }

    @Transactional
    public Report resolveReport(Long reportId, String notes, User admin) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new IllegalArgumentException("Report not found: " + reportId));
        report.setStatus(ReportStatus.RESOLVED);
        report.setAdminActionNotes(notes);
        Report saved = reportRepository.save(report);

        auditService.log(admin.getId(), admin.getEmail(), admin.getRole(), "REPORT_RESOLVED", report.getItem().getId(), null, notes);
        if (report.getReportingUser() != null) {
            emailNotificationService.sendEmail(
                    report.getReportingUser().getEmail(),
                    "Report Resolved (#" + report.getId() + ")",
                    "Hello " + report.getReportingUser().getName() + ",\n\nYour report (#" + report.getId() + ") has been RESOLVED by an Administrator.\nNotes: " + notes
            );
        }
        return saved;
    }

    @Transactional
    public Report dismissReport(Long reportId, String notes, User admin) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new IllegalArgumentException("Report not found: " + reportId));
        report.setStatus(ReportStatus.DISMISSED);
        report.setAdminActionNotes(notes);
        Report saved = reportRepository.save(report);

        // Reset item back to available if dismissed
        Item item = report.getItem();
        if (item.getStatus() == ItemStatus.DISPUTED) {
            item.setStatus(ItemStatus.AVAILABLE);
            itemRepository.save(item);
        }

        auditService.log(admin.getId(), admin.getEmail(), admin.getRole(), "REPORT_DISMISSED", report.getItem().getId(), null, notes);
        if (report.getReportingUser() != null) {
            emailNotificationService.sendEmail(
                    report.getReportingUser().getEmail(),
                    "Report Dismissed (#" + report.getId() + ")",
                    "Hello " + report.getReportingUser().getName() + ",\n\nYour report (#" + report.getId() + ") has been reviewed and DISMISSED.\nNotes: " + notes
            );
        }
        return saved;
    }
}

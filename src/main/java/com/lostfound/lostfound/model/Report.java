package com.lostfound.lostfound.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "reports")
public class Report {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "reporter_user_id", nullable = false)
    private User reportingUser;

    @Column(nullable = false, length = 30)
    private String founderId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "item_id", nullable = false)
    private Item item;

    @Column(nullable = false)
    private String reason; // "FAKE_ITEM", "SUSPICIOUS_PHOTOS", "MISLEADING_DETAILS", "SUSPICIOUS_BEHAVIOR", "OTHER"

    @Column(length = 2000, nullable = false)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "VARCHAR(50)")
    private ReportStatus status = ReportStatus.PENDING;

    @Column(length = 2000)
    private String adminActionNotes;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public Report() {
    }

    public Report(User reportingUser, String founderId, Item item, String reason, String description) {
        this.reportingUser = reportingUser;
        this.founderId = founderId;
        this.item = item;
        this.reason = reason;
        this.description = description;
        this.status = ReportStatus.PENDING;
    }

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getReportingUser() {
        return reportingUser;
    }

    public void setReportingUser(User reportingUser) {
        this.reportingUser = reportingUser;
    }

    public String getFounderId() {
        return founderId;
    }

    public void setFounderId(String founderId) {
        this.founderId = founderId;
    }

    public Item getItem() {
        return item;
    }

    public void setItem(Item item) {
        this.item = item;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public ReportStatus getStatus() {
        return status;
    }

    public void setStatus(ReportStatus status) {
        this.status = status;
    }

    public String getAdminActionNotes() {
        return adminActionNotes;
    }

    public void setAdminActionNotes(String adminActionNotes) {
        this.adminActionNotes = adminActionNotes;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}

package com.lostfound.lostfound.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "claims")
public class Claim {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "item_id", nullable = false)
    private Item item;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "claimant_id", nullable = false)
    private User claimant;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "VARCHAR(50)")
    private ClaimStatus status = ClaimStatus.PENDING;

    @NotBlank(message = "Ownership explanation is required")
    @Column(length = 3000, nullable = false)
    private String explanation;

    // Claimant answer to private clue (verified against original clue by AI/Admin)
    @Column(length = 2000)
    private String privateClueAnswer;

    // AI Logistic Regression Results
    private Double aiScore; // 0.0 to 1.0 (e.g., 0.85 = 85%)
    private String aiRecommendation; // "YES", "MORE_EVIDENCE", "NO"
    private Double clueMatchPercentage; // 0.0 to 100.0%
    private LocalDateTime aiEvaluatedAt;

    // Physical Handover
    private boolean handoverConfirmed = false;
    private LocalDateTime handoverConfirmedAt;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewed_by_user_id")
    private User reviewedBy;

    @Column(length = 2000)
    private String decisionReason;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime reviewedAt;

    @OneToMany(mappedBy = "claim", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ClaimPhoto> proofPhotos = new ArrayList<>();

    @OneToMany(mappedBy = "claim", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ClaimEvidence> evidences = new ArrayList<>();

    @OneToOne(mappedBy = "claim", cascade = CascadeType.ALL, orphanRemoval = true)
    private FounderFeedback founderFeedback;

    public Claim() {
    }

    public Claim(Item item, User claimant, String explanation, String privateClueAnswer) {
        this.item = item;
        this.claimant = claimant;
        this.explanation = explanation;
        this.privateClueAnswer = privateClueAnswer;
        this.status = ClaimStatus.PENDING;
    }

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (status == null) {
            status = ClaimStatus.PENDING;
        }
    }

    public void addProofPhoto(ClaimPhoto photo) {
        proofPhotos.add(photo);
        photo.setClaim(this);
    }

    public void addEvidence(ClaimEvidence evidence) {
        evidences.add(evidence);
        evidence.setClaim(this);
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Item getItem() {
        return item;
    }

    public void setItem(Item item) {
        this.item = item;
    }

    public User getClaimant() {
        return claimant;
    }

    public void setClaimant(User claimant) {
        this.claimant = claimant;
    }

    public ClaimStatus getStatus() {
        return status;
    }

    public void setStatus(ClaimStatus status) {
        this.status = status;
    }

    public String getExplanation() {
        return explanation;
    }

    public void setExplanation(String explanation) {
        this.explanation = explanation;
    }

    public String getPrivateClueAnswer() {
        return privateClueAnswer;
    }

    public void setPrivateClueAnswer(String privateClueAnswer) {
        this.privateClueAnswer = privateClueAnswer;
    }

    public Double getAiScore() {
        return aiScore;
    }

    public void setAiScore(Double aiScore) {
        this.aiScore = aiScore;
    }

    public String getAiRecommendation() {
        return aiRecommendation;
    }

    public void setAiRecommendation(String aiRecommendation) {
        this.aiRecommendation = aiRecommendation;
    }

    public Double getClueMatchPercentage() {
        return clueMatchPercentage;
    }

    public void setClueMatchPercentage(Double clueMatchPercentage) {
        this.clueMatchPercentage = clueMatchPercentage;
    }

    public LocalDateTime getAiEvaluatedAt() {
        return aiEvaluatedAt;
    }

    public void setAiEvaluatedAt(LocalDateTime aiEvaluatedAt) {
        this.aiEvaluatedAt = aiEvaluatedAt;
    }

    public boolean isHandoverConfirmed() {
        return handoverConfirmed;
    }

    public void setHandoverConfirmed(boolean handoverConfirmed) {
        this.handoverConfirmed = handoverConfirmed;
    }

    public LocalDateTime getHandoverConfirmedAt() {
        return handoverConfirmedAt;
    }

    public void setHandoverConfirmedAt(LocalDateTime handoverConfirmedAt) {
        this.handoverConfirmedAt = handoverConfirmedAt;
    }

    public User getReviewedBy() {
        return reviewedBy;
    }

    public void setReviewedBy(User reviewedBy) {
        this.reviewedBy = reviewedBy;
    }

    public String getDecisionReason() {
        return decisionReason;
    }

    public void setDecisionReason(String decisionReason) {
        this.decisionReason = decisionReason;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getReviewedAt() {
        return reviewedAt;
    }

    public void setReviewedAt(LocalDateTime reviewedAt) {
        this.reviewedAt = reviewedAt;
    }

    public List<ClaimPhoto> getProofPhotos() {
        return proofPhotos;
    }

    public void setProofPhotos(List<ClaimPhoto> proofPhotos) {
        this.proofPhotos = proofPhotos;
    }

    public List<ClaimEvidence> getEvidences() {
        return evidences;
    }

    public void setEvidences(List<ClaimEvidence> evidences) {
        this.evidences = evidences;
    }

    public FounderFeedback getFounderFeedback() {
        return founderFeedback;
    }

    public void setFounderFeedback(FounderFeedback founderFeedback) {
        this.founderFeedback = founderFeedback;
    }
}

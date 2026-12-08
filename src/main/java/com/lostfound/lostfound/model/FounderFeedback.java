package com.lostfound.lostfound.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "founder_feedbacks")
public class FounderFeedback {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "claim_id", nullable = false, unique = true)
    private Claim claim;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "founder_id", nullable = false)
    private User founder;

    private boolean photoMatches;
    private boolean visibleMarksConsistent;
    private boolean descriptionMatches;
    private boolean evidenceConvincing;

    // Founder Rating (1 - 10)
    @Column(nullable = false)
    private Integer rating = 5;

    @Column(length = 2000)
    private String founderComments;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public FounderFeedback() {
    }

    public FounderFeedback(Claim claim, User founder, boolean photoMatches, boolean visibleMarksConsistent,
                           boolean descriptionMatches, boolean evidenceConvincing, Integer rating, String founderComments) {
        this.claim = claim;
        this.founder = founder;
        this.photoMatches = photoMatches;
        this.visibleMarksConsistent = visibleMarksConsistent;
        this.descriptionMatches = descriptionMatches;
        this.evidenceConvincing = evidenceConvincing;
        this.rating = rating;
        this.founderComments = founderComments;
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

    public Claim getClaim() {
        return claim;
    }

    public void setClaim(Claim claim) {
        this.claim = claim;
    }

    public User getFounder() {
        return founder;
    }

    public void setFounder(User founder) {
        this.founder = founder;
    }

    public boolean isPhotoMatches() {
        return photoMatches;
    }

    public void setPhotoMatches(boolean photoMatches) {
        this.photoMatches = photoMatches;
    }

    public boolean isVisibleMarksConsistent() {
        return visibleMarksConsistent;
    }

    public void setVisibleMarksConsistent(boolean visibleMarksConsistent) {
        this.visibleMarksConsistent = visibleMarksConsistent;
    }

    public boolean isDescriptionMatches() {
        return descriptionMatches;
    }

    public void setDescriptionMatches(boolean descriptionMatches) {
        this.descriptionMatches = descriptionMatches;
    }

    public boolean isEvidenceConvincing() {
        return evidenceConvincing;
    }

    public void setEvidenceConvincing(boolean evidenceConvincing) {
        this.evidenceConvincing = evidenceConvincing;
    }

    public Integer getRating() {
        return rating;
    }

    public void setRating(Integer rating) {
        this.rating = rating;
    }

    public String getFounderComments() {
        return founderComments;
    }

    public void setFounderComments(String founderComments) {
        this.founderComments = founderComments;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}

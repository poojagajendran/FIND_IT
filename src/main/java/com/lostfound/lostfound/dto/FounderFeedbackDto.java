package com.lostfound.lostfound.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class FounderFeedbackDto {
    private boolean photoMatches;
    private boolean visibleMarksConsistent;
    private boolean descriptionMatches;
    private boolean evidenceConvincing;

    @NotNull(message = "Rating is required")
    @Min(value = 1, message = "Rating must be at least 1")
    @Max(value = 10, message = "Rating must be at most 10")
    private Integer rating;

    private String founderComments;

    public FounderFeedbackDto() {}

    public boolean isPhotoMatches() { return photoMatches; }
    public void setPhotoMatches(boolean photoMatches) { this.photoMatches = photoMatches; }
    public boolean isVisibleMarksConsistent() { return visibleMarksConsistent; }
    public void setVisibleMarksConsistent(boolean visibleMarksConsistent) { this.visibleMarksConsistent = visibleMarksConsistent; }
    public boolean isDescriptionMatches() { return descriptionMatches; }
    public void setDescriptionMatches(boolean descriptionMatches) { this.descriptionMatches = descriptionMatches; }
    public boolean isEvidenceConvincing() { return evidenceConvincing; }
    public void setEvidenceConvincing(boolean evidenceConvincing) { this.evidenceConvincing = evidenceConvincing; }
    public Integer getRating() { return rating; }
    public void setRating(Integer rating) { this.rating = rating; }
    public String getFounderComments() { return founderComments; }
    public void setFounderComments(String founderComments) { this.founderComments = founderComments; }
}

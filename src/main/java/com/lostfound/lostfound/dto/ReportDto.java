package com.lostfound.lostfound.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class ReportDto {
    @NotNull(message = "Item ID is required")
    private Long itemId;

    @NotBlank(message = "Reason is required")
    private String reason;

    @NotBlank(message = "Description of report is required")
    private String description;

    public ReportDto() {}

    public Long getItemId() { return itemId; }
    public void setItemId(Long itemId) { this.itemId = itemId; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}

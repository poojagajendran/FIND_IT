package com.lostfound.lostfound.controller;

import com.lostfound.lostfound.dto.ClaimDecisionDto;
import com.lostfound.lostfound.model.*;
import com.lostfound.lostfound.service.*;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final ClaimService claimService;
    private final ItemService itemService;
    private final UserService userService;
    private final ReportService reportService;
    private final AuditService auditService;

    public AdminController(ClaimService claimService,
                           ItemService itemService,
                           UserService userService,
                           ReportService reportService,
                           AuditService auditService) {
        this.claimService = claimService;
        this.itemService = itemService;
        this.userService = userService;
        this.reportService = reportService;
        this.auditService = auditService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalFound", itemService.countByType(ItemType.FOUND));
        stats.put("totalLost", itemService.countByType(ItemType.LOST));
        stats.put("totalItems", itemService.countTotalItems());
        stats.put("totalReturned", itemService.countByStatus(ItemStatus.RETURNED));
        stats.put("totalClaims", claimService.getAllClaims().size());
        stats.put("pendingClaims", claimService.getAllClaims().stream().filter(c -> c.getStatus() == ClaimStatus.PENDING).count());
        stats.put("approvedClaims", claimService.getAllClaims().stream().filter(c -> c.getStatus() == ClaimStatus.APPROVED).count());
        stats.put("totalReports", reportService.getAllReports().size());
        stats.put("pendingReports", reportService.getAllReports().stream().filter(r -> r.getStatus() == ReportStatus.PENDING).count());
        stats.put("totalUsers", userService.getAllUsers().size());
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/claims")
    public ResponseEntity<List<Claim>> getAllClaims() {
        return ResponseEntity.ok(claimService.getAllClaims());
    }

    @PostMapping("/claims/{id}/approve")
    public ResponseEntity<?> approveClaim(
            @PathVariable("id") Long id,
            @Valid @RequestBody ClaimDecisionDto decisionDto,
            Authentication authentication) {
        User admin = userService.findByEmail(authentication.getName()).orElseThrow();
        Claim approved = claimService.approveClaim(id, admin, decisionDto.getDecisionReason());
        return ResponseEntity.ok(approved);
    }

    @PostMapping("/claims/{id}/reject")
    public ResponseEntity<?> rejectClaim(
            @PathVariable("id") Long id,
            @Valid @RequestBody ClaimDecisionDto decisionDto,
            Authentication authentication) {
        User admin = userService.findByEmail(authentication.getName()).orElseThrow();
        Claim rejected = claimService.rejectClaim(id, admin, decisionDto.getDecisionReason());
        return ResponseEntity.ok(rejected);
    }

    @PostMapping("/claims/{id}/confirm-handover")
    public ResponseEntity<?> confirmHandover(@PathVariable("id") Long id, Authentication authentication) {
        User admin = userService.findByEmail(authentication.getName()).orElseThrow();
        Claim handover = claimService.confirmHandover(id, admin);
        return ResponseEntity.ok(handover);
    }

    @GetMapping("/reports")
    public ResponseEntity<List<Report>> getAllReports() {
        return ResponseEntity.ok(reportService.getAllReports());
    }

    @PostMapping("/reports/{id}/resolve")
    public ResponseEntity<?> resolveReport(@PathVariable("id") Long id, @RequestBody Map<String, String> body, Authentication authentication) {
        User admin = userService.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(reportService.resolveReport(id, body.getOrDefault("notes", "Resolved by Admin"), admin));
    }

    @PostMapping("/reports/{id}/dismiss")
    public ResponseEntity<?> dismissReport(@PathVariable("id") Long id, @RequestBody Map<String, String> body, Authentication authentication) {
        User admin = userService.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(reportService.dismissReport(id, body.getOrDefault("notes", "Dismissed by Admin"), admin));
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/items/{id}/private-clues")
    public ResponseEntity<List<PrivateClue>> getItemPrivateClues(@PathVariable("id") Long id) {
        return ResponseEntity.ok(itemService.getPrivateCluesForItem(id));
    }

    @PostMapping("/users/{id}/toggle-suspend")
    public ResponseEntity<?> toggleSuspendUser(@PathVariable("id") Long id, Authentication authentication) {
        User admin = userService.findByEmail(authentication.getName()).orElseThrow();
        try {
            return ResponseEntity.ok(userService.toggleSuspendUser(id, admin));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/founders/{founderId}")
    public ResponseEntity<?> getFounderProfile(@PathVariable("founderId") String founderId) {
        Map<String, Object> profile = new HashMap<>();
        User founder = userService.findByFounderId(founderId).orElse(null);
        profile.put("founder", founder);
        profile.put("items", itemService.getItemsByFounderId(founderId));
        profile.put("reports", reportService.getReportsForFounder(founderId));
        return ResponseEntity.ok(profile);
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<List<AuditLog>> getAuditLogs() {
        return ResponseEntity.ok(auditService.getAllLogs());
    }
}

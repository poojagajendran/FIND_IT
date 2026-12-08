package com.lostfound.lostfound.controller;

import com.lostfound.lostfound.dto.ClaimSubmissionDto;
import com.lostfound.lostfound.model.Claim;
import com.lostfound.lostfound.model.User;
import com.lostfound.lostfound.service.ClaimService;
import com.lostfound.lostfound.service.UserService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/claims")
public class ClaimController {

    private final ClaimService claimService;
    private final UserService userService;

    public ClaimController(ClaimService claimService, UserService userService) {
        this.claimService = claimService;
        this.userService = userService;
    }

    @PostMapping(value = "/items/{itemId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> submitClaim(
            @PathVariable("itemId") Long itemId,
            @RequestParam("explanation") String explanation,
            @RequestParam(value = "privateClueAnswer", required = false) String privateClueAnswer,
            @RequestParam(value = "evidenceType", required = false) String evidenceType,
            @RequestParam(value = "evidenceDetails", required = false) String evidenceDetails,
            @RequestPart(value = "proofPhotos", required = false) List<MultipartFile> proofPhotos,
            Authentication authentication) {

        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body("Authentication required.");
        }

        User currentUser = userService.findByEmail(authentication.getName()).orElseThrow();

        ClaimSubmissionDto dto = new ClaimSubmissionDto();
        dto.setExplanation(explanation);
        dto.setPrivateClueAnswer(privateClueAnswer);
        dto.setEvidenceType(evidenceType);
        dto.setEvidenceDetails(evidenceDetails);

        try {
            Claim claim = claimService.submitClaim(itemId, dto, proofPhotos, currentUser);
            return ResponseEntity.ok(claim);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/my")
    public ResponseEntity<List<Claim>> getMyClaims(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).build();
        }
        User currentUser = userService.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(claimService.getClaimsByClaimant(currentUser));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getClaimDetails(@PathVariable("id") Long id, Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).build();
        }
        User currentUser = userService.findByEmail(authentication.getName()).orElseThrow();
        Optional<Claim> claimOpt = claimService.getClaimById(id);
        if (claimOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Claim claim = claimOpt.get();
        // Access: claimant, founder of item, or admin
        boolean isClaimant = claim.getClaimant().getId().equals(currentUser.getId());
        boolean isFounder = claim.getItem().getReporter().getId().equals(currentUser.getId());
        boolean isAdmin = "ROLE_ADMIN".equals(currentUser.getRole());

        if (!isClaimant && !isFounder && !isAdmin) {
            return ResponseEntity.status(403).body("Access denied.");
        }

        return ResponseEntity.ok(claim);
    }
}

package com.lostfound.lostfound.controller;

import com.lostfound.lostfound.dto.FounderFeedbackDto;
import com.lostfound.lostfound.model.Claim;
import com.lostfound.lostfound.model.Item;
import com.lostfound.lostfound.model.User;
import com.lostfound.lostfound.service.ClaimService;
import com.lostfound.lostfound.service.ItemService;
import com.lostfound.lostfound.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/founder")
public class FounderRestController {

    private final ClaimService claimService;
    private final ItemService itemService;
    private final UserService userService;

    public FounderRestController(ClaimService claimService, ItemService itemService, UserService userService) {
        this.claimService = claimService;
        this.itemService = itemService;
        this.userService = userService;
    }

    @GetMapping("/my-items")
    public ResponseEntity<List<Item>> getMyRegisteredItems(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).build();
        }
        User founder = userService.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(itemService.getItemsByReporter(founder));
    }

    @GetMapping("/claims")
    public ResponseEntity<List<Claim>> getClaimsOnMyItems(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).build();
        }
        User founder = userService.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(claimService.getClaimsForFounder(founder));
    }

    @PostMapping("/claims/{claimId}/feedback")
    public ResponseEntity<?> submitFounderFeedback(
            @PathVariable("claimId") Long claimId,
            @Valid @RequestBody FounderFeedbackDto dto,
            Authentication authentication) {

        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).build();
        }
        User founder = userService.findByEmail(authentication.getName()).orElseThrow();

        try {
            Claim updatedClaim = claimService.submitFounderFeedback(claimId, dto, founder);
            return ResponseEntity.ok(updatedClaim);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}

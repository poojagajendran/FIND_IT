package com.lostfound.lostfound.controller;

import com.lostfound.lostfound.dto.ReportDto;
import com.lostfound.lostfound.model.Report;
import com.lostfound.lostfound.model.User;
import com.lostfound.lostfound.service.ReportService;
import com.lostfound.lostfound.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
public class ReportRestController {

    private final ReportService reportService;
    private final UserService userService;

    public ReportRestController(ReportService reportService, UserService userService) {
        this.reportService = reportService;
        this.userService = userService;
    }

    @PostMapping
    public ResponseEntity<?> submitReport(@Valid @RequestBody ReportDto dto, Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body("Authentication required.");
        }
        User reportingUser = userService.findByEmail(authentication.getName()).orElseThrow();
        try {
            Report report = reportService.submitReport(dto, reportingUser);
            return ResponseEntity.ok(report);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}

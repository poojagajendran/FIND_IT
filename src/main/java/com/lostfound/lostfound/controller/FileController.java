package com.lostfound.lostfound.controller;

import com.lostfound.lostfound.model.Claim;
import com.lostfound.lostfound.model.User;
import com.lostfound.lostfound.repository.ClaimPhotoRepository;
import com.lostfound.lostfound.service.FileStorageService;
import com.lostfound.lostfound.service.UserService;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private final FileStorageService fileStorageService;
    private final UserService userService;
    private final ClaimPhotoRepository claimPhotoRepository;

    public FileController(FileStorageService fileStorageService,
                          UserService userService,
                          ClaimPhotoRepository claimPhotoRepository) {
        this.fileStorageService = fileStorageService;
        this.userService = userService;
        this.claimPhotoRepository = claimPhotoRepository;
    }

    @GetMapping("/items/{fileName}")
    public ResponseEntity<Resource> getFoundItemPhoto(@PathVariable("fileName") String fileName) throws IOException {
        File file = fileStorageService.getFile("items", fileName);
        String contentType = Files.probeContentType(file.toPath());
        if (contentType == null) contentType = MediaType.APPLICATION_OCTET_STREAM_VALUE;

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .body(new FileSystemResource(file));
    }

    @GetMapping("/claims/{fileName}")
    public ResponseEntity<Resource> getClaimProofPhoto(
            @PathVariable("fileName") String fileName,
            Authentication authentication) throws IOException {

        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).build();
        }

        User currentUser = userService.findByEmail(authentication.getName()).orElseThrow();

        // Access control: only Claimant, Founder of the item, or Admin can view
        var photoOpt = claimPhotoRepository.findByFileUrl("/api/files/claims/" + fileName);
        if (photoOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Claim claim = photoOpt.get().getClaim();
        boolean isClaimant = claim.getClaimant().getId().equals(currentUser.getId());
        boolean isFounder = claim.getItem().getReporter().getId().equals(currentUser.getId());
        boolean isAdmin = "ROLE_ADMIN".equals(currentUser.getRole());
        if (!isClaimant && !isFounder && !isAdmin) {
            return ResponseEntity.status(403).build();
        }

        File file = fileStorageService.getFile("claims", fileName);
        String contentType = Files.probeContentType(file.toPath());
        if (contentType == null) contentType = MediaType.APPLICATION_OCTET_STREAM_VALUE;

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .body(new FileSystemResource(file));
    }
}

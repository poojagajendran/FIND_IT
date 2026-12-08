package com.lostfound.lostfound.controller;

import com.lostfound.lostfound.model.Claim;
import com.lostfound.lostfound.model.ClaimPhoto;
import com.lostfound.lostfound.model.Item;
import com.lostfound.lostfound.model.ItemType;
import com.lostfound.lostfound.model.User;
import com.lostfound.lostfound.repository.ClaimPhotoRepository;
import com.lostfound.lostfound.service.FileStorageService;
import com.lostfound.lostfound.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class FileControllerSecurityTest {

    @Test
    void missingClaimPhotoMetadataDoesNotServeTheFile() throws Exception {
        FileStorageService fileStorageService = mock(FileStorageService.class);
        UserService userService = mock(UserService.class);
        ClaimPhotoRepository photoRepository = mock(ClaimPhotoRepository.class);
        Authentication authentication = authenticatedAs("viewer@example.com");
        when(userService.findByEmail("viewer@example.com")).thenReturn(Optional.of(user(1L)));
        when(photoRepository.findByFileUrl("/api/files/claims/missing.png")).thenReturn(Optional.empty());

        ResponseEntity<?> response = new FileController(fileStorageService, userService, photoRepository)
                .getClaimProofPhoto("missing.png", authentication);

        assertEquals(404, response.getStatusCode().value());
        verify(fileStorageService, never()).getFile("claims", "missing.png");
    }

    @Test
    void unrelatedAuthenticatedUsersCannotViewClaimPhotos() throws Exception {
        FileStorageService fileStorageService = mock(FileStorageService.class);
        UserService userService = mock(UserService.class);
        ClaimPhotoRepository photoRepository = mock(ClaimPhotoRepository.class);
        Authentication authentication = authenticatedAs("viewer@example.com");
        User viewer = user(1L);
        User claimant = user(2L);
        User founder = user(3L);
        when(userService.findByEmail("viewer@example.com")).thenReturn(Optional.of(viewer));

        Item item = new Item();
        item.setType(ItemType.FOUND);
        item.setReporter(founder);
        Claim claim = new Claim();
        claim.setClaimant(claimant);
        claim.setItem(item);
        ClaimPhoto photo = new ClaimPhoto();
        photo.setClaim(claim);
        when(photoRepository.findByFileUrl("/api/files/claims/proof.png")).thenReturn(Optional.of(photo));

        ResponseEntity<?> response = new FileController(fileStorageService, userService, photoRepository)
                .getClaimProofPhoto("proof.png", authentication);

        assertEquals(403, response.getStatusCode().value());
        verify(fileStorageService, never()).getFile("claims", "proof.png");
    }

    private Authentication authenticatedAs(String email) {
        Authentication authentication = mock(Authentication.class);
        when(authentication.isAuthenticated()).thenReturn(true);
        when(authentication.getName()).thenReturn(email);
        return authentication;
    }

    private User user(Long id) {
        User user = new User();
        user.setId(id);
        user.setRole("ROLE_USER");
        return user;
    }
}

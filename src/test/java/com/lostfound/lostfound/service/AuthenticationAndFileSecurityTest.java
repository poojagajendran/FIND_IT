package com.lostfound.lostfound.service;

import com.lostfound.lostfound.model.User;
import com.lostfound.lostfound.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class AuthenticationAndFileSecurityTest {

    @Test
    void suspendedUsersAreDisabledWhenLoadedForAuthentication() {
        UserRepository userRepository = mock(UserRepository.class);
        User suspendedUser = new User();
        suspendedUser.setEmail("suspended@example.com");
        suspendedUser.setPasswordHash("encoded-password");
        suspendedUser.setRole("ROLE_USER");
        suspendedUser.setSuspended(true);
        when(userRepository.findByEmail("suspended@example.com")).thenReturn(Optional.of(suspendedUser));

        var userDetails = new CustomUserDetailsService(userRepository)
                .loadUserByUsername("suspended@example.com");

        assertFalse(userDetails.isEnabled());
    }

    @Test
    void fileStorageRejectsPathTraversalNames(@TempDir Path uploadDirectory) {
        FileStorageService storage = new FileStorageService(uploadDirectory.toString());

        assertThrows(IllegalArgumentException.class,
                () -> storage.getFile("claims", "..\\private.png"));
    }

    @Test
    void fileStorageAcceptsStoredUuidImageNames(@TempDir Path uploadDirectory) throws Exception {
        FileStorageService storage = new FileStorageService(uploadDirectory.toString());
        String fileName = "8f14e45f-ea1c-4e8d-a8d1-1f3a5b7c9d0e.png";
        Path claimsDirectory = Files.createDirectories(uploadDirectory.resolve("claims"));
        Path storedFile = Files.write(claimsDirectory.resolve(fileName), new byte[] { 1 });

        assertEquals(storedFile.toFile(), storage.getFile("claims", fileName));
    }
}

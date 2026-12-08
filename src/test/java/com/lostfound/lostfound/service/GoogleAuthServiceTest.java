package com.lostfound.lostfound.service;

import com.lostfound.lostfound.model.User;
import com.lostfound.lostfound.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class GoogleAuthServiceTest {

    @Test
    void googleSignInRequiresAConfiguredClientId() {
        GoogleAuthService service = new GoogleAuthService("", mock(UserService.class));

        assertThrows(IllegalStateException.class, () -> service.authenticate("credential"));
    }

    @Test
    void malformedGoogleCredentialsAreRejected() {
        GoogleAuthService service = new GoogleAuthService("test-client-id", mock(UserService.class));

        assertThrows(IllegalArgumentException.class, () -> service.authenticate("not-a-google-id-token"));
    }

    @Test
    void googleRegistrationCreatesANormalUserAccount() {
        UserRepository userRepository = mock(UserRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        AuditService auditService = mock(AuditService.class);
        EmailNotificationService emailService = mock(EmailNotificationService.class);
        when(userRepository.findByEmail("person@example.com")).thenReturn(Optional.empty());
        when(passwordEncoder.encode(anyString())).thenReturn("encoded-random-password");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        User user = new UserService(userRepository, passwordEncoder, auditService, emailService)
                .findOrCreateGoogleUser("Person@Example.com", "Google Person");

        assertEquals("person@example.com", user.getEmail());
        assertEquals("Google Person", user.getName());
        assertEquals("ROLE_USER", user.getRole());
        assertEquals("encoded-random-password", user.getPasswordHash());
        verify(userRepository).save(any(User.class));
    }

    @Test
    void suspendedGoogleAccountsAreRejected() {
        UserRepository userRepository = mock(UserRepository.class);
        User suspended = new User();
        suspended.setEmail("person@example.com");
        suspended.setRole("ROLE_USER");
        suspended.setSuspended(true);
        when(userRepository.findByEmail("person@example.com")).thenReturn(Optional.of(suspended));

        UserService service = new UserService(
                userRepository,
                mock(PasswordEncoder.class),
                mock(AuditService.class),
                mock(EmailNotificationService.class)
        );

        assertThrows(DisabledException.class, () -> service.findOrCreateGoogleUser("person@example.com", "Person"));
        verify(userRepository, never()).save(any(User.class));
    }
}

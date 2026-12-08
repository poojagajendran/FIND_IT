package com.lostfound.lostfound.service;

import com.lostfound.lostfound.dto.UserRegistrationDto;
import com.lostfound.lostfound.model.User;
import com.lostfound.lostfound.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.authentication.DisabledException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditService auditService;
    private final EmailNotificationService emailNotificationService;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder, AuditService auditService, EmailNotificationService emailNotificationService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.auditService = auditService;
        this.emailNotificationService = emailNotificationService;
    }

    @Transactional
    public User registerUser(UserRegistrationDto dto) {
        String normalizedEmail = dto.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("An account with email " + normalizedEmail + " already exists.");
        }

        if (dto.getConfirmPassword() != null && !dto.getPassword().equals(dto.getConfirmPassword())) {
            throw new IllegalArgumentException("Passwords do not match.");
        }

        User user = new User();
        user.setName(dto.getName().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(dto.getPassword()));
        user.setRole("ROLE_USER");
        // Founder ID generated automatically by entity @PrePersist

        User savedUser = userRepository.save(user);

        auditService.log(savedUser.getId(), savedUser.getEmail(), savedUser.getRole(), "USER_REGISTERED", null, null, "Assigned FounderID: " + savedUser.getFounderId());
        emailNotificationService.sendEmail(
                savedUser.getEmail(),
                "Welcome to FindIt Lost & Found",
                "Hello " + savedUser.getName() + ",\n\nYour account has been created successfully.\nYour unique Founder ID is: " + savedUser.getFounderId() + "\n\nThank you for using FindIt!"
        );

        return savedUser;
    }

    @Transactional
    public User findOrCreateGoogleUser(String email, String name) {
        String normalizedEmail = email.trim().toLowerCase();
        Optional<User> existingUser = userRepository.findByEmail(normalizedEmail);
        if (existingUser.isPresent()) {
            User user = existingUser.get();
            if ("ROLE_ADMIN".equals(user.getRole())) {
                throw new IllegalArgumentException("Google sign-in is not enabled for administrator accounts.");
            }
            if (user.isSuspended()) {
                throw new DisabledException("Account is suspended due to investigations.");
            }
            return user;
        }

        User user = new User();
        user.setName(name.trim().isEmpty() ? normalizedEmail : name.trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(UUID.randomUUID() + UUID.randomUUID().toString()));
        user.setRole("ROLE_USER");
        User savedUser = userRepository.save(user);

        auditService.log(savedUser.getId(), savedUser.getEmail(), savedUser.getRole(), "USER_REGISTERED",
                null, null, "Registered with Google; assigned Founder ID: " + savedUser.getFounderId());
        emailNotificationService.sendEmail(
                savedUser.getEmail(),
                "Welcome to FindIt Lost & Found",
                "Hello " + savedUser.getName() + ",\n\nYour account has been created successfully using Google sign-in.\nYour unique Founder ID is: " + savedUser.getFounderId() + "\n\nThank you for using FindIt!"
        );
        return savedUser;
    }

    @Transactional(readOnly = true)
    public Optional<User> findByEmail(String email) {
        if (email == null) {
            return Optional.empty();
        }
        return userRepository.findByEmail(email.trim().toLowerCase());
    }

    @Transactional(readOnly = true)
    public Optional<User> findById(Long id) {
        return userRepository.findById(id);
    }

    @Transactional(readOnly = true)
    public Optional<User> findByFounderId(String founderId) {
        return userRepository.findByFounderId(founderId);
    }

    @Transactional(readOnly = true)
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Transactional
    public User toggleSuspendUser(Long userId, User admin) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));
        if ("ROLE_ADMIN".equals(user.getRole())) {
            throw new IllegalArgumentException("Administrator accounts cannot be suspended.");
        }
        user.setSuspended(!user.isSuspended());
        User saved = userRepository.save(user);

        auditService.log(admin.getId(), admin.getEmail(), admin.getRole(), "USER_SUSPENSION_TOGGLED", null, null, "User " + user.getEmail() + " suspended: " + user.isSuspended());
        return saved;
    }

    @Transactional
    public User ensureAdminUser(String email, String rawPassword, String name) {
        String normalizedEmail = email.trim().toLowerCase();
        return userRepository.findByEmail(normalizedEmail).orElseGet(() -> {
            User admin = new User();
            admin.setName(name);
            admin.setEmail(normalizedEmail);
            admin.setPasswordHash(passwordEncoder.encode(rawPassword));
            admin.setRole("ROLE_ADMIN");
            admin.setFounderId("FND-ADMIN");
            return userRepository.save(admin);
        });
    }
}

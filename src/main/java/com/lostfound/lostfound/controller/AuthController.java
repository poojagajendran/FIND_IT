package com.lostfound.lostfound.controller;

import com.lostfound.lostfound.config.JwtTokenProvider;
import com.lostfound.lostfound.dto.AuthResponse;
import com.lostfound.lostfound.dto.LoginRequest;
import com.lostfound.lostfound.dto.UserRegistrationDto;
import com.lostfound.lostfound.model.User;
import com.lostfound.lostfound.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserService userService;
    private final JwtTokenProvider tokenProvider;

    public AuthController(AuthenticationManager authenticationManager,
                          UserService userService,
                          JwtTokenProvider tokenProvider) {
        this.authenticationManager = authenticationManager;
        this.userService = userService;
        this.tokenProvider = tokenProvider;
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            loginRequest.getEmail().trim().toLowerCase(),
                            loginRequest.getPassword()
                    )
            );
        } catch (DisabledException ex) {
            return ResponseEntity.status(403).body("Account is suspended due to investigations.");
        } catch (AuthenticationException ex) {
            return ResponseEntity.status(401).body("Invalid email or password.");
        }

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);

        User user = userService.findByEmail(loginRequest.getEmail()).orElseThrow();
        if (user.isSuspended()) {
            return ResponseEntity.status(403).body("Account is suspended due to investigations.");
        }

        return ResponseEntity.ok(new AuthResponse(
                jwt,
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getFounderId()
        ));
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody UserRegistrationDto registrationDto) {
        try {
            User registered = userService.registerUser(registrationDto);
            String jwt = tokenProvider.generateTokenFromUsername(registered.getEmail());

            return ResponseEntity.ok(new AuthResponse(
                    jwt,
                    registered.getId(),
                    registered.getName(),
                    registered.getEmail(),
                    registered.getRole(),
                    registered.getFounderId()
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body("Not authenticated");
        }
        User user = userService.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(user);
    }
}

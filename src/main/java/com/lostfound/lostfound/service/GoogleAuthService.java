package com.lostfound.lostfound.service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.lostfound.lostfound.model.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.DisabledException;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.security.GeneralSecurityException;
import java.util.List;

@Service
public class GoogleAuthService {

    private final UserService userService;
    private final GoogleIdTokenVerifier verifier;
    private final String clientId;

    public GoogleAuthService(@Value("${app.google.client-id:}") String clientId, UserService userService) {
        this.userService = userService;
        this.clientId = clientId != null ? clientId.trim() : "";
        this.verifier = this.clientId.isBlank()
                ? null
                : new GoogleIdTokenVerifier.Builder(new NetHttpTransport(), GsonFactory.getDefaultInstance())
                        .setAudience(List.of(this.clientId))
                        .build();
    }

    public String getClientId() {
        return clientId;
    }

    public User authenticate(String credential) {
        if (verifier == null) {
            throw new IllegalStateException("Google sign-in is not configured.");
        }

        try {
            GoogleIdToken token = verifier.verify(credential);
            if (token == null || !Boolean.TRUE.equals(token.getPayload().getEmailVerified())) {
                throw new IllegalArgumentException("Invalid Google credential.");
            }

            String email = token.getPayload().getEmail();
            if (email == null || email.isBlank()) {
                throw new IllegalArgumentException("Google account does not provide a verified email.");
            }

            Object tokenName = token.getPayload().get("name");
            String fallbackName = email.contains("@") ? email.substring(0, email.indexOf('@')) : email;
            String name = (tokenName instanceof String value && !value.isBlank()) ? value : fallbackName;
            return userService.findOrCreateGoogleUser(email, name);
        } catch (GeneralSecurityException | IOException ex) {
            throw new IllegalArgumentException("Unable to verify Google credential.", ex);
        }
    }
}

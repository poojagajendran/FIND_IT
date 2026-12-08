package com.lostfound.lostfound.service;

import com.lostfound.lostfound.config.JwtTokenProvider;
import com.lostfound.lostfound.controller.AuthController;
import com.lostfound.lostfound.dto.AuthResponse;
import com.lostfound.lostfound.dto.GoogleLoginRequest;
import com.lostfound.lostfound.model.Claim;
import com.lostfound.lostfound.model.ClaimPhoto;
import com.lostfound.lostfound.model.FounderFeedback;
import com.lostfound.lostfound.model.Item;
import com.lostfound.lostfound.model.PrivateClue;
import com.lostfound.lostfound.model.User;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.DisabledException;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class AIVerificationAndGoogleControllerTest {

    @Test
    void googleEndpointIssuesJwtForValidUser() {
        GoogleAuthService googleAuthService = mock(GoogleAuthService.class);
        JwtTokenProvider tokenProvider = mock(JwtTokenProvider.class);
        User user = new User("Alice", "alice@example.com", "hash", "ROLE_USER");
        user.setId(7L);
        user.setFounderId("FND-1007");
        when(googleAuthService.authenticate("valid-id-token")).thenReturn(user);
        when(tokenProvider.generateTokenFromUsername("alice@example.com")).thenReturn("jwt-abc");

        AuthController controller = new AuthController(
                mock(AuthenticationManager.class),
                mock(UserService.class),
                tokenProvider,
                googleAuthService
        );
        GoogleLoginRequest req = new GoogleLoginRequest();
        req.setCredential("valid-id-token");

        ResponseEntity<?> response = controller.authenticateWithGoogle(req);

        assertEquals(200, response.getStatusCode().value());
        AuthResponse body = assertInstanceOf(AuthResponse.class, response.getBody());
        assertEquals("jwt-abc", body.getToken());
        assertEquals("alice@example.com", body.getEmail());
        assertEquals("FND-1007", body.getFounderId());
    }

    @Test
    void googleEndpointReturns403ForSuspendedUserAnd503WhenUnconfigured() {
        GoogleAuthService googleAuthService = mock(GoogleAuthService.class);
        when(googleAuthService.authenticate("suspended-token")).thenThrow(new DisabledException("Suspended"));
        when(googleAuthService.authenticate("unconfigured-token")).thenThrow(new IllegalStateException("Not configured"));

        AuthController controller = new AuthController(
                mock(AuthenticationManager.class),
                mock(UserService.class),
                mock(JwtTokenProvider.class),
                googleAuthService
        );

        GoogleLoginRequest suspendedReq = new GoogleLoginRequest();
        suspendedReq.setCredential("suspended-token");
        assertEquals(403, controller.authenticateWithGoogle(suspendedReq).getStatusCode().value());

        GoogleLoginRequest unconfiguredReq = new GoogleLoginRequest();
        unconfiguredReq.setCredential("unconfigured-token");
        assertEquals(503, controller.authenticateWithGoogle(unconfiguredReq).getStatusCode().value());
    }

    @Test
    void aiVerificationScoresHighAndLowClaimsAppropriately() {
        AIVerificationService aiService = new AIVerificationService();

        Item item = new Item();
        item.setDescription("Black leather wallet with silver zipper and university ID card inside");

        PrivateClue clue = new PrivateClue(item, "Blue sticker on inner pocket and chipped zipper");

        Claim strongClaim = new Claim();
        strongClaim.setItem(item);
        strongClaim.setExplanation("I lost my black leather wallet with silver zipper and university ID card");
        strongClaim.setPrivateClueAnswer("Blue sticker on inner pocket and chipped zipper");
        strongClaim.addProofPhoto(new ClaimPhoto());

        FounderFeedback strongFeedback = new FounderFeedback();
        strongFeedback.setRating(10);

        AIVerificationService.AIResult highResult = aiService.evaluateClaim(strongClaim, List.of(clue), strongFeedback);
        assertTrue(highResult.getScore() >= 0.80);
        assertEquals("YES", highResult.getRecommendation());

        Claim weakClaim = new Claim();
        weakClaim.setItem(item);
        weakClaim.setExplanation("Maybe mine");
        weakClaim.setPrivateClueAnswer("No clue");

        FounderFeedback weakFeedback = new FounderFeedback();
        weakFeedback.setRating(1);

        AIVerificationService.AIResult lowResult = aiService.evaluateClaim(weakClaim, List.of(clue), weakFeedback);
        assertTrue(lowResult.getScore() < 0.50);
        assertEquals("NO", lowResult.getRecommendation());
    }
}

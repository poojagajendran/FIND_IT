package com.lostfound.lostfound.service;

import com.lostfound.lostfound.model.Claim;
import com.lostfound.lostfound.model.ClaimPhoto;
import com.lostfound.lostfound.model.FounderFeedback;
import com.lostfound.lostfound.model.Item;
import com.lostfound.lostfound.model.PrivateClue;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class AIVerificationAndGoogleControllerTest {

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

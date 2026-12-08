package com.lostfound.lostfound.service;

import com.lostfound.lostfound.model.Claim;
import com.lostfound.lostfound.model.FounderFeedback;
import com.lostfound.lostfound.model.Item;
import com.lostfound.lostfound.model.PrivateClue;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class AIVerificationService {

    /**
     * Logistic Regression parameters for ownership claim verification.
     * Features:
     * x1: Clue similarity (0.0 to 1.0)
     * x2: Description word overlap (0.0 to 1.0)
     * x3: Proof photo provided (0 or 1)
     * x4: Evidence item count normalized (0.0 to 1.0)
     * x5: Founder structured rating normalized (0.0 to 1.0)
     *
     * Weights estimated from typical feature importance in verification tasks.
     */
    private static final double W_CLUE = 3.20;
    private static final double W_DESC = 1.80;
    private static final double W_PHOTO = 2.10;
    private static final double W_EVIDENCE = 1.10;
    private static final double W_FOUNDER = 3.50;
    private static final double BIAS = -3.80;

    public static class AIResult {
        private final double score;
        private final double clueMatchPercentage;
        private final String recommendation; // "YES", "MORE_EVIDENCE", "NO"
        private final String explanation;

        public AIResult(double score, double clueMatchPercentage, String recommendation, String explanation) {
            this.score = score;
            this.clueMatchPercentage = clueMatchPercentage;
            this.recommendation = recommendation;
            this.explanation = explanation;
        }

        public double getScore() { return score; }
        public double getClueMatchPercentage() { return clueMatchPercentage; }
        public String getRecommendation() { return recommendation; }
        public String getExplanation() { return explanation; }
    }

    public AIResult evaluateClaim(Claim claim, List<PrivateClue> originalClues, FounderFeedback feedback) {
        // 1. Feature 1: Clue Matching Similarity
        double clueSimilarity = calculateClueSimilarity(claim.getPrivateClueAnswer(), originalClues);
        double clueMatchPct = Math.round(clueSimilarity * 1000.0) / 10.0;

        // 2. Feature 2: Description overlap with Item
        double descOverlap = calculateTextOverlap(claim.getExplanation(), claim.getItem().getDescription());

        // 3. Feature 3: Proof photo uploaded
        double hasProofPhoto = (claim.getProofPhotos() != null && !claim.getProofPhotos().isEmpty()) ? 1.0 : 0.0;

        // 4. Feature 4: Structured evidence count
        int evidenceCount = (claim.getEvidences() != null) ? claim.getEvidences().size() : 0;
        double evidenceNorm = Math.min(1.0, evidenceCount / 2.0);

        // 5. Feature 5: Founder rating (normalized from 1-10 to 0.1-1.0)
        double founderRatingNorm = 0.5; // neutral prior if not yet rated
        if (feedback != null && feedback.getRating() != null) {
            founderRatingNorm = feedback.getRating() / 10.0;
        }

        // Logistic Regression Linear Combination: z = w0 + w1*x1 + ... + wn*xn
        double z = BIAS
                + (W_CLUE * clueSimilarity)
                + (W_DESC * descOverlap)
                + (W_PHOTO * hasProofPhoto)
                + (W_EVIDENCE * evidenceNorm)
                + (W_FOUNDER * founderRatingNorm);

        // Sigmoid Activation: P(genuine | features) = 1 / (1 + e^(-z))
        double probability = 1.0 / (1.0 + Math.exp(-z));
        double score = Math.round(probability * 1000.0) / 1000.0;

        // Decision categories based on validated thresholds
        String recommendation;
        String explanation;
        if (score >= 0.80) {
            recommendation = "YES";
            explanation = "High confidence genuine claim (" + (int)(score * 100) + "% match). Clue and founder feedback are strongly aligned.";
        } else if (score >= 0.50) {
            recommendation = "MORE_EVIDENCE";
            explanation = "Moderate probability (" + (int)(score * 100) + "%). Additional proof or admin scrutiny recommended.";
        } else {
            recommendation = "NO";
            explanation = "Low match probability (" + (int)(score * 100) + "%). Private clues or evidence show low correlation with registered item.";
        }

        return new AIResult(score, clueMatchPct, recommendation, explanation);
    }

    private double calculateClueSimilarity(String claimantAnswer, List<PrivateClue> originalClues) {
        if (claimantAnswer == null || claimantAnswer.trim().isEmpty() || originalClues == null || originalClues.isEmpty()) {
            return 0.10;
        }

        String cleanedAnswer = claimantAnswer.toLowerCase().replaceAll("[^a-zA-Z0-9\\s]", " ");
        Set<String> answerTokens = new HashSet<>(Arrays.asList(cleanedAnswer.split("\\s+")));
        answerTokens.removeIf(String::isEmpty);

        double maxScore = 0.0;
        for (PrivateClue clue : originalClues) {
            if (clue.getClueDescription() == null) continue;
            String cleanedClue = clue.getClueDescription().toLowerCase().replaceAll("[^a-zA-Z0-9\\s]", " ");
            Set<String> clueTokens = new HashSet<>(Arrays.asList(cleanedClue.split("\\s+")));
            clueTokens.removeIf(String::isEmpty);

            // Jaccard similarity with token containment
            Set<String> intersection = new HashSet<>(answerTokens);
            intersection.retainAll(clueTokens);

            if (!clueTokens.isEmpty()) {
                double recall = (double) intersection.size() / clueTokens.size();
                double precision = !answerTokens.isEmpty() ? (double) intersection.size() / answerTokens.size() : 0;
                double f1 = (precision + recall > 0) ? (2 * precision * recall) / (precision + recall) : 0;
                maxScore = Math.max(maxScore, Math.max(recall, f1));
            }
        }

        return Math.min(1.0, maxScore);
    }

    private double calculateTextOverlap(String textA, String textB) {
        if (textA == null || textB == null) return 0.2;
        Set<String> wordsA = new HashSet<>(Arrays.asList(textA.toLowerCase().split("\\s+")));
        Set<String> wordsB = new HashSet<>(Arrays.asList(textB.toLowerCase().split("\\s+")));
        wordsA.retainAll(wordsB);
        return Math.min(1.0, wordsA.size() / 6.0);
    }
}

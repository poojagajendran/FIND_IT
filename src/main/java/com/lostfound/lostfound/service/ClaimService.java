package com.lostfound.lostfound.service;

import com.lostfound.lostfound.dto.ClaimSubmissionDto;
import com.lostfound.lostfound.dto.FounderFeedbackDto;
import com.lostfound.lostfound.model.*;
import com.lostfound.lostfound.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ClaimService {

    private final ClaimRepository claimRepository;
    private final ClaimEvidenceRepository claimEvidenceRepository;
    private final ClaimPhotoRepository claimPhotoRepository;
    private final ItemRepository itemRepository;
    private final PrivateClueRepository privateClueRepository;
    private final FounderFeedbackRepository founderFeedbackRepository;
    private final FileStorageService fileStorageService;
    private final AIVerificationService aiVerificationService;
    private final AuditService auditService;
    private final EmailNotificationService emailNotificationService;

    public ClaimService(ClaimRepository claimRepository,
                        ClaimEvidenceRepository claimEvidenceRepository,
                        ClaimPhotoRepository claimPhotoRepository,
                        ItemRepository itemRepository,
                        PrivateClueRepository privateClueRepository,
                        FounderFeedbackRepository founderFeedbackRepository,
                        FileStorageService fileStorageService,
                        AIVerificationService aiVerificationService,
                        AuditService auditService,
                        EmailNotificationService emailNotificationService) {
        this.claimRepository = claimRepository;
        this.claimEvidenceRepository = claimEvidenceRepository;
        this.claimPhotoRepository = claimPhotoRepository;
        this.itemRepository = itemRepository;
        this.privateClueRepository = privateClueRepository;
        this.founderFeedbackRepository = founderFeedbackRepository;
        this.fileStorageService = fileStorageService;
        this.aiVerificationService = aiVerificationService;
        this.auditService = auditService;
        this.emailNotificationService = emailNotificationService;
    }

    @Transactional
    public Claim submitClaim(Long itemId, ClaimSubmissionDto dto, List<MultipartFile> proofPhotos, User claimant) {
        if (claimant == null) {
            throw new IllegalArgumentException("Claimant must be authenticated.");
        }
        if (dto.getExplanation() == null || dto.getExplanation().trim().length() < 10) {
            throw new IllegalArgumentException("Ownership explanation must be at least 10 characters.");
        }

        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Item with ID " + itemId + " not found."));

        if (item.getType() != ItemType.FOUND) {
            throw new IllegalArgumentException("Ownership claims can only be submitted for FOUND items.");
        }

        if (item.getStatus() == ItemStatus.RETURNED) {
            throw new IllegalArgumentException("This item has already been marked as returned to its owner.");
        }

        // Prevent users from claiming an item they reported finding
        if (item.getReporter() != null && item.getReporter().getId().equals(claimant.getId())) {
            throw new IllegalArgumentException("You cannot submit an ownership claim for an item you reported finding.");
        }

        // Prevent duplicate pending claims
        boolean hasPending = claimRepository.existsByItemIdAndClaimantIdAndStatus(itemId, claimant.getId(), ClaimStatus.PENDING);
        boolean hasApproved = claimRepository.existsByItemIdAndClaimantIdAndStatus(itemId, claimant.getId(), ClaimStatus.APPROVED);
        if (hasPending || hasApproved) {
            throw new IllegalArgumentException("You already have an active ownership claim for this item.");
        }

        Claim claim = new Claim();
        claim.setItem(item);
        claim.setClaimant(claimant);
        claim.setExplanation(dto.getExplanation().trim());
        claim.setPrivateClueAnswer(dto.getPrivateClueAnswer() != null ? dto.getPrivateClueAnswer().trim() : null);
        claim.setStatus(ClaimStatus.PENDING);

        Claim savedClaim = claimRepository.save(claim);

        // Store proof photos if provided
        if (proofPhotos != null && !proofPhotos.isEmpty()) {
            for (MultipartFile photoFile : proofPhotos) {
                if (!photoFile.isEmpty()) {
                    String fileUrl = fileStorageService.storeFile(photoFile, "claims");
                    ClaimPhoto photo = new ClaimPhoto(savedClaim, photoFile.getOriginalFilename(), fileUrl, photoFile.getSize(), photoFile.getContentType());
                    claimPhotoRepository.save(photo);
                    savedClaim.addProofPhoto(photo);
                }
            }
        }

        // Store structured evidence details
        if (dto.getEvidenceDetails() != null && !dto.getEvidenceDetails().trim().isEmpty()) {
            ClaimEvidence evidence = new ClaimEvidence();
            evidence.setClaim(savedClaim);
            evidence.setEvidenceType(dto.getEvidenceType() != null ? dto.getEvidenceType().trim() : "IDENTIFYING_MARKS");
            evidence.setEvidenceDetails(dto.getEvidenceDetails().trim());
            claimEvidenceRepository.save(evidence);
            savedClaim.addEvidence(evidence);
        }

        // Update Item status
        if (item.getStatus() == ItemStatus.AVAILABLE) {
            item.setStatus(ItemStatus.CLAIM_SUBMITTED);
            itemRepository.save(item);
        }

        // Calculate initial AI Score
        triggerAIEvaluation(savedClaim);

        auditService.log(claimant.getId(), claimant.getEmail(), claimant.getRole(), "CLAIM_SUBMITTED", itemId, savedClaim.getId(), "Claimant filed ownership claim");

        emailNotificationService.sendEmail(
                claimant.getEmail(),
                "Ownership Claim Submitted: " + item.getItemName(),
                "Hello " + claimant.getName() + ",\n\nYour ownership claim (#" + savedClaim.getId() + ") for '" + item.getItemName() + "' has been submitted and is pending review."
        );
        if (item.getReporter() != null) {
            emailNotificationService.sendEmail(
                    item.getReporter().getEmail(),
                    "New Ownership Claim on Your Found Item: " + item.getItemName(),
                    "Hello " + item.getReporter().getName() + ",\n\nSomeone has submitted an ownership claim (#" + savedClaim.getId() + ") for '" + item.getItemName() + "'.\nPlease log in to Review Claims to inspect their evidence and submit your rating."
            );
        }

        return savedClaim;
    }

    @Transactional
    public Claim submitFounderFeedback(Long claimId, FounderFeedbackDto dto, User founder) {
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new IllegalArgumentException("Claim not found: " + claimId));

        if (!claim.getItem().getReporter().getId().equals(founder.getId())) {
            throw new IllegalArgumentException("Only the founder of this item can submit feedback.");
        }

        FounderFeedback feedback = founderFeedbackRepository.findByClaimId(claimId)
                .orElse(new FounderFeedback());

        feedback.setClaim(claim);
        feedback.setFounder(founder);
        feedback.setPhotoMatches(dto.isPhotoMatches());
        feedback.setVisibleMarksConsistent(dto.isVisibleMarksConsistent());
        feedback.setDescriptionMatches(dto.isDescriptionMatches());
        feedback.setEvidenceConvincing(dto.isEvidenceConvincing());
        feedback.setRating(dto.getRating());
        feedback.setFounderComments(dto.getFounderComments());

        FounderFeedback savedFeedback = founderFeedbackRepository.save(feedback);
        claim.setFounderFeedback(savedFeedback);

        // Re-evaluate AI score with founder's feedback rating incorporated
        triggerAIEvaluation(claim);

        auditService.log(founder.getId(), founder.getEmail(), founder.getRole(), "FOUNDER_FEEDBACK_SUBMITTED", claim.getItem().getId(), claim.getId(), "Founder rating: " + dto.getRating() + "/10");
        if (claim.getClaimant() != null) {
            emailNotificationService.sendEmail(
                    claim.getClaimant().getEmail(),
                    "Founder Reviewed Your Claim (#" + claim.getId() + ")",
                    "Hello " + claim.getClaimant().getName() + ",\n\nThe founder has reviewed your evidence for '" + claim.getItem().getItemName() + "' (Rating: " + dto.getRating() + "/10).\nOur AI verification score has been updated and your claim is awaiting final Admin verification."
            );
        }

        return claim;
    }

    @Transactional
    public void triggerAIEvaluation(Claim claim) {
        List<PrivateClue> clues = privateClueRepository.findByItemId(claim.getItem().getId());
        FounderFeedback feedback = claim.getFounderFeedback();

        AIVerificationService.AIResult aiResult = aiVerificationService.evaluateClaim(claim, clues, feedback);

        claim.setAiScore(aiResult.getScore());
        claim.setClueMatchPercentage(aiResult.getClueMatchPercentage());
        claim.setAiRecommendation(aiResult.getRecommendation());
        claim.setAiEvaluatedAt(LocalDateTime.now());

        claimRepository.save(claim);
        auditService.log(null, "AI_SYSTEM", "SYSTEM", "AI_EVALUATION_COMPLETED", claim.getItem().getId(), claim.getId(), "AI Score: " + aiResult.getScore() + ", Recommendation: " + aiResult.getRecommendation());
    }

    @Transactional
    public Claim approveClaim(Long claimId, User admin, String decisionReason) {
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new IllegalArgumentException("Claim not found: " + claimId));

        claim.setStatus(ClaimStatus.APPROVED);
        claim.setReviewedBy(admin);
        claim.setReviewedAt(LocalDateTime.now());
        claim.setDecisionReason(decisionReason != null ? decisionReason : "Approved by administrator.");

        Claim approved = claimRepository.save(claim);

        Item item = claim.getItem();
        if (item != null) {
            item.setStatus(ItemStatus.UNDER_VERIFICATION);
            itemRepository.save(item);
        }

        auditService.log(admin.getId(), admin.getEmail(), admin.getRole(), "CLAIM_APPROVED", item.getId(), claim.getId(), decisionReason);
        if (claim.getClaimant() != null) {
            emailNotificationService.sendEmail(
                    claim.getClaimant().getEmail(),
                    "Ownership Claim APPROVED (#" + claim.getId() + ")",
                    "Hello " + claim.getClaimant().getName() + ",\n\nCongratulations! Your ownership claim for '" + item.getItemName() + "' has been APPROVED by the Admin.\nReason: " + approved.getDecisionReason() + "\n\nPlease coordinate with the Admin/Founder for physical handover."
            );
        }

        return approved;
    }

    @Transactional
    public Claim confirmHandover(Long claimId, User admin) {
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new IllegalArgumentException("Claim not found: " + claimId));

        if (claim.getStatus() != ClaimStatus.APPROVED) {
            throw new IllegalStateException("Handover can only be confirmed for approved claims.");
        }

        claim.setHandoverConfirmed(true);
        claim.setHandoverConfirmedAt(LocalDateTime.now());
        claimRepository.save(claim);

        Item item = claim.getItem();
        item.setStatus(ItemStatus.RETURNED);
        itemRepository.save(item);

        auditService.log(admin.getId(), admin.getEmail(), admin.getRole(), "HANDOVER_CONFIRMED", item.getId(), claim.getId(), "Item successfully returned to verified owner");
        if (claim.getClaimant() != null) {
            emailNotificationService.sendEmail(
                    claim.getClaimant().getEmail(),
                    "Item Handover Confirmed: " + item.getItemName(),
                    "Hello " + claim.getClaimant().getName() + ",\n\nPhysical handover of '" + item.getItemName() + "' has been confirmed and the item is now marked RETURNED."
            );
        }
        if (item.getReporter() != null) {
            emailNotificationService.sendEmail(
                    item.getReporter().getEmail(),
                    "Item Returned to Owner: " + item.getItemName(),
                    "Hello " + item.getReporter().getName() + ",\n\nThank you! The item '" + item.getItemName() + "' has been successfully handed over and marked RETURNED."
            );
        }

        return claim;
    }

    @Transactional
    public Claim rejectClaim(Long claimId, User admin, String decisionReason) {
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new IllegalArgumentException("Claim not found: " + claimId));

        claim.setStatus(ClaimStatus.REJECTED);
        claim.setReviewedBy(admin);
        claim.setReviewedAt(LocalDateTime.now());
        claim.setDecisionReason(decisionReason != null ? decisionReason : "Rejected by administrator.");

        Claim rejected = claimRepository.save(claim);

        Item item = claim.getItem();
        if (item != null) {
            item.setStatus(ItemStatus.AVAILABLE);
            itemRepository.save(item);
        }

        auditService.log(admin.getId(), admin.getEmail(), admin.getRole(), "CLAIM_REJECTED", item.getId(), claim.getId(), decisionReason);
        if (claim.getClaimant() != null) {
            emailNotificationService.sendEmail(
                    claim.getClaimant().getEmail(),
                    "Ownership Claim Rejected (#" + claim.getId() + ")",
                    "Hello " + claim.getClaimant().getName() + ",\n\nYour ownership claim for '" + item.getItemName() + "' was not approved.\nReason: " + rejected.getDecisionReason()
            );
        }

        return rejected;
    }

    @Transactional(readOnly = true)
    public List<Claim> getClaimsByClaimant(User claimant) {
        return claimRepository.findByClaimantOrderByCreatedAtDesc(claimant);
    }

    @Transactional(readOnly = true)
    public List<Claim> getClaimsForFounder(User founder) {
        return claimRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(c -> c.getItem() != null && c.getItem().getReporter() != null && c.getItem().getReporter().getId().equals(founder.getId()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Claim> getAllClaims() {
        return claimRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public Optional<Claim> getClaimById(Long id) {
        return claimRepository.findById(id);
    }
}

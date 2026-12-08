package com.lostfound.lostfound.repository;

import com.lostfound.lostfound.model.Claim;
import com.lostfound.lostfound.model.FounderFeedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FounderFeedbackRepository extends JpaRepository<FounderFeedback, Long> {
    Optional<FounderFeedback> findByClaim(Claim claim);
    Optional<FounderFeedback> findByClaimId(Long claimId);
}

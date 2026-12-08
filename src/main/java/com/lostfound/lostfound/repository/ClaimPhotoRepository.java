package com.lostfound.lostfound.repository;

import com.lostfound.lostfound.model.ClaimPhoto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClaimPhotoRepository extends JpaRepository<ClaimPhoto, Long> {
    List<ClaimPhoto> findByClaimId(Long claimId);
    Optional<ClaimPhoto> findByFileUrl(String fileUrl);
}

package com.lostfound.lostfound.repository;

import com.lostfound.lostfound.model.Report;
import com.lostfound.lostfound.model.ReportStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReportRepository extends JpaRepository<Report, Long> {
    List<Report> findByFounderIdOrderByCreatedAtDesc(String founderId);
    List<Report> findByStatusOrderByCreatedAtDesc(ReportStatus status);
    List<Report> findAllByOrderByCreatedAtDesc();
    long countByFounderId(String founderId);
    long countByStatus(ReportStatus status);
}

package com.lostfound.lostfound.repository;

import com.lostfound.lostfound.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByFounderId(String founderId);
    boolean existsByEmail(String email);
    long countByRole(String role);
}

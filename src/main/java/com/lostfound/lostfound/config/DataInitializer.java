package com.lostfound.lostfound.config;

import com.lostfound.lostfound.model.User;
import com.lostfound.lostfound.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    @Value("${app.admin.email:}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    @Value("${app.admin.name:System Administrator}")
    private String adminName;

    public DataInitializer(UserRepository userRepository,
                           PasswordEncoder passwordEncoder,
                           JdbcTemplate jdbcTemplate) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    @Transactional
    public void run(String... args) {
        // 0. Migrate legacy MySQL enum columns/values if upgrading from earlier schema
        try {
            jdbcTemplate.execute("ALTER TABLE items MODIFY COLUMN status VARCHAR(50) NOT NULL");
            jdbcTemplate.execute("UPDATE items SET status = 'AVAILABLE' WHERE status = 'OPEN'");
            jdbcTemplate.execute("UPDATE items SET status = 'CLAIM_SUBMITTED' WHERE status = 'CLAIM_PENDING'");
            jdbcTemplate.execute("ALTER TABLE claims MODIFY COLUMN status VARCHAR(50) NOT NULL");
            jdbcTemplate.execute("UPDATE users SET founder_id = CONCAT('FND-', 1000 + id) WHERE founder_id IS NULL OR founder_id = ''");
            jdbcTemplate.execute("UPDATE items i JOIN users u ON i.reporter_id = u.id SET i.founder_id = u.founder_id WHERE i.founder_id IS NULL OR i.founder_id = ''");
        } catch (Exception ignored) {
            // Safe to ignore if columns are already VARCHAR or tables are freshly created
        }
        if (adminEmail.isBlank() || adminPassword.isBlank()) {
            logger.warn("Admin bootstrap skipped: configure APP_ADMIN_EMAIL and APP_ADMIN_PASSWORD.");
            return;
        }

        String normalizedAdminEmail = adminEmail.trim().toLowerCase();
        userRepository.findByEmail(normalizedAdminEmail).orElseGet(() -> {
            User newAdmin = new User();
            newAdmin.setName(adminName);
            newAdmin.setEmail(normalizedAdminEmail);
            newAdmin.setPasswordHash(passwordEncoder.encode(adminPassword));
            newAdmin.setRole("ROLE_ADMIN");
            newAdmin.setFounderId("FND-ADMIN");
            return userRepository.save(newAdmin);
        });
    }
}

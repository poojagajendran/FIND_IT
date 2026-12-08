package com.lostfound.lostfound.config;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Date;

@Component
public class JwtTokenProvider {

    private static final Logger logger = LoggerFactory.getLogger(JwtTokenProvider.class);

    @Value("${app.jwt.secret:}")
    private String jwtSecret;

    @Value("${app.jwt.expiration-ms:86400000}")
    private long jwtExpirationInMs;

    private volatile SecretKey cachedSigningKey;

    private SecretKey getSigningKey() {
        SecretKey key = cachedSigningKey;
        if (key != null) {
            return key;
        }
        synchronized (this) {
            if (cachedSigningKey != null) {
                return cachedSigningKey;
            }
            if (jwtSecret == null || jwtSecret.isBlank()) {
                logger.warn("APP_JWT_SECRET is not set; using an ephemeral runtime signing key. Configure APP_JWT_SECRET for persistent sessions.");
                byte[] randomBytes = new byte[32];
                new SecureRandom().nextBytes(randomBytes);
                cachedSigningKey = Keys.hmacShaKeyFor(randomBytes);
                return cachedSigningKey;
            }
            try {
                byte[] keyBytes = Decoders.BASE64.decode(jwtSecret.trim());
                if (keyBytes.length >= 32) {
                    cachedSigningKey = Keys.hmacShaKeyFor(keyBytes);
                    return cachedSigningKey;
                }
            } catch (RuntimeException ignored) {
                // Fall back to SHA-256 hash for non-Base64 secrets (e.g., platform-generated strings)
            }
            try {
                byte[] digest = MessageDigest.getInstance("SHA-256")
                        .digest(jwtSecret.getBytes(StandardCharsets.UTF_8));
                cachedSigningKey = Keys.hmacShaKeyFor(digest);
                return cachedSigningKey;
            } catch (NoSuchAlgorithmException e) {
                throw new IllegalStateException("SHA-256 algorithm unavailable", e);
            }
        }
    }

    public String generateToken(Authentication authentication) {
        UserDetails userPrincipal = (UserDetails) authentication.getPrincipal();
        return generateTokenFromUsername(userPrincipal.getUsername());
    }

    public String generateTokenFromUsername(String email) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtExpirationInMs);

        return Jwts.builder()
                .subject(email)
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(getSigningKey())
                .compact();
    }

    public String getUsernameFromJwt(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.getSubject();
    }

    public boolean validateToken(String authToken) {
        try {
            Jwts.parser().verifyWith(getSigningKey()).build().parseSignedClaims(authToken);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }
}

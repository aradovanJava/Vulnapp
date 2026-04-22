package com.vulnapp.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import org.springframework.stereotype.Component;

import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Component
public class JwtUtil {

    // VULN: Hardcoded weak JWT secret (A02:2021 Cryptographic Failures)
    // VULN: Secret is short and dictionary-guessable
    private static final String SECRET_KEY = "secret123";

    // VULN: Very long expiration (24h), no token revocation mechanism
    private static final long EXPIRATION_MS = 86400000L;

    public String generateToken(String username, String role) {
        Map<String, Object> claims = new HashMap<>();
        // VULN: Role embedded in JWT without server-side validation
        claims.put("role", role);
        // VULN: Including sensitive info in JWT payload
        claims.put("admin", role.equals("ADMIN"));

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(username)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRATION_MS))
                // VULN: Using deprecated weak HS256 with short secret
                .signWith(SignatureAlgorithm.HS256, SECRET_KEY.getBytes())
                .compact();
    }

    public String extractUsername(String token) {
        return extractClaims(token).getSubject();
    }

    public String extractRole(String token) {
        return (String) extractClaims(token).get("role");
    }

    public boolean isTokenValid(String token) {
        try {
            extractClaims(token);
            return true;
        } catch (Exception e) {
            // VULN: Swallowing exceptions silently
            return false;
        }
    }

    private Claims extractClaims(String token) {
        // VULN: Using deprecated parsing method
        return Jwts.parser()
                .setSigningKey(SECRET_KEY.getBytes())
                .parseClaimsJws(token)
                .getBody();
    }
}

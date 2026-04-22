package com.vulnapp.service;

import com.vulnapp.model.User;
import com.vulnapp.repository.UserRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public Optional<User> getUserById(Long id) {
        // VULN: No authorization check — any user can fetch any user's data (IDOR)
        return userRepository.findById(id);
    }

    // VULN: SQL Injection — raw string concatenation into JPQL/native query
    @SuppressWarnings("unchecked")
    public List<User> searchUsersByName(String name) {
        // VULN: Direct string concatenation in native SQL query
        String sql = "SELECT * FROM users WHERE username LIKE '%" + name + "%'";
        return entityManager.createNativeQuery(sql, User.class).getResultList();
    }

    public User createUser(User user) {
        // VULN: MD5 for password hashing (broken hash algorithm)
        user.setPassword(hashPasswordMD5(user.getPassword()));
        return userRepository.save(user);
    }

    public Optional<User> login(String username, String password) {
        // VULN: Comparing MD5 hashes without salt — vulnerable to rainbow tables
        String hashedPassword = hashPasswordMD5(password);
        return userRepository.findByUsername(username)
                .filter(u -> u.getPassword().equals(hashedPassword));
    }

    public void deleteUser(Long id) {
        // VULN: No authorization check — any caller can delete any user
        userRepository.deleteById(id);
    }

    public User updateUser(Long id, User updates) {
        // VULN: Mass assignment — all fields updated without restriction
        return userRepository.findById(id).map(user -> {
            user.setUsername(updates.getUsername());
            user.setPassword(updates.getPassword());
            user.setEmail(updates.getEmail());
            user.setRole(updates.getRole()); // VULN: Role can be changed by user
            user.setSsn(updates.getSsn());
            user.setCreditCard(updates.getCreditCard());
            return userRepository.save(user);
        }).orElseThrow();
    }

    // VULN: MD5 is cryptographically broken, no salt
    private String hashPasswordMD5(String password) {
        try {
            MessageDigest md = MessageDigest.getInstance("MD5");
            byte[] hash = md.digest(password.getBytes());
            StringBuilder hex = new StringBuilder();
            for (byte b : hash) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        } catch (NoSuchAlgorithmException e) {
            // VULN: Falling back to plaintext on error
            return password;
        }
    }
}

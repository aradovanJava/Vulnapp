package com.vulnapp.config;

import com.vulnapp.model.Comment;
import com.vulnapp.model.Product;
import com.vulnapp.model.User;
import com.vulnapp.repository.CommentRepository;
import com.vulnapp.repository.ProductRepository;
import com.vulnapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.security.MessageDigest;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final CommentRepository commentRepository;

    @Override
    public void run(String... args) throws Exception {
        // Seed users — VULN: passwords stored as MD5, sensitive data in plaintext
        User admin = new User(null, "admin", md5("admin123"), "admin@vulnapp.com",
                "ADMIN", "123-45-6789", "4111111111111111", "123 Admin St", true);
        User alice = new User(null, "alice", md5("password"), "alice@example.com",
                "USER", "987-65-4321", "4222222222222222", "456 Alice Ave", true);
        User bob = new User(null, "bob", md5("bob123"), "bob@example.com",
                "USER", "111-22-3333", "4333333333333333", "789 Bob Blvd", true);
        User guest = new User(null, "guest", md5("guest"), "guest@example.com",
                "GUEST", null, null, null, true);

        userRepository.save(admin);
        userRepository.save(alice);
        userRepository.save(bob);
        userRepository.save(guest);

        // Seed products
        productRepository.save(new Product(null, "Laptop Pro", "High-performance laptop", 1299.99, "Electronics", 50));
        productRepository.save(new Product(null, "Wireless Mouse", "Ergonomic wireless mouse", 29.99, "Electronics", 200));
        productRepository.save(new Product(null, "Office Chair", "Comfortable office chair", 399.99, "Furniture", 30));
        productRepository.save(new Product(null, "Notebook Set", "Pack of 3 notebooks", 12.99, "Stationery", 500));
        productRepository.save(new Product(null, "Coffee Maker", "Automatic coffee machine", 89.99, "Appliances", 75));

        // Seed comments — includes a pre-seeded XSS payload
        commentRepository.save(new Comment(null, "alice", "Great product! Really love it.", null));
        commentRepository.save(new Comment(null, "bob", "Could be better, but decent.", null));
        // VULN: Pre-seeded stored XSS payload
        commentRepository.save(new Comment(null, "hacker",
                "<img src=x onerror=\"alert('XSS via stored comment')\">", null));
        commentRepository.save(new Comment(null, "user1", "Normal comment here.", null));
    }

    private String md5(String input) throws Exception {
        MessageDigest md = MessageDigest.getInstance("MD5");
        byte[] hash = md.digest(input.getBytes());
        StringBuilder hex = new StringBuilder();
        for (byte b : hash) hex.append(String.format("%02x", b));
        return hex.toString();
    }
}

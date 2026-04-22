package com.vulnapp.controller;

import com.vulnapp.model.User;
import com.vulnapp.security.JwtUtil;
import com.vulnapp.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final JwtUtil jwtUtil;

    // VULN: Returns ALL users including passwords, SSNs, credit cards (A02)
    @GetMapping
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    // VULN: IDOR — no auth check, any user can access any user's data by ID
    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        return userService.getUserById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // VULN: SQL Injection via unsanitized `name` parameter
    @GetMapping("/search")
    public List<User> searchUsers(@RequestParam String name) {
        return userService.searchUsersByName(name);
    }

    // VULN: No input validation, returns JWT with role embedded
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String username = credentials.get("username");
        String password = credentials.get("password");

        return userService.login(username, password)
                .map(user -> {
                    String token = jwtUtil.generateToken(user.getUsername(), user.getRole());
                    // VULN: Returns password and sensitive fields in login response
                    return ResponseEntity.ok(Map.of(
                            "token", token,
                            "user", user,   // includes password, SSN, creditCard
                            "message", "Login successful"
                    ));
                })
                .orElse(ResponseEntity.status(401).body(Map.of(
                        // VULN: Verbose error reveals whether username exists
                        "error", "Invalid credentials for user: " + username
                )));
    }

    // VULN: No auth required to register, role can be set to ADMIN
    @PostMapping("/register")
    public ResponseEntity<User> register(@RequestBody User user) {
        User saved = userService.createUser(user);
        return ResponseEntity.ok(saved);
    }

    // VULN: No auth check to delete arbitrary users
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    // VULN: Mass assignment + no auth + role escalation possible
    @PutMapping("/{id}")
    public ResponseEntity<User> updateUser(@PathVariable Long id, @RequestBody User updates) {
        return ResponseEntity.ok(userService.updateUser(id, updates));
    }
}

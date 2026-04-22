package com.vulnapp.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@RestController
@RequestMapping("/api/files")
public class FileController {

    // VULN: Path traversal — filename not sanitized
    // Exploit: GET /api/files/read?filename=../../etc/passwd
    // Exploit: GET /api/files/read?filename=../application.properties
    @GetMapping("/read")
    public ResponseEntity<String> readFile(@RequestParam String filename) {
        try {
            // VULN: Direct path construction without canonicalization or validation
            Path filePath = Paths.get("/tmp/uploads/", filename);
            System.out.println( "Reading file: " + filePath.toAbsolutePath());
            String content = Files.readString(filePath);
            return ResponseEntity.ok(content);
        } catch (IOException e) {
            // VULN: Verbose error exposes file system structure
            return ResponseEntity.badRequest().body("Error reading file: " + e.getMessage());
        }
    }

    // VULN: Unrestricted file upload — no type, size, or content validation
    @PostMapping("/upload")
    public ResponseEntity<String> uploadFile(@RequestParam("file") MultipartFile file) {
        try {
            // VULN: Original filename used without sanitization (path injection)
            String filename = file.getOriginalFilename();
            Path uploadPath = Paths.get("/tmp/uploads/", filename);
            Files.createDirectories(uploadPath.getParent());
            file.transferTo(uploadPath.toFile());
            // VULN: Confirms exact storage location to attacker
            return ResponseEntity.ok("File uploaded to: " + uploadPath.toAbsolutePath());
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body("Upload failed: " + e.getMessage());
        }
    }

    // VULN: Directory listing — exposes all uploaded files
    @GetMapping("/list")
    public ResponseEntity<?> listFiles() {
        File dir = new File("/tmp/uploads/");
        if (!dir.exists()) dir.mkdirs();
        String[] files = dir.list();
        return ResponseEntity.ok(files != null ? files : new String[]{});
    }
}

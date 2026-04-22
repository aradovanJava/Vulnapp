package com.vulnapp.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletResponse;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.IOException;

@RestController
@RequestMapping("/api")
public class RedirectController {

    // VULN: Open Redirect — URL parameter not validated
    // Exploit: GET /api/redirect?url=http://evil.com
    @GetMapping("/redirect")
    public void redirect(@RequestParam String url, HttpServletResponse response) throws IOException {
        // VULN: No whitelist check on url parameter
        response.sendRedirect(url);
    }

    // VULN: Command Injection — user input passed directly to shell
    // Exploit: GET /api/ping?host=localhost;cat /etc/passwd
    // Exploit: GET /api/ping?host=localhost && whoami
    @GetMapping("/ping")
    public ResponseEntity<String> ping(@RequestParam String host) {
        try {
            // VULN: Direct shell command construction with user input
            Runtime runtime = Runtime.getRuntime();
            Process process = runtime.exec("ping -c 1 " + host);

            BufferedReader reader = new BufferedReader(
                    new InputStreamReader(process.getInputStream()));
            StringBuilder output = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                output.append(line).append("\n");
            }
            return ResponseEntity.ok(output.toString());
        } catch (IOException e) {
            return ResponseEntity.badRequest().body("Ping failed: " + e.getMessage());
        }
    }

    // VULN: Server-Side Template Injection vector (reflected input in response)
    // VULN: Also reflects user input without encoding → Reflected XSS
    @GetMapping("/greet")
    public ResponseEntity<String> greet(@RequestParam String name) {
        // VULN: Unsanitized user input reflected directly in HTML response
        String html = "<html><body><h1>Hello, " + name + "!</h1></body></html>";
        return ResponseEntity.ok()
                .header("Content-Type", "text/html")
                .body(html);
    }
}

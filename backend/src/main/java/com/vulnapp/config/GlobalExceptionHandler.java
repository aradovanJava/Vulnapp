package com.vulnapp.config;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // VULN: Full stack trace returned in API response (A05: Security Misconfiguration)
    // Exposes internal class names, file paths, library versions
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleAll(Exception ex) {
        StringWriter sw = new StringWriter();
        ex.printStackTrace(new PrintWriter(sw));

        return ResponseEntity.internalServerError().body(Map.of(
                "error", ex.getMessage(),
                "type", ex.getClass().getName(),
                // VULN: Full stack trace in response
                "stackTrace", sw.toString(),
                "cause", ex.getCause() != null ? ex.getCause().getMessage() : "none"
        ));
    }
}

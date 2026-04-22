package com.vulnapp.controller;

import com.vulnapp.model.Comment;
import com.vulnapp.repository.CommentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentRepository commentRepository;

    // VULN: Returns raw HTML content without sanitization → Stored XSS
    // Inject: {"content": "<script>alert(document.cookie)</script>"}
    @GetMapping
    public List<Comment> getAll() {
        return commentRepository.findAll();
    }

    // VULN: Saves raw HTML/JS without any sanitization (Stored XSS)
    // VULN: No authentication required to post comments
    // VULN: No input length validation
    @PostMapping
    public Comment create(@RequestBody Comment comment) {
        // No sanitization of comment.getContent() — raw HTML stored
        return commentRepository.save(comment);
    }

    @DeleteMapping("/{id}")
    // VULN: No auth check — anyone can delete any comment
    public void delete(@PathVariable Long id) {
        commentRepository.deleteById(id);
    }
}

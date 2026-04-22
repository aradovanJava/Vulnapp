package com.vulnapp.controller;

import com.vulnapp.model.Product;
import com.vulnapp.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductRepository productRepository;

    @GetMapping
    public List<Product> getAll() {
        return productRepository.findAll();
    }

    @GetMapping("/{id}")
    public Product getById(@PathVariable Long id) {
        // VULN: No error handling — exposes JPA exception details
        return productRepository.findById(id).orElseThrow();
    }

    // VULN: No authentication required to create/modify products
    @PostMapping
    public Product create(@RequestBody Product product) {
        return productRepository.save(product);
    }

    @PutMapping("/{id}")
    public Product update(@PathVariable Long id, @RequestBody Product updates) {
        // VULN: Mass assignment — all fields blindly updated
        updates.setId(id);
        return productRepository.save(updates);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        // VULN: No authorization check
        productRepository.deleteById(id);
    }
}

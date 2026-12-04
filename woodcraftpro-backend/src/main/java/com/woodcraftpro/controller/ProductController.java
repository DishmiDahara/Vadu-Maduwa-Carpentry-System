package com.woodcraftpro.controller;

import com.woodcraftpro.model.Category;
import com.woodcraftpro.model.Product;
import com.woodcraftpro.repository.CategoryRepository;
import com.woodcraftpro.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @GetMapping
    public List<Product> getAllProducts(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String search) {
        List<Product> results;
        if (categoryId != null) {
            results = productRepository.findByCategoryId(categoryId);
        } else if (search != null && !search.trim().isEmpty()) {
            results = productRepository.findByProductNameContainingIgnoreCase(search.trim());
        } else {
            results = productRepository.findAll();
        }
        results.sort(Comparator
                .comparing((Product p) -> Boolean.TRUE.equals(p.getFeatured()) ? 0 : 1)
                .thenComparing(p -> p.getDisplayOrder() != null ? p.getDisplayOrder() : 0)
                .thenComparing(Product::getId, Comparator.reverseOrder()));
        return results;
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable Long id) {
        return productRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createProduct(@RequestBody Product product) {
        if (product.getProductName() == null || product.getProductName().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Product name is required"));
        }
        Optional<Category> cat = resolveCategory(product);
        if (cat.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Valid category is required"));
        }
        product.setId(null);
        product.setCategory(cat.get());
        product.setBasePrice(null);
        return ResponseEntity.ok(productRepository.save(product));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateProduct(@PathVariable Long id, @RequestBody Product productDetails) {
        return productRepository.findById(id).map(product -> {
            if (productDetails.getProductName() != null) product.setProductName(productDetails.getProductName().trim());
            if (productDetails.getDescription() != null) product.setDescription(productDetails.getDescription());
            if (productDetails.getImageUrl() != null) product.setImageUrl(productDetails.getImageUrl());
            if (productDetails.getAdditionalImagesJson() != null) product.setAdditionalImagesJson(productDetails.getAdditionalImagesJson());
            if (productDetails.getAvailable() != null) product.setAvailable(productDetails.getAvailable());
            if (productDetails.getFeatured() != null) product.setFeatured(productDetails.getFeatured());
            if (productDetails.getDisplayOrder() != null) product.setDisplayOrder(productDetails.getDisplayOrder());

            resolveCategory(productDetails).ifPresent(product::setCategory);
            return ResponseEntity.ok(productRepository.save(product));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/duplicate")
    public ResponseEntity<?> duplicateProduct(@PathVariable Long id) {
        return productRepository.findById(id).map(source -> {
            Product copy = Product.builder()
                    .category(source.getCategory())
                    .productName(source.getProductName() + " (Copy)")
                    .description(source.getDescription())
                    .imageUrl(source.getImageUrl())
                    .additionalImagesJson(source.getAdditionalImagesJson())
                    .available(source.getAvailable())
                    .featured(false)
                    .displayOrder(source.getDisplayOrder() != null ? source.getDisplayOrder() + 1 : 0)
                    .build();
            return ResponseEntity.ok(productRepository.save(copy));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        if (productRepository.existsById(id)) {
            productRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }

    private Optional<Category> resolveCategory(Product product) {
        Long catId = product.getCategoryId();
        if (catId == null && product.getCategory() != null) {
            catId = product.getCategory().getId();
        }
        if (catId != null) {
            return categoryRepository.findById(catId);
        }
        return categoryRepository.findAll().stream().findFirst();
    }
}

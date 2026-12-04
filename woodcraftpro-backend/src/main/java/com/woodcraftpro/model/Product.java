package com.woodcraftpro.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Column(name = "product_name", nullable = false, length = 150)
    private String productName;

    @Column(columnDefinition = "TEXT")
    private String description;

    // Dormant pricing field: intentionally unused and excluded from JSON API
    @JsonIgnore
    @Column(name = "base_price", precision = 10, scale = 2)
    private BigDecimal basePrice;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(name = "additional_images_json", columnDefinition = "TEXT")
    private String additionalImagesJson;

    @Builder.Default
    private Boolean available = true;

    @Builder.Default
    private Boolean featured = false;

    @Column(name = "display_order")
    @Builder.Default
    private Integer displayOrder = 0;

    @Column(name = "created_at")
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Transient
    private Long categoryIdInput;

    @Transient
    @JsonProperty("categoryId")
    public Long getCategoryId() {
        if (category != null) return category.getId();
        return categoryIdInput;
    }

    @Transient
    @JsonProperty("categoryId")
    public void setCategoryId(Long categoryId) {
        this.categoryIdInput = categoryId;
    }

    @PrePersist
    public void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        if (available == null) available = true;
        if (featured == null) featured = false;
        if (displayOrder == null) displayOrder = 0;
    }
}

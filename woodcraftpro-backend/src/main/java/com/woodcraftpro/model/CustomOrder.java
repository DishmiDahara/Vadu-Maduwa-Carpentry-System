package com.woodcraftpro.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "custom_orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "order_number", nullable = false, unique = true, length = 40)
    private String orderNumber;

    // Customer details
    @Column(name = "customer_name", nullable = false, length = 120)
    private String customerName;

    @Column(name = "customer_phone", nullable = false, length = 30)
    private String customerPhone;

    @Column(name = "normalized_phone", length = 30)
    private String normalizedPhone;

    @Column(name = "customer_email", length = 120)
    private String customerEmail;

    @Column(name = "customer_district", length = 80)
    private String customerDistrict;

    @Column(name = "customer_address", columnDefinition = "TEXT")
    private String customerAddress;

    // Product & customization specs (NO pricing fields)
    @Column(name = "furniture_type", nullable = false, length = 150)
    private String furnitureType;

    @Column(name = "design_title", length = 200)
    private String designTitle;

    @Column(name = "design_image", length = 500)
    private String designImage;

    @Column(name = "is_uploaded_design")
    @Builder.Default
    private Boolean isUploadedDesign = false;

    @Column(name = "wood_type", length = 120)
    private String woodType;

    @Column(name = "finish", length = 120)
    private String finish;

    // Customer-supplied dimensions
    @Column(name = "length_cm")
    private Double lengthCm;

    @Column(name = "width_cm")
    private Double widthCm;

    @Column(name = "thickness_cm")
    private Double thicknessCm;

    @Column(name = "dimensions", length = 150)
    private String dimensions;

    @Column(name = "quantity")
    @Builder.Default
    private Integer quantity = 1;

    // Workshop-verified measurements (separate from customer input)
    @Column(name = "verified_length_cm")
    private Double verifiedLengthCm;

    @Column(name = "verified_width_cm")
    private Double verifiedWidthCm;

    @Column(name = "verified_thickness_cm")
    private Double verifiedThicknessCm;

    @Column(name = "measurement_notes", columnDefinition = "TEXT")
    private String measurementNotes;

    // Scheduling, assignment & source
    @Column(name = "preferred_completion_date")
    private LocalDate preferredCompletionDate;

    @Column(name = "expected_completion_date")
    private LocalDate expectedCompletionDate;

    @Column(name = "site_visit_date")
    private LocalDate siteVisitDate;

    @Column(name = "delivery_date")
    private LocalDate deliveryDate;

    @Column(name = "priority", length = 20)
    @Builder.Default
    private String priority = "NORMAL"; // LOW, NORMAL, HIGH, URGENT

    @Column(name = "assigned_carpenter", length = 120)
    private String assignedCarpenter;

    @Column(name = "order_source", length = 30)
    @Builder.Default
    private String orderSource = "WEBSITE"; // WEBSITE, WHATSAPP, PHONE, WALK_IN, INQUIRY

    // Status pipeline
    @Column(name = "status", nullable = false, length = 40)
    @Builder.Default
    private String status = "NEW";

    @Column(name = "status_reason", columnDefinition = "TEXT")
    private String statusReason;

    @Column(name = "order_description", columnDefinition = "TEXT")
    private String orderDescription;

    @Column(name = "archived")
    @Builder.Default
    private Boolean archived = false;

    @Column(name = "archived_at")
    private LocalDateTime archivedAt;

    @Column(name = "created_at", nullable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("changedAt DESC")
    @Builder.Default
    private List<OrderStatusHistory> statusHistory = new ArrayList<>();

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("createdAt DESC")
    @Builder.Default
    private List<OrderNote> notes = new ArrayList<>();

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("uploadedAt DESC")
    @Builder.Default
    private List<OrderAttachment> attachments = new ArrayList<>();

    @PrePersist
    public void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (status == null || status.isBlank()) status = "NEW";
        if (priority == null || priority.isBlank()) priority = "NORMAL";
        if (orderSource == null || orderSource.isBlank()) orderSource = "WEBSITE";
        if (quantity == null || quantity < 1) quantity = 1;
        if (archived == null) archived = false;
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}

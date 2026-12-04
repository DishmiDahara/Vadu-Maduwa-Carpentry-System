package com.woodcraftpro.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "workshop_settings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WorkshopSettings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "workshop_name", nullable = false, length = 200)
    private String workshopName;

    @Column(length = 255)
    private String tagline;

    @Column(length = 40)
    private String phone;

    @Column(name = "office_phone", length = 40)
    private String officePhone;

    @Column(length = 40)
    private String whatsapp;

    @Column(length = 120)
    private String email;

    @Column(columnDefinition = "TEXT")
    private String address;

    @Column(name = "maps_url", length = 500)
    private String mapsUrl;

    @Column(name = "opening_hours", length = 150)
    private String openingHours;

    @Column(name = "sunday_note", length = 100)
    private String sundayNote;

    @Column(name = "lead_carpenter", length = 150)
    private String leadCarpenter;

    @Column(name = "carpenters_json", columnDefinition = "TEXT")
    private String carpentersJson;

    @Column(name = "whatsapp_templates_json", columnDefinition = "TEXT")
    private String whatsappTemplatesJson;

    @Column(name = "updated_at")
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PrePersist
    @PreUpdate
    public void onSave() {
        updatedAt = LocalDateTime.now();
    }
}

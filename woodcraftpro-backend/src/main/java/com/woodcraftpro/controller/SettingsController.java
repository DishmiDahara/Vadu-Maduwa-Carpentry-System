package com.woodcraftpro.controller;

import com.woodcraftpro.model.WorkshopSettings;
import com.woodcraftpro.repository.WorkshopSettingsRepository;
import com.woodcraftpro.util.PhoneUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    @Autowired
    private WorkshopSettingsRepository settingsRepository;

    @GetMapping("/public")
    public ResponseEntity<Map<String, Object>> getPublicSettings() {
        WorkshopSettings s = getOrCreate();
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("workshopName", s.getWorkshopName());
        out.put("tagline", s.getTagline());
        out.put("phone", s.getPhone());
        out.put("officePhone", s.getOfficePhone());
        out.put("whatsapp", s.getWhatsapp());
        out.put("email", s.getEmail());
        out.put("address", s.getAddress());
        out.put("mapsUrl", s.getMapsUrl());
        out.put("openingHours", s.getOpeningHours());
        out.put("sundayNote", s.getSundayNote());
        out.put("leadCarpenter", s.getLeadCarpenter());
        return ResponseEntity.ok(out);
    }

    @GetMapping
    public ResponseEntity<WorkshopSettings> getSettings() {
        return ResponseEntity.ok(getOrCreate());
    }

    @PutMapping
    public ResponseEntity<WorkshopSettings> updateSettings(@RequestBody WorkshopSettings incoming) {
        WorkshopSettings s = getOrCreate();
        if (incoming.getWorkshopName() != null) s.setWorkshopName(incoming.getWorkshopName().trim());
        if (incoming.getTagline() != null) s.setTagline(incoming.getTagline().trim());
        if (incoming.getPhone() != null) s.setPhone(incoming.getPhone().trim());
        if (incoming.getOfficePhone() != null) s.setOfficePhone(incoming.getOfficePhone().trim());
        if (incoming.getWhatsapp() != null) {
            String normalized = PhoneUtil.normalizeSriLankaPhone(incoming.getWhatsapp());
            s.setWhatsapp(normalized.isEmpty() ? incoming.getWhatsapp().trim() : normalized);
        }
        if (incoming.getEmail() != null) s.setEmail(incoming.getEmail().trim());
        if (incoming.getAddress() != null) s.setAddress(incoming.getAddress().trim());
        if (incoming.getMapsUrl() != null) s.setMapsUrl(incoming.getMapsUrl().trim());
        if (incoming.getOpeningHours() != null) s.setOpeningHours(incoming.getOpeningHours().trim());
        if (incoming.getSundayNote() != null) s.setSundayNote(incoming.getSundayNote().trim());
        if (incoming.getLeadCarpenter() != null) s.setLeadCarpenter(incoming.getLeadCarpenter().trim());
        if (incoming.getCarpentersJson() != null) s.setCarpentersJson(incoming.getCarpentersJson());
        if (incoming.getWhatsappTemplatesJson() != null) s.setWhatsappTemplatesJson(incoming.getWhatsappTemplatesJson());
        return ResponseEntity.ok(settingsRepository.save(s));
    }

    private WorkshopSettings getOrCreate() {
        List<WorkshopSettings> list = settingsRepository.findAll();
        if (!list.isEmpty()) return list.get(0);
        return settingsRepository.save(WorkshopSettings.builder()
                .workshopName("වඩු මඩුව (Wadu Maduwa Carpentry Workshop)")
                .tagline("Master Carpentry & Architectural Woodwork Since 1996")
                .phone("077 376 9849")
                .officePhone("034 228 5162")
                .whatsapp("94773769849")
                .email("info@wadumaduwa.lk")
                .address("Rendapala, Dodangoda, Kalutara, Sri Lanka")
                .mapsUrl("https://maps.app.goo.gl/yzoz7pPtRuo15tSK6")
                .openingHours("Mon - Sat : 8:00 AM - 6:00 PM")
                .sundayNote("Sunday : Closed")
                .leadCarpenter("Dhara Gajanayaka (Master Carpenter)")
                .carpentersJson("[\"Dhara Gajanayaka\",\"Somadasa Silva\",\"Nimal Bandara\",\"Ruwan Perera\"]")
                .build());
    }
}

package com.woodcraftpro.controller;

import com.woodcraftpro.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "*")
public class DashboardController {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private InquiryRepository inquiryRepository;

    @Autowired
    private GalleryRepository galleryRepository;

    @GetMapping("/stats")
    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();

        long totalProducts = productRepository.count();
        long totalInquiries = inquiryRepository.count();
        long newInquiries = inquiryRepository.findByStatus("NEW").size();
        long totalGallery = galleryRepository.count();

        stats.put("totalProducts", totalProducts);
        stats.put("totalInquiries", totalInquiries);
        stats.put("newInquiries", newInquiries);
        stats.put("totalGallery", totalGallery);

        return stats;
    }
}

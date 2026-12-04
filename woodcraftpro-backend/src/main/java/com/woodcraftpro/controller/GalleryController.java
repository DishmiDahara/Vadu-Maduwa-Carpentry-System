package com.woodcraftpro.controller;

import com.woodcraftpro.model.Gallery;
import com.woodcraftpro.repository.GalleryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/gallery")
public class GalleryController {

    @Autowired
    private GalleryRepository galleryRepository;

    @GetMapping
    public List<Gallery> getAllGalleryItems(@RequestParam(required = false) String category) {
        if (category != null && !category.trim().isEmpty() && !"ALL".equalsIgnoreCase(category)) {
            return galleryRepository.findByCategoryIgnoreCase(category);
        }
        return galleryRepository.findAll();
    }

    @PostMapping
    public Gallery createGalleryItem(@RequestBody Gallery gallery) {
        if (gallery.getCompletedDate() == null) {
            gallery.setCompletedDate(LocalDate.now());
        }
        return galleryRepository.save(gallery);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Gallery> updateGalleryItem(@PathVariable Long id, @RequestBody Gallery details) {
        return galleryRepository.findById(id).map(item -> {
            if (details.getTitle() != null) item.setTitle(details.getTitle().trim());
            if (details.getDescription() != null) item.setDescription(details.getDescription().trim());
            if (details.getCategory() != null) item.setCategory(details.getCategory().trim());
            if (details.getImageUrl() != null) item.setImageUrl(details.getImageUrl().trim());
            if (details.getCompletedDate() != null) item.setCompletedDate(details.getCompletedDate());
            return ResponseEntity.ok(galleryRepository.save(item));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGalleryItem(@PathVariable Long id) {
        if (galleryRepository.existsById(id)) {
            galleryRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}

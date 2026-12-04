package com.woodcraftpro.controller;

import com.woodcraftpro.model.Feedback;
import com.woodcraftpro.repository.FeedbackRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {

    @Autowired
    private FeedbackRepository feedbackRepository;

    @GetMapping("/public")
    public List<Feedback> getPublicFeedback() {
        return feedbackRepository.findByStatusOrderByCreatedAtDesc("APPROVED");
    }

    @GetMapping
    public List<Feedback> getAllFeedback(@RequestParam(required = false) String status) {
        if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
            return feedbackRepository.findByStatusOrderByCreatedAtDesc(status.toUpperCase());
        }
        return feedbackRepository.findAllByOrderByCreatedAtDesc();
    }

    @PostMapping
    public ResponseEntity<?> submitFeedback(@RequestBody Feedback feedback) {
        if (feedback.getCustomerName() == null || feedback.getCustomerName().isBlank()
                || feedback.getComment() == null || feedback.getComment().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Name and comment are required"));
        }
        feedback.setId(null);
        feedback.setCustomerName(feedback.getCustomerName().trim());
        feedback.setLocation(feedback.getLocation() != null && !feedback.getLocation().isBlank()
                ? feedback.getLocation().trim() : "Sri Lanka");
        feedback.setComment(feedback.getComment().trim());
        feedback.setStatus("PENDING");
        feedback.setVerified(false);
        return ResponseEntity.ok(feedbackRepository.save(feedback));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        String status = body.get("status") != null ? body.get("status").toString().toUpperCase() : null;
        Boolean verified = body.get("verified") instanceof Boolean ? (Boolean) body.get("verified") : null;
        return feedbackRepository.findById(id).map(fb -> {
            if (status != null && (status.equals("APPROVED") || status.equals("HIDDEN") || status.equals("PENDING"))) {
                fb.setStatus(status);
                if ("APPROVED".equals(status) && verified == null) {
                    fb.setVerified(true);
                }
            }
            if (verified != null) {
                fb.setVerified(verified);
            }
            return ResponseEntity.ok(feedbackRepository.save(fb));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFeedback(@PathVariable Long id) {
        if (feedbackRepository.existsById(id)) {
            feedbackRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}

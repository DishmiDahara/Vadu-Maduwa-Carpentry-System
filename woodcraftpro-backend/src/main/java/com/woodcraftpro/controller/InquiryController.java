package com.woodcraftpro.controller;

import com.woodcraftpro.model.CustomOrder;
import com.woodcraftpro.model.Inquiry;
import com.woodcraftpro.model.OrderStatusHistory;
import com.woodcraftpro.repository.CustomOrderRepository;
import com.woodcraftpro.repository.InquiryRepository;
import com.woodcraftpro.util.PhoneUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/inquiries")
public class InquiryController {

    @Autowired
    private InquiryRepository inquiryRepository;

    @Autowired
    private CustomOrderRepository orderRepository;

    @Autowired
    private CustomOrderController customOrderController;

    @GetMapping
    public List<Inquiry> getAllInquiries(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String fromDate,
            @RequestParam(required = false) String toDate
    ) {
        List<Inquiry> all = inquiryRepository.findAll();
        String q = search != null ? search.trim().toLowerCase() : "";
        LocalDate from = parseDate(fromDate);
        LocalDate to = parseDate(toDate);

        return all.stream()
                .filter(inq -> {
                    if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
                        if (!status.equalsIgnoreCase(inq.getStatus())) return false;
                    }
                    if (from != null && inq.getCreatedAt() != null && inq.getCreatedAt().toLocalDate().isBefore(from)) {
                        return false;
                    }
                    if (to != null && inq.getCreatedAt() != null && inq.getCreatedAt().toLocalDate().isAfter(to)) {
                        return false;
                    }
                    if (!q.isEmpty()) {
                        boolean match = contains(inq.getCustomerName(), q)
                                || contains(inq.getCustomerPhone(), q)
                                || contains(inq.getCustomerEmail(), q)
                                || contains(inq.getMessage(), q)
                                || contains(inq.getProductInterest(), q);
                        if (!match) return false;
                    }
                    return true;
                })
                .sorted(Comparator.comparing(Inquiry::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .collect(Collectors.toList());
    }

    @PostMapping
    public ResponseEntity<?> createInquiry(@RequestBody Inquiry inquiry) {
        if (inquiry.getCustomerName() == null || inquiry.getCustomerName().isBlank()
                || inquiry.getCustomerPhone() == null || inquiry.getCustomerPhone().isBlank()
                || inquiry.getMessage() == null || inquiry.getMessage().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Name, phone, and message are required"));
        }
        inquiry.setId(null);
        inquiry.setCustomerName(inquiry.getCustomerName().trim());
        inquiry.setCustomerPhone(inquiry.getCustomerPhone().trim());
        inquiry.setNormalizedPhone(PhoneUtil.normalizeSriLankaPhone(inquiry.getCustomerPhone()));
        inquiry.setStatus("NEW");
        inquiry.setCreatedAt(LocalDateTime.now());
        return ResponseEntity.ok(inquiryRepository.save(inquiry));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Inquiry> updateInquiry(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return inquiryRepository.findById(id).map(inquiry -> {
            if (body.containsKey("status") && body.get("status") != null) {
                inquiry.setStatus(normalizeStatus(body.get("status")));
            }
            if (body.containsKey("internalNotes")) {
                inquiry.setInternalNotes(body.get("internalNotes"));
            }
            return ResponseEntity.ok(inquiryRepository.save(inquiry));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Inquiry> updateInquiryStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String newStatus = body.get("status");
        return inquiryRepository.findById(id).map(inquiry -> {
            if (newStatus != null) {
                inquiry.setStatus(normalizeStatus(newStatus));
            }
            if (body.containsKey("internalNotes")) {
                inquiry.setInternalNotes(body.get("internalNotes"));
            }
            return ResponseEntity.ok(inquiryRepository.save(inquiry));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/convert-to-order")
    @Transactional
    public ResponseEntity<?> convertToOrder(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> overrides,
            Authentication authentication
    ) {
        return inquiryRepository.findById(id).map(inq -> {
            String actor = authentication != null ? authentication.getName() : "admin";
            String furnitureType = (overrides != null && overrides.get("furnitureType") != null && !overrides.get("furnitureType").isBlank())
                    ? overrides.get("furnitureType")
                    : (inq.getProductInterest() != null && !inq.getProductInterest().isBlank() ? inq.getProductInterest() : "Custom Wooden Furniture");

            CustomOrder order = CustomOrder.builder()
                    .orderNumber(customOrderController.generateSequentialOrderNumber())
                    .customerName(inq.getCustomerName())
                    .customerPhone(inq.getCustomerPhone())
                    .normalizedPhone(PhoneUtil.normalizeSriLankaPhone(inq.getCustomerPhone()))
                    .customerEmail(inq.getCustomerEmail())
                    .furnitureType(furnitureType)
                    .designTitle(furnitureType)
                    .woodType(overrides != null && overrides.get("woodType") != null ? overrides.get("woodType") : "Teak Wood (තේක්ක)")
                    .finish(overrides != null && overrides.get("finish") != null ? overrides.get("finish") : "Natural PU Polish")
                    .dimensions("To be measured")
                    .quantity(1)
                    .priority("NORMAL")
                    .orderSource("INQUIRY")
                    .status("NEW")
                    .orderDescription(inq.getMessage())
                    .archived(false)
                    .build();

            order.getStatusHistory().add(OrderStatusHistory.builder()
                    .order(order)
                    .fromStatus(null)
                    .toStatus("NEW")
                    .reason("Converted from Inquiry #" + inq.getId())
                    .changedBy(actor)
                    .changedAt(LocalDateTime.now())
                    .build());

            CustomOrder savedOrder = orderRepository.save(order);
            inq.setConvertedOrderId(savedOrder.getId());
            inq.setStatus("COMPLETED");
            inquiryRepository.save(inq);

            return ResponseEntity.ok(Map.of(
                    "orderId", savedOrder.getId(),
                    "orderNumber", savedOrder.getOrderNumber(),
                    "inquiry", inq
            ));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteInquiry(@PathVariable Long id) {
        if (inquiryRepository.existsById(id)) {
            inquiryRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }

    private String normalizeStatus(String status) {
        String s = status.trim().toUpperCase();
        if ("RESOLVED".equals(s)) return "COMPLETED";
        if ("NEW".equals(s) || "CONTACTED".equals(s) || "COMPLETED".equals(s)) return s;
        return "NEW";
    }

    private boolean contains(String s, String q) {
        return s != null && s.toLowerCase().contains(q);
    }

    private LocalDate parseDate(String s) {
        if (s == null || s.isBlank()) return null;
        try {
            return LocalDate.parse(s.trim());
        } catch (Exception e) {
            return null;
        }
    }
}

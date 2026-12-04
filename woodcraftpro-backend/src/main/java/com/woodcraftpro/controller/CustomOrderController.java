package com.woodcraftpro.controller;

import com.woodcraftpro.model.CustomOrder;
import com.woodcraftpro.model.OrderAttachment;
import com.woodcraftpro.model.OrderNote;
import com.woodcraftpro.model.OrderStatusHistory;
import com.woodcraftpro.repository.CustomOrderRepository;
import com.woodcraftpro.repository.OrderAttachmentRepository;
import com.woodcraftpro.repository.OrderNoteRepository;
import com.woodcraftpro.util.PhoneUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/custom-orders")
public class CustomOrderController {

    private static final Set<String> VALID_STATUSES = Set.of(
            "NEW", "UNDER_REVIEW", "SITE_VISIT_SCHEDULED", "CONFIRMED",
            "IN_PRODUCTION", "FINISHING", "READY_FOR_DELIVERY", "COMPLETED",
            "ON_HOLD", "CANCELLED"
    );

    private static final Set<String> REASON_REQUIRED_STATUSES = Set.of("ON_HOLD", "CANCELLED");

    @Autowired
    private CustomOrderRepository orderRepository;

    @Autowired
    private OrderNoteRepository noteRepository;

    @Autowired
    private OrderAttachmentRepository attachmentRepository;

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> listOrders(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String woodType,
            @RequestParam(required = false) String furnitureType,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String orderSource,
            @RequestParam(required = false) Boolean overdue,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String fromDate,
            @RequestParam(required = false) String toDate,
            @RequestParam(defaultValue = "false") boolean archived,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "100") int size
    ) {
        List<CustomOrder> all = archived
                ? orderRepository.findByArchivedTrueOrderByArchivedAtDesc()
                : orderRepository.findByArchivedFalseOrderByCreatedAtDesc();

        LocalDate today = LocalDate.now();
        LocalDate from = parseDate(fromDate);
        LocalDate to = parseDate(toDate);
        String q = search != null ? search.trim().toLowerCase() : "";

        List<CustomOrder> filtered = all.stream().filter(o -> {
            if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
                if (!status.equalsIgnoreCase(o.getStatus())) return false;
            }
            if (district != null && !district.isBlank() && !"ALL".equalsIgnoreCase(district)) {
                if (o.getCustomerDistrict() == null || !o.getCustomerDistrict().equalsIgnoreCase(district)) return false;
            }
            if (woodType != null && !woodType.isBlank() && !"ALL".equalsIgnoreCase(woodType)) {
                if (o.getWoodType() == null || !o.getWoodType().toLowerCase().contains(woodType.toLowerCase())) return false;
            }
            if (furnitureType != null && !furnitureType.isBlank() && !"ALL".equalsIgnoreCase(furnitureType)) {
                if (o.getFurnitureType() == null || !o.getFurnitureType().toLowerCase().contains(furnitureType.toLowerCase())) return false;
            }
            if (priority != null && !priority.isBlank() && !"ALL".equalsIgnoreCase(priority)) {
                if (o.getPriority() == null || !o.getPriority().equalsIgnoreCase(priority)) return false;
            }
            if (orderSource != null && !orderSource.isBlank() && !"ALL".equalsIgnoreCase(orderSource)) {
                if (o.getOrderSource() == null || !o.getOrderSource().equalsIgnoreCase(orderSource)) return false;
            }
            if (Boolean.TRUE.equals(overdue)) {
                if (!isOrderOverdue(o, today)) return false;
            }
            if (from != null && o.getCreatedAt() != null && o.getCreatedAt().toLocalDate().isBefore(from)) {
                return false;
            }
            if (to != null && o.getCreatedAt() != null && o.getCreatedAt().toLocalDate().isAfter(to)) {
                return false;
            }
            if (!q.isEmpty()) {
                boolean match = contains(o.getOrderNumber(), q)
                        || contains(o.getCustomerName(), q)
                        || contains(o.getCustomerPhone(), q)
                        || contains(o.getNormalizedPhone(), q)
                        || contains(o.getFurnitureType(), q)
                        || contains(o.getDesignTitle(), q)
                        || contains(o.getCustomerDistrict(), q)
                        || contains(o.getAssignedCarpenter(), q);
                if (!match) return false;
            }
            return true;
        }).collect(Collectors.toList());

        Comparator<CustomOrder> cmp = buildComparator(sortBy);
        if ("desc".equalsIgnoreCase(sortDir)) {
            cmp = cmp.reversed();
        }
        filtered.sort(cmp);

        int total = filtered.size();
        int safeSize = Math.max(1, Math.min(size, 500));
        int safePage = Math.max(0, page);
        int start = Math.min(safePage * safeSize, total);
        int end = Math.min(start + safeSize, total);
        List<Map<String, Object>> pageItems = filtered.subList(start, end).stream()
                .map(o -> toOrderSummary(o, today))
                .collect(Collectors.toList());

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("items", pageItems);
        response.put("total", total);
        response.put("page", safePage);
        response.put("size", safeSize);
        response.put("totalPages", (int) Math.ceil((double) total / safeSize));
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public ResponseEntity<?> getOrderById(@PathVariable Long id) {
        return orderRepository.findById(id)
                .map(order -> ResponseEntity.ok(toOrderDetail(order, LocalDate.now())))
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Transactional
    public ResponseEntity<?> createOrder(@RequestBody CustomOrder incoming, Authentication authentication) {
        if (incoming.getCustomerName() == null || incoming.getCustomerName().isBlank()
                || incoming.getCustomerPhone() == null || incoming.getCustomerPhone().isBlank()
                || incoming.getFurnitureType() == null || incoming.getFurnitureType().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Customer name, phone, and product type are required"));
        }

        String normalizedPhone = PhoneUtil.normalizeSriLankaPhone(incoming.getCustomerPhone());
        boolean possibleDuplicate = !normalizedPhone.isEmpty() && !orderRepository
                .findByNormalizedPhoneAndFurnitureTypeIgnoreCaseAndCreatedAtAfter(
                        normalizedPhone,
                        incoming.getFurnitureType().trim(),
                        LocalDateTime.now().minusHours(24)
                ).isEmpty();

        incoming.setId(null);
        incoming.setOrderNumber(generateSequentialOrderNumber());
        incoming.setCustomerName(incoming.getCustomerName().trim());
        incoming.setCustomerPhone(incoming.getCustomerPhone().trim());
        incoming.setNormalizedPhone(normalizedPhone);
        incoming.setFurnitureType(incoming.getFurnitureType().trim());
        if (incoming.getDesignTitle() == null || incoming.getDesignTitle().isBlank()) {
            incoming.setDesignTitle(incoming.getFurnitureType());
        }
        if (incoming.getStatus() == null || !VALID_STATUSES.contains(incoming.getStatus().toUpperCase())) {
            incoming.setStatus("NEW");
        } else {
            incoming.setStatus(incoming.getStatus().toUpperCase());
        }
        if (incoming.getDimensions() == null || incoming.getDimensions().isBlank()) {
            incoming.setDimensions(formatDimensions(incoming.getLengthCm(), incoming.getWidthCm(), incoming.getThicknessCm()));
        }
        if (incoming.getOrderSource() == null || incoming.getOrderSource().isBlank()) {
            incoming.setOrderSource(authentication != null ? "WALK_IN" : "WEBSITE");
        }
        incoming.setArchived(false);

        String actor = authentication != null ? authentication.getName() : "Customer (" + incoming.getOrderSource() + ")";

        OrderStatusHistory initialHistory = OrderStatusHistory.builder()
                .order(incoming)
                .fromStatus(null)
                .toStatus(incoming.getStatus())
                .reason("Order created")
                .changedBy(actor)
                .changedAt(LocalDateTime.now())
                .build();
        incoming.getStatusHistory().add(initialHistory);

        // Attach uploaded reference image if present and not a temporary blob URL
        if (incoming.getDesignImage() != null && !incoming.getDesignImage().isBlank()
                && !incoming.getDesignImage().startsWith("blob:")) {
            OrderAttachment att = OrderAttachment.builder()
                    .order(incoming)
                    .fileName(incoming.getDesignTitle() != null ? incoming.getDesignTitle() : "Reference Design")
                    .fileUrl(incoming.getDesignImage())
                    .attachmentType(Boolean.TRUE.equals(incoming.getIsUploadedDesign()) ? "CUSTOMER_DESIGN" : "REFERENCE")
                    .uploadedBy(actor)
                    .uploadedAt(LocalDateTime.now())
                    .build();
            incoming.getAttachments().add(att);
        }

        CustomOrder saved = orderRepository.save(incoming);
        Map<String, Object> result = toOrderDetail(saved, LocalDate.now());
        result.put("possibleDuplicate", possibleDuplicate);
        return ResponseEntity.ok(result);
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<?> updateOrder(@PathVariable Long id, @RequestBody CustomOrder details) {
        return orderRepository.findById(id).map(order -> {
            if (details.getCustomerName() != null && !details.getCustomerName().isBlank()) {
                order.setCustomerName(details.getCustomerName().trim());
            }
            if (details.getCustomerPhone() != null && !details.getCustomerPhone().isBlank()) {
                order.setCustomerPhone(details.getCustomerPhone().trim());
                order.setNormalizedPhone(PhoneUtil.normalizeSriLankaPhone(details.getCustomerPhone()));
            }
            if (details.getCustomerEmail() != null) order.setCustomerEmail(details.getCustomerEmail().trim());
            if (details.getCustomerDistrict() != null) order.setCustomerDistrict(details.getCustomerDistrict().trim());
            if (details.getCustomerAddress() != null) order.setCustomerAddress(details.getCustomerAddress().trim());
            if (details.getFurnitureType() != null) order.setFurnitureType(details.getFurnitureType().trim());
            if (details.getDesignTitle() != null) order.setDesignTitle(details.getDesignTitle().trim());
            if (details.getDesignImage() != null) order.setDesignImage(details.getDesignImage().trim());
            if (details.getWoodType() != null) order.setWoodType(details.getWoodType().trim());
            if (details.getFinish() != null) order.setFinish(details.getFinish().trim());
            if (details.getLengthCm() != null) order.setLengthCm(details.getLengthCm());
            if (details.getWidthCm() != null) order.setWidthCm(details.getWidthCm());
            if (details.getThicknessCm() != null) order.setThicknessCm(details.getThicknessCm());
            if (details.getDimensions() != null && !details.getDimensions().isBlank()) {
                order.setDimensions(details.getDimensions().trim());
            } else if (details.getLengthCm() != null || details.getWidthCm() != null || details.getThicknessCm() != null) {
                order.setDimensions(formatDimensions(order.getLengthCm(), order.getWidthCm(), order.getThicknessCm()));
            }
            if (details.getQuantity() != null && details.getQuantity() > 0) order.setQuantity(details.getQuantity());

            // Workshop-verified measurements
            if (details.getVerifiedLengthCm() != null) order.setVerifiedLengthCm(details.getVerifiedLengthCm());
            if (details.getVerifiedWidthCm() != null) order.setVerifiedWidthCm(details.getVerifiedWidthCm());
            if (details.getVerifiedThicknessCm() != null) order.setVerifiedThicknessCm(details.getVerifiedThicknessCm());
            if (details.getMeasurementNotes() != null) order.setMeasurementNotes(details.getMeasurementNotes());

            // Scheduling & assignment
            order.setPreferredCompletionDate(details.getPreferredCompletionDate() != null ? details.getPreferredCompletionDate() : order.getPreferredCompletionDate());
            order.setExpectedCompletionDate(details.getExpectedCompletionDate() != null ? details.getExpectedCompletionDate() : order.getExpectedCompletionDate());
            order.setSiteVisitDate(details.getSiteVisitDate() != null ? details.getSiteVisitDate() : order.getSiteVisitDate());
            order.setDeliveryDate(details.getDeliveryDate() != null ? details.getDeliveryDate() : order.getDeliveryDate());
            if (details.getPriority() != null) order.setPriority(details.getPriority().toUpperCase());
            if (details.getAssignedCarpenter() != null) order.setAssignedCarpenter(details.getAssignedCarpenter().trim());
            if (details.getOrderSource() != null) order.setOrderSource(details.getOrderSource().toUpperCase());
            if (details.getOrderDescription() != null) order.setOrderDescription(details.getOrderDescription());

            CustomOrder saved = orderRepository.save(order);
            return ResponseEntity.ok(toOrderDetail(saved, LocalDate.now()));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/status")
    @Transactional
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication authentication
    ) {
        String newStatus = body.get("status") != null ? body.get("status").trim().toUpperCase() : "";
        String reason = body.get("reason") != null ? body.get("reason").trim() : "";

        if (!VALID_STATUSES.contains(newStatus)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid status: " + newStatus));
        }
        if (REASON_REQUIRED_STATUSES.contains(newStatus) && reason.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "A reason is required when setting status to " + newStatus));
        }

        return orderRepository.findById(id).map(order -> {
            String prevStatus = order.getStatus();
            order.setStatus(newStatus);
            if (!reason.isEmpty()) {
                order.setStatusReason(reason);
            } else if (!REASON_REQUIRED_STATUSES.contains(newStatus)) {
                order.setStatusReason(null);
            }
            if ("COMPLETED".equals(newStatus) && order.getDeliveryDate() == null) {
                order.setDeliveryDate(LocalDate.now());
            }

            OrderStatusHistory entry = OrderStatusHistory.builder()
                    .order(order)
                    .fromStatus(prevStatus)
                    .toStatus(newStatus)
                    .reason(reason.isEmpty() ? null : reason)
                    .changedBy(authentication != null ? authentication.getName() : "admin")
                    .changedAt(LocalDateTime.now())
                    .build();
            order.getStatusHistory().add(entry);

            CustomOrder saved = orderRepository.save(order);
            return ResponseEntity.ok(toOrderDetail(saved, LocalDate.now()));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/bulk-status")
    @Transactional
    public ResponseEntity<?> bulkUpdateStatus(@RequestBody Map<String, Object> body, Authentication authentication) {
        Object idsObj = body.get("ids");
        String newStatus = body.get("status") != null ? body.get("status").toString().trim().toUpperCase() : "";
        String reason = body.get("reason") != null ? body.get("reason").toString().trim() : "";

        if (!(idsObj instanceof List<?> rawIds) || rawIds.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Order IDs are required"));
        }
        if (!VALID_STATUSES.contains(newStatus)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid status"));
        }
        if (REASON_REQUIRED_STATUSES.contains(newStatus) && reason.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Reason is required for " + newStatus));
        }

        int updatedCount = 0;
        String actor = authentication != null ? authentication.getName() : "admin";
        for (Object rawId : rawIds) {
            Long id = Long.valueOf(rawId.toString());
            Optional<CustomOrder> opt = orderRepository.findById(id);
            if (opt.isPresent()) {
                CustomOrder order = opt.get();
                String prev = order.getStatus();
                order.setStatus(newStatus);
                if (!reason.isEmpty()) order.setStatusReason(reason);
                order.getStatusHistory().add(OrderStatusHistory.builder()
                        .order(order)
                        .fromStatus(prev)
                        .toStatus(newStatus)
                        .reason(reason.isEmpty() ? "Bulk status update" : reason)
                        .changedBy(actor)
                        .changedAt(LocalDateTime.now())
                        .build());
                orderRepository.save(order);
                updatedCount++;
            }
        }
        return ResponseEntity.ok(Map.of("updated", updatedCount));
    }

    @PostMapping("/{id}/notes")
    @Transactional
    public ResponseEntity<?> addNote(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication authentication
    ) {
        String content = body.get("content") != null ? body.get("content").trim() : "";
        if (content.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Note content is required"));
        }
        return orderRepository.findById(id).map(order -> {
            OrderNote note = OrderNote.builder()
                    .order(order)
                    .content(content)
                    .author(authentication != null ? authentication.getName() : "admin")
                    .createdAt(LocalDateTime.now())
                    .build();
            noteRepository.save(note);
            order.setUpdatedAt(LocalDateTime.now());
            orderRepository.save(order);
            return ResponseEntity.ok(note);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/attachments")
    @Transactional
    public ResponseEntity<?> addAttachment(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication authentication
    ) {
        String fileUrl = body.get("fileUrl") != null ? body.get("fileUrl").trim() : "";
        if (fileUrl.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "fileUrl is required"));
        }
        return orderRepository.findById(id).map(order -> {
            OrderAttachment att = OrderAttachment.builder()
                    .order(order)
                    .fileName(body.getOrDefault("fileName", "Attachment"))
                    .fileUrl(fileUrl)
                    .attachmentType(body.getOrDefault("attachmentType", "SITE_PHOTO").toUpperCase())
                    .uploadedBy(authentication != null ? authentication.getName() : "admin")
                    .uploadedAt(LocalDateTime.now())
                    .build();
            OrderAttachment saved = attachmentRepository.save(att);
            order.setUpdatedAt(LocalDateTime.now());
            orderRepository.save(order);
            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}/attachments/{attachmentId}")
    @Transactional
    public ResponseEntity<Void> deleteAttachment(@PathVariable Long id, @PathVariable Long attachmentId) {
        if (attachmentRepository.existsById(attachmentId)) {
            attachmentRepository.deleteById(attachmentId);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/{id}/duplicate")
    @Transactional
    public ResponseEntity<?> duplicateOrder(@PathVariable Long id, Authentication authentication) {
        return orderRepository.findById(id).map(src -> {
            String actor = authentication != null ? authentication.getName() : "admin";
            CustomOrder copy = CustomOrder.builder()
                    .orderNumber(generateSequentialOrderNumber())
                    .customerName(src.getCustomerName())
                    .customerPhone(src.getCustomerPhone())
                    .normalizedPhone(src.getNormalizedPhone())
                    .customerEmail(src.getCustomerEmail())
                    .customerDistrict(src.getCustomerDistrict())
                    .customerAddress(src.getCustomerAddress())
                    .furnitureType(src.getFurnitureType())
                    .designTitle(src.getDesignTitle())
                    .designImage(src.getDesignImage())
                    .isUploadedDesign(src.getIsUploadedDesign())
                    .woodType(src.getWoodType())
                    .finish(src.getFinish())
                    .lengthCm(src.getLengthCm())
                    .widthCm(src.getWidthCm())
                    .thicknessCm(src.getThicknessCm())
                    .dimensions(src.getDimensions())
                    .quantity(src.getQuantity())
                    .priority("NORMAL")
                    .assignedCarpenter(src.getAssignedCarpenter())
                    .orderSource(src.getOrderSource())
                    .status("NEW")
                    .orderDescription(src.getOrderDescription())
                    .archived(false)
                    .build();
            copy.getStatusHistory().add(OrderStatusHistory.builder()
                    .order(copy)
                    .fromStatus(null)
                    .toStatus("NEW")
                    .reason("Duplicated from " + src.getOrderNumber())
                    .changedBy(actor)
                    .changedAt(LocalDateTime.now())
                    .build());
            CustomOrder saved = orderRepository.save(copy);
            return ResponseEntity.ok(toOrderDetail(saved, LocalDate.now()));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/archive")
    @Transactional
    public ResponseEntity<?> archiveOrder(@PathVariable Long id) {
        return orderRepository.findById(id).map(order -> {
            order.setArchived(true);
            order.setArchivedAt(LocalDateTime.now());
            orderRepository.save(order);
            return ResponseEntity.ok(Map.of("archived", true, "id", id));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/restore")
    @Transactional
    public ResponseEntity<?> restoreOrder(@PathVariable Long id) {
        return orderRepository.findById(id).map(order -> {
            order.setArchived(false);
            order.setArchivedAt(null);
            orderRepository.save(order);
            return ResponseEntity.ok(Map.of("archived", false, "id", id));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<Void> deleteOrder(@PathVariable Long id) {
        if (orderRepository.existsById(id)) {
            orderRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }

    public synchronized String generateSequentialOrderNumber() {
        int year = Year.now().getValue();
        String prefix = "WM-" + year + "-";
        List<String> existing = orderRepository.findOrderNumbersByPrefix(prefix + "%");
        int nextSeq = 1;
        for (String num : existing) {
            try {
                String tail = num.substring(prefix.length());
                int parsed = Integer.parseInt(tail);
                if (parsed >= nextSeq) {
                    nextSeq = parsed + 1;
                }
            } catch (Exception ignored) {
            }
        }
        return String.format("%s%04d", prefix, nextSeq);
    }

    private boolean isOrderOverdue(CustomOrder o, LocalDate today) {
        if (o.getExpectedCompletionDate() == null) return false;
        if ("COMPLETED".equals(o.getStatus()) || "CANCELLED".equals(o.getStatus())) return false;
        return o.getExpectedCompletionDate().isBefore(today);
    }

    private Map<String, Object> toOrderSummary(CustomOrder o, LocalDate today) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", o.getId());
        m.put("orderNumber", o.getOrderNumber());
        m.put("customerName", o.getCustomerName());
        m.put("customerPhone", o.getCustomerPhone());
        m.put("normalizedPhone", o.getNormalizedPhone());
        m.put("customerEmail", o.getCustomerEmail());
        m.put("customerDistrict", o.getCustomerDistrict());
        m.put("customerAddress", o.getCustomerAddress());
        m.put("furnitureType", o.getFurnitureType());
        m.put("designTitle", o.getDesignTitle());
        m.put("designImage", o.getDesignImage());
        m.put("isUploadedDesign", o.getIsUploadedDesign());
        m.put("woodType", o.getWoodType());
        m.put("finish", o.getFinish());
        m.put("lengthCm", o.getLengthCm());
        m.put("widthCm", o.getWidthCm());
        m.put("thicknessCm", o.getThicknessCm());
        m.put("dimensions", o.getDimensions());
        m.put("quantity", o.getQuantity());
        m.put("verifiedLengthCm", o.getVerifiedLengthCm());
        m.put("verifiedWidthCm", o.getVerifiedWidthCm());
        m.put("verifiedThicknessCm", o.getVerifiedThicknessCm());
        m.put("measurementNotes", o.getMeasurementNotes());
        m.put("preferredCompletionDate", o.getPreferredCompletionDate());
        m.put("expectedCompletionDate", o.getExpectedCompletionDate());
        m.put("siteVisitDate", o.getSiteVisitDate());
        m.put("deliveryDate", o.getDeliveryDate());
        m.put("priority", o.getPriority());
        m.put("assignedCarpenter", o.getAssignedCarpenter());
        m.put("orderSource", o.getOrderSource());
        m.put("status", o.getStatus());
        m.put("statusReason", o.getStatusReason());
        m.put("orderDescription", o.getOrderDescription());
        m.put("archived", o.getArchived());
        m.put("archivedAt", o.getArchivedAt());
        m.put("createdAt", o.getCreatedAt());
        m.put("updatedAt", o.getUpdatedAt());
        m.put("overdue", isOrderOverdue(o, today));
        return m;
    }

    private Map<String, Object> toOrderDetail(CustomOrder o, LocalDate today) {
        Map<String, Object> m = toOrderSummary(o, today);
        m.put("statusHistory", o.getStatusHistory() != null ? new ArrayList<>(o.getStatusHistory()) : List.of());
        m.put("notes", o.getNotes() != null ? new ArrayList<>(o.getNotes()) : List.of());
        m.put("attachments", o.getAttachments() != null ? new ArrayList<>(o.getAttachments()) : List.of());
        return m;
    }

    private Comparator<CustomOrder> buildComparator(String sortBy) {
        return switch (sortBy != null ? sortBy : "createdAt") {
            case "orderNumber" -> Comparator.comparing(o -> safeStr(o.getOrderNumber()));
            case "customerName" -> Comparator.comparing(o -> safeStr(o.getCustomerName()).toLowerCase());
            case "expectedCompletionDate" -> Comparator.comparing(
                    CustomOrder::getExpectedCompletionDate,
                    Comparator.nullsLast(Comparator.naturalOrder())
            );
            case "priority" -> Comparator.comparingInt(o -> priorityRank(o.getPriority()));
            case "status" -> Comparator.comparing(o -> safeStr(o.getStatus()));
            default -> Comparator.comparing(
                    CustomOrder::getCreatedAt,
                    Comparator.nullsLast(Comparator.naturalOrder())
            );
        };
    }

    private int priorityRank(String p) {
        if ("URGENT".equalsIgnoreCase(p)) return 4;
        if ("HIGH".equalsIgnoreCase(p)) return 3;
        if ("NORMAL".equalsIgnoreCase(p)) return 2;
        return 1;
    }

    private String formatDimensions(Double l, Double w, Double t) {
        if (l == null && w == null && t == null) return "Custom";
        return String.format("%s × %s × %s cm",
                l != null ? stripZero(l) : "-",
                w != null ? stripZero(w) : "-",
                t != null ? stripZero(t) : "-");
    }

    private String stripZero(Double val) {
        if (val == Math.floor(val)) return String.valueOf(val.intValue());
        return String.valueOf(val);
    }

    private boolean contains(String s, String q) {
        return s != null && s.toLowerCase().contains(q);
    }

    private String safeStr(String s) {
        return s != null ? s : "";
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

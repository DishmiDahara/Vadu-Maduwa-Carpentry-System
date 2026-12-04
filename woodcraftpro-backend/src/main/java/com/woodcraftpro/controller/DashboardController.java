package com.woodcraftpro.controller;

import com.woodcraftpro.model.CustomOrder;
import com.woodcraftpro.model.Feedback;
import com.woodcraftpro.model.Inquiry;
import com.woodcraftpro.model.Product;
import com.woodcraftpro.repository.*;
import com.woodcraftpro.util.PhoneUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private static final List<String> PIPELINE_ORDER = List.of(
            "NEW", "UNDER_REVIEW", "SITE_VISIT_SCHEDULED", "CONFIRMED",
            "IN_PRODUCTION", "FINISHING", "READY_FOR_DELIVERY", "COMPLETED",
            "ON_HOLD", "CANCELLED"
    );

    @Autowired
    private CustomOrderRepository orderRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private InquiryRepository inquiryRepository;

    @Autowired
    private GalleryRepository galleryRepository;

    @Autowired
    private FeedbackRepository feedbackRepository;

    @GetMapping("/stats")
    public Map<String, Object> getDashboardStats(@RequestParam(defaultValue = "all") String range) {
        LocalDate today = LocalDate.now();
        LocalDate weekAhead = today.plusDays(7);
        LocalDateTime staleThreshold = LocalDateTime.now().minusDays(5);
        LocalDateTime rangeStart = resolveRangeStart(range);

        List<CustomOrder> activeOrders = orderRepository.findByArchivedFalseOrderByCreatedAtDesc();
        List<CustomOrder> rangedOrders = rangeStart == null ? activeOrders : activeOrders.stream()
                .filter(o -> o.getCreatedAt() != null && !o.getCreatedAt().isBefore(rangeStart))
                .collect(Collectors.toList());

        List<Inquiry> allInquiries = inquiryRepository.findAll();
        long newInquiries = allInquiries.stream().filter(i -> "NEW".equalsIgnoreCase(i.getStatus())).count();
        long pendingFeedback = feedbackRepository.countByStatus("PENDING");

        long newOrders = countStatus(activeOrders, "NEW");
        long underReviewOrders = countStatus(activeOrders, "UNDER_REVIEW") + countStatus(activeOrders, "SITE_VISIT_SCHEDULED");
        long inProductionOrders = countStatus(activeOrders, "CONFIRMED") + countStatus(activeOrders, "IN_PRODUCTION") + countStatus(activeOrders, "FINISHING");
        long readyForDeliveryOrders = countStatus(activeOrders, "READY_FOR_DELIVERY");
        long completedOrders = countStatus(activeOrders, "COMPLETED");
        long onHoldOrders = countStatus(activeOrders, "ON_HOLD");
        long cancelledOrders = countStatus(activeOrders, "CANCELLED");

        long dueThisWeek = activeOrders.stream()
                .filter(o -> !isTerminal(o.getStatus())
                        && o.getExpectedCompletionDate() != null
                        && !o.getExpectedCompletionDate().isBefore(today)
                        && !o.getExpectedCompletionDate().isAfter(weekAhead))
                .count();

        long overdueOrders = activeOrders.stream()
                .filter(o -> !isTerminal(o.getStatus())
                        && o.getExpectedCompletionDate() != null
                        && o.getExpectedCompletionDate().isBefore(today))
                .count();

        // Pipeline breakdown
        Map<String, Long> pipeline = new LinkedHashMap<>();
        for (String st : PIPELINE_ORDER) {
            pipeline.put(st, countStatus(activeOrders, st));
        }

        // Needs attention items
        List<Map<String, Object>> needsAttention = new ArrayList<>();
        for (CustomOrder o : activeOrders) {
            if (isTerminal(o.getStatus())) continue;
            if (o.getExpectedCompletionDate() != null && o.getExpectedCompletionDate().isBefore(today)) {
                needsAttention.add(attentionItem("OVERDUE", "Order overdue (due " + o.getExpectedCompletionDate() + ")", o));
            } else if (o.getExpectedCompletionDate() != null && !o.getExpectedCompletionDate().isAfter(today.plusDays(3))) {
                needsAttention.add(attentionItem("DUE_SOON", "Due soon (" + o.getExpectedCompletionDate() + ")", o));
            } else if ("NEW".equals(o.getStatus()) && o.getUpdatedAt() != null && o.getUpdatedAt().isBefore(staleThreshold)) {
                needsAttention.add(attentionItem("STALE", "New order untouched for 5+ days", o));
            }
        }

        // Monthly trend (last 6 months)
        List<Map<String, Object>> monthlyTrend = new ArrayList<>();
        DateTimeFormatter monthLabel = DateTimeFormatter.ofPattern("MMM yy");
        YearMonth currentMonth = YearMonth.now();
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = currentMonth.minusMonths(i);
            long count = activeOrders.stream()
                    .filter(o -> o.getCreatedAt() != null && YearMonth.from(o.getCreatedAt()).equals(ym))
                    .count();
            monthlyTrend.add(Map.of("month", ym.format(monthLabel), "count", count));
        }

        // Breakdowns (within selected date range)
        List<Map<String, Object>> byProductType = groupTop(rangedOrders, CustomOrder::getFurnitureType, 6);
        List<Map<String, Object>> byDistrict = groupTop(rangedOrders, CustomOrder::getCustomerDistrict, 6);
        List<Map<String, Object>> byWood = groupTop(rangedOrders, CustomOrder::getWoodType, 6);

        // Upcoming deliveries / expected completions (next 14 days)
        List<Map<String, Object>> upcomingDeliveries = activeOrders.stream()
                .filter(o -> !isTerminal(o.getStatus()) && (o.getDeliveryDate() != null || o.getExpectedCompletionDate() != null))
                .sorted(Comparator.comparing(
                        o -> o.getDeliveryDate() != null ? o.getDeliveryDate() : o.getExpectedCompletionDate()
                ))
                .limit(6)
                .map(o -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", o.getId());
                    m.put("orderNumber", o.getOrderNumber());
                    m.put("customerName", o.getCustomerName());
                    m.put("customerDistrict", o.getCustomerDistrict());
                    m.put("furnitureType", o.getFurnitureType());
                    m.put("status", o.getStatus());
                    m.put("targetDate", o.getDeliveryDate() != null ? o.getDeliveryDate() : o.getExpectedCompletionDate());
                    return m;
                })
                .collect(Collectors.toList());

        // Unique customer count across orders & inquiries
        Set<String> uniquePhones = new HashSet<>();
        activeOrders.forEach(o -> {
            String p = PhoneUtil.normalizeSriLankaPhone(o.getCustomerPhone());
            if (!p.isEmpty()) uniquePhones.add(p);
        });
        allInquiries.forEach(i -> {
            String p = PhoneUtil.normalizeSriLankaPhone(i.getCustomerPhone());
            if (!p.isEmpty()) uniquePhones.add(p);
        });

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalOrders", activeOrders.size());
        stats.put("newOrders", newOrders);
        stats.put("underReviewOrders", underReviewOrders);
        stats.put("inProductionOrders", inProductionOrders);
        stats.put("readyForDeliveryOrders", readyForDeliveryOrders);
        stats.put("completedOrders", completedOrders);
        stats.put("onHoldOrders", onHoldOrders);
        stats.put("cancelledOrders", cancelledOrders);
        stats.put("dueThisWeekOrders", dueThisWeek);
        stats.put("overdueOrders", overdueOrders);
        stats.put("totalInquiries", allInquiries.size());
        stats.put("newInquiries", newInquiries);
        stats.put("pendingFeedback", pendingFeedback);
        stats.put("totalProducts", productRepository.count());
        stats.put("totalGallery", galleryRepository.count());
        stats.put("totalCustomers", uniquePhones.size());
        stats.put("pipeline", pipeline);
        stats.put("needsAttention", needsAttention.stream().limit(8).collect(Collectors.toList()));
        stats.put("monthlyTrend", monthlyTrend);
        stats.put("byProductType", byProductType);
        stats.put("byDistrict", byDistrict);
        stats.put("byWood", byWood);
        stats.put("upcomingDeliveries", upcomingDeliveries);
        return stats;
    }

    @GetMapping("/notifications")
    public Map<String, Object> getNotifications() {
        LocalDate today = LocalDate.now();
        List<Map<String, Object>> alerts = new ArrayList<>();

        List<CustomOrder> activeOrders = orderRepository.findByArchivedFalseOrderByCreatedAtDesc();
        for (CustomOrder o : activeOrders) {
            if ("NEW".equals(o.getStatus())) {
                alerts.add(Map.of(
                        "id", "order-new-" + o.getId(),
                        "type", "NEW_ORDER",
                        "severity", "info",
                        "title", "New order " + o.getOrderNumber(),
                        "subtitle", o.getCustomerName() + " • " + o.getFurnitureType(),
                        "targetTab", "custom-orders",
                        "entityId", o.getId(),
                        "createdAt", o.getCreatedAt() != null ? o.getCreatedAt().toString() : ""
                ));
            }
            if (!isTerminal(o.getStatus()) && o.getExpectedCompletionDate() != null) {
                if (o.getExpectedCompletionDate().isBefore(today)) {
                    alerts.add(Map.of(
                            "id", "order-overdue-" + o.getId(),
                            "type", "OVERDUE",
                            "severity", "danger",
                            "title", "Overdue: " + o.getOrderNumber(),
                            "subtitle", o.getCustomerName() + " • Due " + o.getExpectedCompletionDate(),
                            "targetTab", "custom-orders",
                            "entityId", o.getId(),
                            "createdAt", o.getExpectedCompletionDate().toString()
                    ));
                } else if (!o.getExpectedCompletionDate().isAfter(today.plusDays(3))) {
                    alerts.add(Map.of(
                            "id", "order-due-" + o.getId(),
                            "type", "DUE_SOON",
                            "severity", "warning",
                            "title", "Due soon: " + o.getOrderNumber(),
                            "subtitle", o.getCustomerName() + " • Due " + o.getExpectedCompletionDate(),
                            "targetTab", "custom-orders",
                            "entityId", o.getId(),
                            "createdAt", o.getExpectedCompletionDate().toString()
                    ));
                }
            }
        }

        for (Inquiry inq : inquiryRepository.findByStatus("NEW")) {
            alerts.add(Map.of(
                    "id", "inq-new-" + inq.getId(),
                    "type", "NEW_INQUIRY",
                    "severity", "info",
                    "title", "New inquiry from " + inq.getCustomerName(),
                    "subtitle", inq.getMessage() != null ? inq.getMessage().substring(0, Math.min(60, inq.getMessage().length())) : "",
                    "targetTab", "inquiries",
                    "entityId", inq.getId(),
                    "createdAt", inq.getCreatedAt() != null ? inq.getCreatedAt().toString() : ""
            ));
        }

        for (Feedback fb : feedbackRepository.findByStatusOrderByCreatedAtDesc("PENDING")) {
            alerts.add(Map.of(
                    "id", "fb-pending-" + fb.getId(),
                    "type", "NEW_FEEDBACK",
                    "severity", "info",
                    "title", "Review awaiting approval: " + fb.getCustomerName(),
                    "subtitle", fb.getRating() + "/5 stars • " + fb.getLocation(),
                    "targetTab", "feedback",
                    "entityId", fb.getId(),
                    "createdAt", fb.getCreatedAt() != null ? fb.getCreatedAt().toString() : ""
            ));
        }

        return Map.of(
                "count", alerts.size(),
                "items", alerts.stream().limit(25).collect(Collectors.toList())
        );
    }

    @GetMapping("/search")
    public Map<String, Object> globalSearch(@RequestParam String q) {
        String term = q != null ? q.trim().toLowerCase() : "";
        if (term.isEmpty()) {
            return Map.of("orders", List.of(), "inquiries", List.of(), "products", List.of());
        }

        List<Map<String, Object>> orders = orderRepository.findByArchivedFalseOrderByCreatedAtDesc().stream()
                .filter(o -> contains(o.getOrderNumber(), term)
                        || contains(o.getCustomerName(), term)
                        || contains(o.getCustomerPhone(), term)
                        || contains(o.getFurnitureType(), term))
                .limit(6)
                .map(o -> Map.<String, Object>of(
                        "id", o.getId(),
                        "orderNumber", o.getOrderNumber(),
                        "customerName", o.getCustomerName(),
                        "customerPhone", o.getCustomerPhone(),
                        "furnitureType", o.getFurnitureType(),
                        "status", o.getStatus()
                ))
                .collect(Collectors.toList());

        List<Map<String, Object>> inquiries = inquiryRepository.findAll().stream()
                .filter(i -> contains(i.getCustomerName(), term)
                        || contains(i.getCustomerPhone(), term)
                        || contains(i.getMessage(), term))
                .limit(5)
                .map(i -> Map.<String, Object>of(
                        "id", i.getId(),
                        "customerName", i.getCustomerName(),
                        "customerPhone", i.getCustomerPhone(),
                        "status", i.getStatus()
                ))
                .collect(Collectors.toList());

        List<Map<String, Object>> products = productRepository.findAll().stream()
                .filter(p -> contains(p.getProductName(), term) || contains(p.getDescription(), term))
                .limit(5)
                .map(p -> Map.<String, Object>of(
                        "id", p.getId(),
                        "productName", p.getProductName(),
                        "categoryName", p.getCategory() != null ? p.getCategory().getName() : ""
                ))
                .collect(Collectors.toList());

        return Map.of("orders", orders, "inquiries", inquiries, "products", products);
    }

    private long countStatus(List<CustomOrder> list, String status) {
        return list.stream().filter(o -> status.equalsIgnoreCase(o.getStatus())).count();
    }

    private boolean isTerminal(String status) {
        return "COMPLETED".equalsIgnoreCase(status) || "CANCELLED".equalsIgnoreCase(status);
    }

    private Map<String, Object> attentionItem(String kind, String reason, CustomOrder o) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", o.getId());
        m.put("orderNumber", o.getOrderNumber());
        m.put("customerName", o.getCustomerName());
        m.put("furnitureType", o.getFurnitureType());
        m.put("status", o.getStatus());
        m.put("kind", kind);
        m.put("reason", reason);
        return m;
    }

    private List<Map<String, Object>> groupTop(
            List<CustomOrder> orders,
            java.util.function.Function<CustomOrder, String> extractor,
            int limit
    ) {
        Map<String, Long> counts = new HashMap<>();
        for (CustomOrder o : orders) {
            String key = extractor.apply(o);
            if (key == null || key.isBlank()) key = "Unspecified";
            counts.merge(key, 1L, Long::sum);
        }
        return counts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(limit)
                .map(e -> Map.<String, Object>of("label", e.getKey(), "count", e.getValue()))
                .collect(Collectors.toList());
    }

    private LocalDateTime resolveRangeStart(String range) {
        if ("7d".equalsIgnoreCase(range)) return LocalDateTime.now().minusDays(7);
        if ("30d".equalsIgnoreCase(range)) return LocalDateTime.now().minusDays(30);
        if ("90d".equalsIgnoreCase(range)) return LocalDateTime.now().minusDays(90);
        if ("12m".equalsIgnoreCase(range)) return LocalDateTime.now().minusMonths(12);
        return null;
    }

    private boolean contains(String s, String q) {
        return s != null && s.toLowerCase().contains(q);
    }
}

package com.woodcraftpro.controller;

import com.woodcraftpro.model.CustomOrder;
import com.woodcraftpro.model.CustomerProfile;
import com.woodcraftpro.model.Inquiry;
import com.woodcraftpro.repository.CustomOrderRepository;
import com.woodcraftpro.repository.CustomerProfileRepository;
import com.woodcraftpro.repository.InquiryRepository;
import com.woodcraftpro.util.PhoneUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    @Autowired
    private CustomOrderRepository orderRepository;

    @Autowired
    private InquiryRepository inquiryRepository;

    @Autowired
    private CustomerProfileRepository profileRepository;

    @GetMapping
    public List<Map<String, Object>> listCustomers(@RequestParam(required = false) String search) {
        Map<String, Map<String, Object>> byPhone = aggregateCustomers();
        String q = search != null ? search.trim().toLowerCase() : "";

        return byPhone.values().stream()
                .filter(c -> {
                    if (q.isEmpty()) return true;
                    return contains(c.get("name"), q)
                            || contains(c.get("phone"), q)
                            || contains(c.get("normalizedPhone"), q)
                            || contains(c.get("district"), q)
                            || contains(c.get("tags"), q);
                })
                .sorted((a, b) -> {
                    LocalDateTime ta = (LocalDateTime) a.get("lastActivityAt");
                    LocalDateTime tb = (LocalDateTime) b.get("lastActivityAt");
                    if (ta == null && tb == null) return 0;
                    if (ta == null) return 1;
                    if (tb == null) return -1;
                    return tb.compareTo(ta);
                })
                .collect(Collectors.toList());
    }

    @GetMapping("/{normalizedPhone}")
    public ResponseEntity<?> getCustomerDetail(@PathVariable String normalizedPhone) {
        String key = PhoneUtil.normalizeSriLankaPhone(normalizedPhone);
        Map<String, Map<String, Object>> byPhone = aggregateCustomers();
        Map<String, Object> summary = byPhone.get(key);
        if (summary == null) {
            return ResponseEntity.notFound().build();
        }

        List<CustomOrder> orders = orderRepository.findByNormalizedPhoneOrderByCreatedAtDesc(key);
        List<Inquiry> inquiries = inquiryRepository.findAll().stream()
                .filter(i -> key.equals(PhoneUtil.normalizeSriLankaPhone(i.getCustomerPhone())))
                .sorted(Comparator.comparing(Inquiry::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .collect(Collectors.toList());

        Map<String, Object> detail = new LinkedHashMap<>(summary);
        detail.put("orders", orders);
        detail.put("inquiries", inquiries);
        return ResponseEntity.ok(detail);
    }

    @PutMapping("/{normalizedPhone}")
    public ResponseEntity<?> updateCustomerProfile(
            @PathVariable String normalizedPhone,
            @RequestBody Map<String, String> body
    ) {
        String key = PhoneUtil.normalizeSriLankaPhone(normalizedPhone);
        if (key.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid phone number"));
        }
        CustomerProfile profile = profileRepository.findByNormalizedPhone(key)
                .orElseGet(() -> CustomerProfile.builder().normalizedPhone(key).build());

        if (body.containsKey("displayName")) profile.setDisplayName(body.get("displayName"));
        if (body.containsKey("phone")) profile.setPhone(body.get("phone"));
        if (body.containsKey("email")) profile.setEmail(body.get("email"));
        if (body.containsKey("district")) profile.setDistrict(body.get("district"));
        if (body.containsKey("address")) profile.setAddress(body.get("address"));
        if (body.containsKey("tags")) profile.setTags(body.get("tags"));
        if (body.containsKey("notes")) profile.setNotes(body.get("notes"));

        return ResponseEntity.ok(profileRepository.save(profile));
    }

    private Map<String, Map<String, Object>> aggregateCustomers() {
        Map<String, Map<String, Object>> map = new LinkedHashMap<>();
        Map<String, CustomerProfile> profiles = profileRepository.findAll().stream()
                .collect(Collectors.toMap(CustomerProfile::getNormalizedPhone, p -> p, (a, b) -> a));

        for (CustomOrder o : orderRepository.findAll()) {
            String key = o.getNormalizedPhone() != null && !o.getNormalizedPhone().isBlank()
                    ? o.getNormalizedPhone()
                    : PhoneUtil.normalizeSriLankaPhone(o.getCustomerPhone());
            if (key.isEmpty()) continue;

            Map<String, Object> rec = map.computeIfAbsent(key, k -> createBaseRecord(k, profiles.get(k)));
            if (isBlank(rec.get("name"))) rec.put("name", o.getCustomerName());
            if (isBlank(rec.get("phone"))) rec.put("phone", o.getCustomerPhone());
            if (isBlank(rec.get("email")) && o.getCustomerEmail() != null) rec.put("email", o.getCustomerEmail());
            if (isBlank(rec.get("district")) && o.getCustomerDistrict() != null) rec.put("district", o.getCustomerDistrict());
            if (isBlank(rec.get("address")) && o.getCustomerAddress() != null) rec.put("address", o.getCustomerAddress());

            int ordersCount = ((Number) rec.get("orderCount")).intValue() + 1;
            rec.put("orderCount", ordersCount);
            rec.put("isRepeatCustomer", ordersCount >= 2);
            updateLastActivity(rec, o.getCreatedAt());
        }

        for (Inquiry inq : inquiryRepository.findAll()) {
            String key = PhoneUtil.normalizeSriLankaPhone(inq.getCustomerPhone());
            if (key.isEmpty()) continue;

            Map<String, Object> rec = map.computeIfAbsent(key, k -> createBaseRecord(k, profiles.get(k)));
            if (isBlank(rec.get("name"))) rec.put("name", inq.getCustomerName());
            if (isBlank(rec.get("phone"))) rec.put("phone", inq.getCustomerPhone());
            if (isBlank(rec.get("email")) && inq.getCustomerEmail() != null) rec.put("email", inq.getCustomerEmail());

            int inqCount = ((Number) rec.get("inquiryCount")).intValue() + 1;
            rec.put("inquiryCount", inqCount);
            updateLastActivity(rec, inq.getCreatedAt());
        }

        return map;
    }

    private Map<String, Object> createBaseRecord(String key, CustomerProfile profile) {
        Map<String, Object> rec = new LinkedHashMap<>();
        rec.put("normalizedPhone", key);
        rec.put("name", profile != null && profile.getDisplayName() != null ? profile.getDisplayName() : "");
        rec.put("phone", profile != null && profile.getPhone() != null ? profile.getPhone() : key);
        rec.put("email", profile != null && profile.getEmail() != null ? profile.getEmail() : "");
        rec.put("district", profile != null && profile.getDistrict() != null ? profile.getDistrict() : "");
        rec.put("address", profile != null && profile.getAddress() != null ? profile.getAddress() : "");
        rec.put("tags", profile != null && profile.getTags() != null ? profile.getTags() : "");
        rec.put("notes", profile != null && profile.getNotes() != null ? profile.getNotes() : "");
        rec.put("orderCount", 0);
        rec.put("inquiryCount", 0);
        rec.put("isRepeatCustomer", false);
        rec.put("lastActivityAt", null);
        return rec;
    }

    private void updateLastActivity(Map<String, Object> rec, LocalDateTime candidate) {
        if (candidate == null) return;
        LocalDateTime current = (LocalDateTime) rec.get("lastActivityAt");
        if (current == null || candidate.isAfter(current)) {
            rec.put("lastActivityAt", candidate);
        }
    }

    private boolean isBlank(Object val) {
        return val == null || val.toString().isBlank();
    }

    private boolean contains(Object val, String q) {
        return val != null && val.toString().toLowerCase().contains(q);
    }
}

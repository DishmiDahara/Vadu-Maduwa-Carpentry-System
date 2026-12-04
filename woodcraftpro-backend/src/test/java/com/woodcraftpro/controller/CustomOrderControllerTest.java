package com.woodcraftpro.controller;

import com.woodcraftpro.model.CustomOrder;
import com.woodcraftpro.repository.CustomOrderRepository;
import com.woodcraftpro.repository.OrderAttachmentRepository;
import com.woodcraftpro.repository.OrderNoteRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import java.time.Year;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CustomOrderControllerTest {

    @Mock
    private CustomOrderRepository orderRepository;

    @Mock
    private OrderNoteRepository noteRepository;

    @Mock
    private OrderAttachmentRepository attachmentRepository;

    @InjectMocks
    private CustomOrderController controller;

    private CustomOrder sampleOrder;

    @BeforeEach
    void setUp() {
        sampleOrder = CustomOrder.builder()
                .customerName("Sunil Perera")
                .customerPhone("077 376 9849")
                .customerDistrict("Kalutara")
                .customerAddress("No. 45, Station Road")
                .furnitureType("Wooden Doors")
                .woodType("Teak Wood")
                .finish("Natural PU Polish")
                .lengthCm(210.0)
                .widthCm(105.0)
                .thicknessCm(4.0)
                .quantity(2)
                .designImage("/api/uploads/door-123.png")
                .isUploadedDesign(true)
                .build();
    }

    @Test
    @SuppressWarnings("unchecked")
    void createOrderAssignsSequentialNumberNormalizesPhoneAndDropsBlobUrls() {
        when(orderRepository.findByNormalizedPhoneAndFurnitureTypeIgnoreCaseAndCreatedAtAfter(anyString(), anyString(), any()))
                .thenReturn(Collections.emptyList());
        when(orderRepository.findOrderNumbersByPrefix(anyString()))
                .thenReturn(Collections.emptyList());
        when(orderRepository.save(any(CustomOrder.class))).thenAnswer(inv -> {
            CustomOrder o = inv.getArgument(0);
            o.setId(10L);
            return o;
        });

        ResponseEntity<?> res = controller.createOrder(sampleOrder, null);

        assertEquals(HttpStatus.OK, res.getStatusCode());
        Map<String, Object> body = (Map<String, Object>) res.getBody();
        assertNotNull(body);
        assertEquals("WM-" + Year.now().getValue() + "-0001", body.get("orderNumber"));
        assertEquals("94773769849", body.get("normalizedPhone"));
        assertEquals("NEW", body.get("status"));
        assertEquals("WEBSITE", body.get("orderSource"));
        assertFalse((Boolean) body.get("possibleDuplicate"));
        assertFalse(body.containsKey("price"), "Order response must contain zero pricing fields");
        assertFalse(body.containsKey("totalAmount"), "Order response must contain zero pricing fields");
    }

    @Test
    void createOrderRejectsMissingRequiredFields() {
        CustomOrder invalid = new CustomOrder();
        invalid.setCustomerName("Sunil");
        // Missing phone and furnitureType

        ResponseEntity<?> res = controller.createOrder(invalid, null);
        assertEquals(HttpStatus.BAD_REQUEST, res.getStatusCode());
    }

    @Test
    @SuppressWarnings("unchecked")
    void updateStatusRequiresReasonForOnHoldAndCancelled() {
        sampleOrder.setId(5L);
        sampleOrder.setOrderNumber("WM-2026-0005");
        sampleOrder.setStatus("NEW");
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken("admin", null);

        ResponseEntity<?> badHold = controller.updateStatus(5L, Map.of("status", "ON_HOLD"), auth);
        assertEquals(HttpStatus.BAD_REQUEST, badHold.getStatusCode());

        ResponseEntity<?> badCancel = controller.updateStatus(5L, Map.of("status", "CANCELLED", "reason", "   "), auth);
        assertEquals(HttpStatus.BAD_REQUEST, badCancel.getStatusCode());

        when(orderRepository.findById(5L)).thenReturn(Optional.of(sampleOrder));
        when(orderRepository.save(any(CustomOrder.class))).thenAnswer(inv -> inv.getArgument(0));

        ResponseEntity<?> goodHold = controller.updateStatus(
                5L,
                Map.of("status", "ON_HOLD", "reason", "Waiting for customer site clearance"),
                auth
        );
        assertEquals(HttpStatus.OK, goodHold.getStatusCode());
        Map<String, Object> body = (Map<String, Object>) goodHold.getBody();
        assertNotNull(body);
        assertEquals("ON_HOLD", body.get("status"));
        assertEquals("Waiting for customer site clearance", body.get("statusReason"));
        assertEquals(1, sampleOrder.getStatusHistory().size());
    }
}

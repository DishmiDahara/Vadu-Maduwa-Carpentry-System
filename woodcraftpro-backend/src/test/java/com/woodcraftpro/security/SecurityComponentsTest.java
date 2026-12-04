package com.woodcraftpro.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.woodcraftpro.model.Product;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

class SecurityComponentsTest {

    @Test
    void jwtTokenProviderGeneratesAndValidatesTokens() {
        JwtTokenProvider provider = new JwtTokenProvider();
        ReflectionTestUtils.setField(provider, "jwtSecret", "TestSecretKeyForWoodCraftProUnitTests1234567890!");
        ReflectionTestUtils.setField(provider, "jwtExpirationMs", 3600_000L);

        String token = provider.generateToken("admin", "ROLE_ADMIN");
        assertNotNull(token);
        assertTrue(provider.validateToken(token));
        assertEquals("admin", provider.getUsernameFromToken(token));
        assertEquals("ROLE_ADMIN", provider.getRoleFromToken(token));
        assertFalse(provider.validateToken(token + "tampered"));
        assertFalse(provider.validateToken("not-a-jwt"));
    }

    @Test
    void loginAttemptServiceLocksOutAfterFiveFailuresAndResetsOnSuccess() {
        LoginAttemptService service = new LoginAttemptService();
        String key = "admin|127.0.0.1";

        for (int i = 0; i < 4; i++) {
            service.recordFailure(key);
            assertFalse(service.isBlocked(key), "Should not lock out before 5 failures");
        }

        service.recordFailure(key);
        assertTrue(service.isBlocked(key), "Should lock out on 5th failure");
        assertTrue(service.getRemainingLockoutSeconds(key) > 0);

        service.recordSuccess(key);
        assertFalse(service.isBlocked(key), "Should clear lockout after success");
    }

    @Test
    void productSerializationNeverExposesDormantBasePrice() throws Exception {
        Product p = new Product();
        p.setId(1L);
        p.setProductName("Carved Solid Teak Door");
        p.setDescription("Seasoned solid teak entrance door");
        p.setBasePrice(new BigDecimal("125000.00"));
        p.setAvailable(true);

        ObjectMapper mapper = new ObjectMapper().findAndRegisterModules();
        String json = mapper.writeValueAsString(p);

        assertFalse(json.contains("basePrice"), "Product JSON must never expose basePrice");
        assertFalse(json.contains("125000"), "Product JSON must never expose any price value");
        assertTrue(json.contains("Carved Solid Teak Door"));
    }
}

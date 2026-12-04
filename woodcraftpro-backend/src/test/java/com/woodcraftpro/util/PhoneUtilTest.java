package com.woodcraftpro.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class PhoneUtilTest {

    @Test
    void normalizesLocalTenDigitNumbers() {
        assertEquals("94773769849", PhoneUtil.normalizeSriLankaPhone("077 376 9849"));
        assertEquals("94342285162", PhoneUtil.normalizeSriLankaPhone("034-228-5162"));
    }

    @Test
    void normalizesInternationalFormats() {
        assertEquals("94773769849", PhoneUtil.normalizeSriLankaPhone("+94 77 376 9849"));
        assertEquals("94773769849", PhoneUtil.normalizeSriLankaPhone("0094 77 376 9849"));
        assertEquals("94773769849", PhoneUtil.normalizeSriLankaPhone("94773769849"));
    }

    @Test
    void normalizesNineDigitSubscriberNumbers() {
        assertEquals("94771234567", PhoneUtil.normalizeSriLankaPhone("771234567"));
    }

    @Test
    void handlesBlankAndNullGracefully() {
        assertEquals("", PhoneUtil.normalizeSriLankaPhone(null));
        assertEquals("", PhoneUtil.normalizeSriLankaPhone("   "));
        assertEquals("", PhoneUtil.normalizeSriLankaPhone("no-digits"));
    }
}

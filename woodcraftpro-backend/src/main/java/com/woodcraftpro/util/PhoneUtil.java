package com.woodcraftpro.util;

public final class PhoneUtil {

    private PhoneUtil() {}

    /**
     * Normalizes Sri Lankan phone numbers to 94XXXXXXXXX format (digits only)
     * so WhatsApp links and customer grouping work reliably.
     */
    public static String normalizeSriLankaPhone(String raw) {
        if (raw == null) return "";
        String digits = raw.replaceAll("\\D+", "");
        if (digits.isEmpty()) return "";
        if (digits.startsWith("0094")) {
            digits = digits.substring(2);
        } else if (digits.startsWith("0") && digits.length() == 10) {
            digits = "94" + digits.substring(1);
        } else if (!digits.startsWith("94") && digits.length() == 9) {
            digits = "94" + digits;
        }
        return digits;
    }
}

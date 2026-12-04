package com.woodcraftpro.security;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class LoginAttemptService {

    private static final int MAX_ATTEMPTS = 5;
    private static final long LOCKOUT_SECONDS = 15 * 60;

    private static class AttemptRecord {
        int count;
        Instant windowStart;
        Instant lockedUntil;
    }

    private final Map<String, AttemptRecord> attempts = new ConcurrentHashMap<>();

    public boolean isBlocked(String key) {
        AttemptRecord record = attempts.get(key);
        if (record == null) return false;
        Instant now = Instant.now();
        if (record.lockedUntil != null) {
            if (now.isBefore(record.lockedUntil)) {
                return true;
            }
            attempts.remove(key);
        }
        return false;
    }

    public long getRemainingLockoutSeconds(String key) {
        AttemptRecord record = attempts.get(key);
        if (record == null || record.lockedUntil == null) return 0;
        long diff = record.lockedUntil.getEpochSecond() - Instant.now().getEpochSecond();
        return Math.max(0, diff);
    }

    public void recordFailure(String key) {
        Instant now = Instant.now();
        attempts.compute(key, (k, rec) -> {
            if (rec == null || rec.windowStart.plusSeconds(LOCKOUT_SECONDS).isBefore(now)) {
                AttemptRecord fresh = new AttemptRecord();
                fresh.count = 1;
                fresh.windowStart = now;
                return fresh;
            }
            rec.count++;
            if (rec.count >= MAX_ATTEMPTS) {
                rec.lockedUntil = now.plusSeconds(LOCKOUT_SECONDS);
            }
            return rec;
        });
    }

    public void recordSuccess(String key) {
        attempts.remove(key);
    }
}

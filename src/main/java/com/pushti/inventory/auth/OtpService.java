package com.pushti.inventory.auth;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class OtpService {
  private final String secret;
  private final long ttlSeconds;
  private final int digits;

  public OtpService(
      @Value("${app.password-reset.otp.secret}") String secret,
      @Value("${app.password-reset.otp.ttl-seconds:300}") long ttlSeconds,
      @Value("${app.password-reset.otp.digits:6}") int digits
  ) {
    if (secret == null || secret.isBlank()) {
      throw new IllegalStateException("OTP secret is missing (app.password-reset.otp.secret)");
    }
    if (ttlSeconds <= 0) {
      throw new IllegalStateException("OTP ttlSeconds must be > 0");
    }
    if (digits < 4 || digits > 9) {
      throw new IllegalStateException("OTP digits must be between 4 and 9");
    }
    this.secret = secret;
    this.ttlSeconds = ttlSeconds;
    this.digits = digits;
  }

  public long getTtlSeconds() {
    return ttlSeconds;
  }

  public String generateCurrentOtp(String email) {
    long windowStart = currentWindowStartEpochSeconds();
    return generateOtp(email, windowStart);
  }

  public boolean isValid(String email, String otp) {
    if (otp == null) {
      return false;
    }
    String normalizedOtp = otp.trim();
    if (!normalizedOtp.matches("\\d+")) {
      return false;
    }
    if (normalizedOtp.length() != digits) {
      return false;
    }

    long windowStart = currentWindowStartEpochSeconds();
    return normalizedOtp.equals(generateOtp(email, windowStart))
        || normalizedOtp.equals(generateOtp(email, windowStart - ttlSeconds));
  }

  private long currentWindowStartEpochSeconds() {
    long now = Instant.now().getEpochSecond();
    return (now / ttlSeconds) * ttlSeconds;
  }

  private String generateOtp(String email, long windowStartEpochSeconds) {
    String normalizedEmail = (email == null ? "" : email.toLowerCase().trim());
    String payload = normalizedEmail + ":" + windowStartEpochSeconds;
    byte[] hmac = hmacSha256(secret, payload);
    long code = toPositiveLong(hmac) % pow10(digits);
    return leftPadZeros(code, digits);
  }

  private static byte[] hmacSha256(String key, String payload) {
    try {
      Mac mac = Mac.getInstance("HmacSHA256");
      mac.init(new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
      return mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
    } catch (Exception e) {
      throw new IllegalStateException("Unable to compute OTP", e);
    }
  }

  private static long toPositiveLong(byte[] bytes) {
    long value = 0L;
    int take = Math.min(8, bytes.length);
    for (int i = 0; i < take; i++) {
      value = (value << 8) | (bytes[i] & 0xffL);
    }
    return value & Long.MAX_VALUE;
  }

  private static long pow10(int digits) {
    long v = 1L;
    for (int i = 0; i < digits; i++) {
      v *= 10L;
    }
    return v;
  }

  private static String leftPadZeros(long value, int digits) {
    String s = Long.toString(value);
    if (s.length() >= digits) {
      return s;
    }
    return "0".repeat(digits - s.length()) + s;
  }
}


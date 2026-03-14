package com.pushti.inventory.ops;

import java.time.Instant;
import java.util.UUID;

final class ReferenceNo {
  private ReferenceNo() {}

  static String generate(String prefix) {
    String random = UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase();
    long ts = Instant.now().getEpochSecond();
    return prefix + "-" + ts + "-" + random;
  }
}


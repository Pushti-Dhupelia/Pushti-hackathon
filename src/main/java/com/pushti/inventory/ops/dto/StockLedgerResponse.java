package com.pushti.inventory.ops.dto;

import com.pushti.inventory.domain.enums.MovementType;
import java.time.Instant;

public record StockLedgerResponse(
    Long id,
    Long productId,
    Long locationId,
    MovementType movementType,
    long quantity,
    Instant createdAt,
    Instant updatedAt
) {}


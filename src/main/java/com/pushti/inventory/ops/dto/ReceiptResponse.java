package com.pushti.inventory.ops.dto;

import com.pushti.inventory.domain.enums.OrderStatus;
import java.time.Instant;
import java.util.List;

public record ReceiptResponse(
    Long id,
    String supplier,
    Long warehouseId,
    OrderStatus status,
    List<LineItemResponse> items,
    Instant createdAt,
    Instant updatedAt
) {}


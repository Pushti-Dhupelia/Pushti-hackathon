package com.pushti.inventory.ops.dto;

import com.pushti.inventory.domain.enums.OrderStatus;
import java.time.Instant;
import java.util.List;

public record DeliveryResponse(
    Long id,
    String customer,
    Long warehouseId,
    OrderStatus status,
    List<LineItemResponse> items,
    Instant createdAt,
    Instant updatedAt
) {}


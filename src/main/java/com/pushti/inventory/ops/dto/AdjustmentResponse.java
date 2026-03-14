package com.pushti.inventory.ops.dto;

import com.pushti.inventory.domain.enums.AdjustmentType;

public record AdjustmentResponse(
    Long productId,
    Long locationId,
    AdjustmentType type,
    long quantity,
    long newBalance
) {}


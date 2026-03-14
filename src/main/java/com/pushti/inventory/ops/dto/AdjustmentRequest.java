package com.pushti.inventory.ops.dto;

import com.pushti.inventory.domain.enums.AdjustmentType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record AdjustmentRequest(
    @NotNull Long productId,
    @NotNull Long locationId,
    @NotNull AdjustmentType type,
    @Positive long quantity,
    String reason
) {}


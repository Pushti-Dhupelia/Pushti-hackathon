package com.pushti.inventory.ops.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record LineItemRequest(
    @NotNull Long productId,
    @Positive long quantity
) {}


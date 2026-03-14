package com.pushti.inventory.product.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ProductRequest(
    @NotBlank String name,
    @NotBlank String sku,
    @NotNull Long categoryId,
    @NotBlank String unit
) {}


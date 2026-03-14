package com.pushti.inventory.warehouse.dto;

import jakarta.validation.constraints.NotBlank;

public record WarehouseRequest(
    @NotBlank String name,
    @NotBlank String location
) {}


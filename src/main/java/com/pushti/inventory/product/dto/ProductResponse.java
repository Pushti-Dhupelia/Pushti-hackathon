package com.pushti.inventory.product.dto;

public record ProductResponse(
    Long id,
    String name,
    String sku,
    Long categoryId,
    String unit
) {}


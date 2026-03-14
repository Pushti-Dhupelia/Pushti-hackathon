package com.pushti.inventory.ops.dto;

public record LineItemResponse(
    Long id,
    Long productId,
    long quantity
) {}


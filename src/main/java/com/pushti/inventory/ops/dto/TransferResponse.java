package com.pushti.inventory.ops.dto;

import java.time.Instant;
import java.util.List;

public record TransferResponse(
    Long id,
    Long sourceLocationId,
    Long destinationLocationId,
    List<LineItemResponse> items,
    Instant createdAt,
    Instant updatedAt
) {}


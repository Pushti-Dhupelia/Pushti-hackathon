package com.pushti.inventory.ops.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record TransferRequest(
    @NotNull Long sourceLocationId,
    @NotNull Long destinationLocationId,
    @Valid @Size(min = 1) List<LineItemRequest> items
) {}


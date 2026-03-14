package com.pushti.inventory.ops.dto;

import com.pushti.inventory.domain.enums.OrderStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record DeliveryRequest(
    @NotBlank String customer,
    @NotNull Long warehouseId,
    OrderStatus status,
    @Valid @Size(min = 1) List<LineItemRequest> items
) {}


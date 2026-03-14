package com.pushti.inventory.dashboard.dto;

public record DashboardResponse(
    long totalProducts,
    long lowStock,
    long pendingReceipts,
    long pendingDeliveries
) {}


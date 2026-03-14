package com.pushti.inventory.ops;

import com.pushti.inventory.common.ApiResponse;
import com.pushti.inventory.ops.dto.DeliveryRequest;
import com.pushti.inventory.ops.dto.DeliveryResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/deliveries")
public class DeliveryController {
  private final DeliveryService deliveryService;

  public DeliveryController(DeliveryService deliveryService) {
    this.deliveryService = deliveryService;
  }

  @GetMapping
  public ApiResponse<List<DeliveryResponse>> list() {
    return ApiResponse.ok(deliveryService.list());
  }

  @PostMapping
  public ApiResponse<DeliveryResponse> create(@Valid @RequestBody DeliveryRequest req) {
    return ApiResponse.ok(deliveryService.create(req));
  }
}


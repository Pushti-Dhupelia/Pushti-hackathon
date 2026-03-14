package com.pushti.inventory.warehouse;

import com.pushti.inventory.common.ApiResponse;
import com.pushti.inventory.warehouse.dto.WarehouseRequest;
import com.pushti.inventory.warehouse.dto.WarehouseResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/warehouses")
public class WarehouseController {
  private final WarehouseService warehouseService;

  public WarehouseController(WarehouseService warehouseService) {
    this.warehouseService = warehouseService;
  }

  @GetMapping
  public ApiResponse<List<WarehouseResponse>> list() {
    return ApiResponse.ok(warehouseService.list());
  }

  @PostMapping
  public ApiResponse<WarehouseResponse> create(@Valid @RequestBody WarehouseRequest req) {
    return ApiResponse.ok(warehouseService.create(req));
  }
}


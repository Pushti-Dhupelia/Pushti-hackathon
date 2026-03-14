package com.pushti.inventory.ops;

import com.pushti.inventory.common.ApiResponse;
import com.pushti.inventory.ops.dto.AdjustmentRequest;
import com.pushti.inventory.ops.dto.AdjustmentResponse;
import com.pushti.inventory.ops.dto.StockLedgerResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/adjustments")
public class AdjustmentController {
  private final AdjustmentService adjustmentService;

  public AdjustmentController(AdjustmentService adjustmentService) {
    this.adjustmentService = adjustmentService;
  }

  @GetMapping
  public ApiResponse<List<StockLedgerResponse>> list() {
    return ApiResponse.ok(adjustmentService.list());
  }

  @PostMapping
  public ApiResponse<AdjustmentResponse> create(@Valid @RequestBody AdjustmentRequest req) {
    return ApiResponse.ok(adjustmentService.create(req));
  }
}

package com.pushti.inventory.ops;

import com.pushti.inventory.common.ApiResponse;
import com.pushti.inventory.ops.dto.ReceiptRequest;
import com.pushti.inventory.ops.dto.ReceiptResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/receipts")
public class ReceiptController {
  private final ReceiptService receiptService;

  public ReceiptController(ReceiptService receiptService) {
    this.receiptService = receiptService;
  }

  @GetMapping
  public ApiResponse<List<ReceiptResponse>> list() {
    return ApiResponse.ok(receiptService.list());
  }

  @PostMapping
  public ApiResponse<ReceiptResponse> create(@Valid @RequestBody ReceiptRequest req) {
    return ApiResponse.ok(receiptService.create(req));
  }
}


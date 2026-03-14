package com.pushti.inventory.ops;

import com.pushti.inventory.common.ApiResponse;
import com.pushti.inventory.ops.dto.TransferRequest;
import com.pushti.inventory.ops.dto.TransferResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/transfers")
public class TransferController {
  private final TransferService transferService;

  public TransferController(TransferService transferService) {
    this.transferService = transferService;
  }

  @GetMapping
  public ApiResponse<List<TransferResponse>> list() {
    return ApiResponse.ok(transferService.list());
  }

  @PostMapping
  public ApiResponse<TransferResponse> create(@Valid @RequestBody TransferRequest req) {
    return ApiResponse.ok(transferService.create(req));
  }
}


package com.pushti.inventory.dashboard;

import com.pushti.inventory.common.ApiResponse;
import com.pushti.inventory.dashboard.dto.DashboardResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/dashboard")
public class DashboardController {
  private final DashboardService dashboardService;

  public DashboardController(DashboardService dashboardService) {
    this.dashboardService = dashboardService;
  }

  @GetMapping
  public ApiResponse<DashboardResponse> get() {
    return ApiResponse.ok(dashboardService.get());
  }
}


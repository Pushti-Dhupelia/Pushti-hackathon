package com.pushti.inventory.location;

import com.pushti.inventory.common.ApiResponse;
import com.pushti.inventory.location.dto.LocationResponse;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/locations")
public class LocationController {
  private final LocationService locationService;

  public LocationController(LocationService locationService) {
    this.locationService = locationService;
  }

  @GetMapping
  public ApiResponse<List<LocationResponse>> list(@RequestParam(name = "warehouseId", required = false) Long warehouseId) {
    return ApiResponse.ok(locationService.list(warehouseId));
  }
}


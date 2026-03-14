package com.pushti.inventory.location;

import com.pushti.inventory.domain.repo.LocationRepository;
import com.pushti.inventory.location.dto.LocationResponse;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LocationService {
  private final LocationRepository locationRepository;

  public LocationService(LocationRepository locationRepository) {
    this.locationRepository = locationRepository;
  }

  @Transactional(readOnly = true)
  public List<LocationResponse> list(Long warehouseId) {
    var locations = (warehouseId == null)
        ? locationRepository.findAll()
        : locationRepository.findByWarehouseId(warehouseId);
    return locations.stream()
        .map(l -> new LocationResponse(l.getId(), l.getWarehouse().getId(), l.getName()))
        .toList();
  }
}


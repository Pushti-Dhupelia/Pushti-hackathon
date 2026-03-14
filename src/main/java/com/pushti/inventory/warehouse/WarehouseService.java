package com.pushti.inventory.warehouse;

import com.pushti.inventory.domain.model.Warehouse;
import com.pushti.inventory.domain.model.Location;
import com.pushti.inventory.domain.repo.LocationRepository;
import com.pushti.inventory.domain.repo.WarehouseRepository;
import com.pushti.inventory.warehouse.dto.WarehouseRequest;
import com.pushti.inventory.warehouse.dto.WarehouseResponse;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WarehouseService {
  private final WarehouseRepository warehouseRepository;
  private final LocationRepository locationRepository;

  public WarehouseService(WarehouseRepository warehouseRepository, LocationRepository locationRepository) {
    this.warehouseRepository = warehouseRepository;
    this.locationRepository = locationRepository;
  }

  @Transactional(readOnly = true)
  public List<WarehouseResponse> list() {
    return warehouseRepository.findAll().stream().map(WarehouseService::toResponse).toList();
  }

  @Transactional
  public WarehouseResponse create(WarehouseRequest req) {
    Warehouse w = new Warehouse();
    w.setName(req.name().trim());
    w.setLocation(req.location().trim());
    Warehouse saved = warehouseRepository.save(w);

    Location defaultLocation = new Location();
    defaultLocation.setWarehouse(saved);
    defaultLocation.setName(saved.getName().toUpperCase().replace(" ", "_") + "_DEFAULT");
    locationRepository.save(defaultLocation);

    return toResponse(saved);
  }

  private static WarehouseResponse toResponse(Warehouse w) {
    return new WarehouseResponse(w.getId(), w.getName(), w.getLocation());
  }
}

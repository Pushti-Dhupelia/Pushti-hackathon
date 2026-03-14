package com.pushti.inventory.domain.repo;

import com.pushti.inventory.domain.model.Location;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LocationRepository extends JpaRepository<Location, Long> {
  List<Location> findByWarehouseId(Long warehouseId);
  Optional<Location> findFirstByWarehouseIdOrderByIdAsc(Long warehouseId);
}


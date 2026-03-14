package com.pushti.inventory.domain.repo;

import com.pushti.inventory.domain.model.Inventory;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;

public interface InventoryRepository extends JpaRepository<Inventory, Long> {
  Optional<Inventory> findByProductIdAndLocationId(Long productId, Long locationId);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select i from Inventory i where i.product.id = :productId and i.location.id = :locationId")
  Optional<Inventory> findForUpdate(@Param("productId") Long productId, @Param("locationId") Long locationId);

  @Query("select coalesce(sum(i.quantity), 0) from Inventory i where i.product.id = :productId")
  long sumQuantityByProductId(@Param("productId") Long productId);
}

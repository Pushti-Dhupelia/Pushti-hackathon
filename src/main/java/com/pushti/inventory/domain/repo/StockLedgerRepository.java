package com.pushti.inventory.domain.repo;

import com.pushti.inventory.domain.enums.MovementType;
import com.pushti.inventory.domain.model.StockLedger;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockLedgerRepository extends JpaRepository<StockLedger, Long> {
  List<StockLedger> findByMovementType(MovementType movementType);
}

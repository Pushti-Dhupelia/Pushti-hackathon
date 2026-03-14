package com.pushti.inventory.domain.repo;

import com.pushti.inventory.domain.enums.OrderStatus;
import com.pushti.inventory.domain.model.Receipt;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReceiptRepository extends JpaRepository<Receipt, Long> {
  long countByStatus(OrderStatus status);
}

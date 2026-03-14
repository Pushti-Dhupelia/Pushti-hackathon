package com.pushti.inventory.domain.repo;

import com.pushti.inventory.domain.enums.OrderStatus;
import com.pushti.inventory.domain.model.Delivery;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DeliveryRepository extends JpaRepository<Delivery, Long> {
  long countByStatus(OrderStatus status);
}


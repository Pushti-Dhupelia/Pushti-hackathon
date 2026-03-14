package com.pushti.inventory.domain.repo;

import com.pushti.inventory.domain.model.Product;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {
  Optional<Product> findBySku(String sku);
  List<Product> findBySkuContainingIgnoreCase(String sku);
}

package com.pushti.inventory.ops;

import com.pushti.inventory.domain.enums.AdjustmentType;
import com.pushti.inventory.domain.enums.MovementType;
import com.pushti.inventory.domain.model.Location;
import com.pushti.inventory.domain.model.Product;
import com.pushti.inventory.domain.repo.LocationRepository;
import com.pushti.inventory.domain.repo.ProductRepository;
import com.pushti.inventory.domain.repo.StockLedgerRepository;
import com.pushti.inventory.inventory.InventoryService;
import com.pushti.inventory.ops.dto.AdjustmentRequest;
import com.pushti.inventory.ops.dto.AdjustmentResponse;
import com.pushti.inventory.ops.dto.StockLedgerResponse;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdjustmentService {
  private final ProductRepository productRepository;
  private final LocationRepository locationRepository;
  private final InventoryService inventoryService;
  private final StockLedgerRepository stockLedgerRepository;

  public AdjustmentService(
      ProductRepository productRepository,
      LocationRepository locationRepository,
      InventoryService inventoryService,
      StockLedgerRepository stockLedgerRepository
  ) {
    this.productRepository = productRepository;
    this.locationRepository = locationRepository;
    this.inventoryService = inventoryService;
    this.stockLedgerRepository = stockLedgerRepository;
  }

  @Transactional(readOnly = true)
  public List<StockLedgerResponse> list() {
    return stockLedgerRepository.findByMovementType(MovementType.ADJUSTMENT).stream()
        .map(l -> new StockLedgerResponse(
            l.getId(),
            l.getProduct().getId(),
            l.getLocation().getId(),
            l.getMovementType(),
            l.getQuantity(),
            l.getCreatedAt(),
            l.getUpdatedAt()
        ))
        .toList();
  }

  @Transactional
  public AdjustmentResponse create(AdjustmentRequest req) {
    Product product = productRepository.findById(req.productId()).orElseThrow(() -> new IllegalArgumentException("Product not found"));
    Location location = locationRepository.findById(req.locationId()).orElseThrow(() -> new IllegalArgumentException("Location not found"));

    long newBalance;
    if (req.type() == AdjustmentType.SET) {
      newBalance = inventoryService.setQuantity(product, location, req.quantity(), MovementType.ADJUSTMENT);
    } else if (req.type() == AdjustmentType.INCREASE) {
      newBalance = inventoryService.applyDelta(product, location, req.quantity(), MovementType.ADJUSTMENT);
    } else if (req.type() == AdjustmentType.DECREASE) {
      newBalance = inventoryService.applyDelta(product, location, -req.quantity(), MovementType.ADJUSTMENT);
    } else {
      throw new IllegalArgumentException("Unsupported adjustment type");
    }

    return new AdjustmentResponse(product.getId(), location.getId(), req.type(), req.quantity(), newBalance);
  }
}

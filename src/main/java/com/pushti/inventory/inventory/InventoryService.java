package com.pushti.inventory.inventory;

import com.pushti.inventory.domain.enums.MovementType;
import com.pushti.inventory.domain.model.Inventory;
import com.pushti.inventory.domain.model.Location;
import com.pushti.inventory.domain.model.Product;
import com.pushti.inventory.domain.model.StockLedger;
import com.pushti.inventory.domain.repo.InventoryRepository;
import com.pushti.inventory.domain.repo.StockLedgerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InventoryService {
  private final InventoryRepository inventoryRepository;
  private final StockLedgerRepository stockLedgerRepository;

  public InventoryService(InventoryRepository inventoryRepository, StockLedgerRepository stockLedgerRepository) {
    this.inventoryRepository = inventoryRepository;
    this.stockLedgerRepository = stockLedgerRepository;
  }

  @Transactional
  public long applyDelta(Product product, Location location, long delta, MovementType type) {
    Inventory inv = inventoryRepository.findForUpdate(product.getId(), location.getId())
        .orElseGet(() -> {
          Inventory created = new Inventory();
          created.setProduct(product);
          created.setLocation(location);
          created.setQuantity(0);
          return inventoryRepository.save(created);
        });

    long newQty = inv.getQuantity() + delta;
    if (newQty < 0) {
      throw new IllegalArgumentException("Insufficient stock for productId=" + product.getId() + " in locationId=" + location.getId());
    }
    inv.setQuantity(newQty);
    Inventory saved = inventoryRepository.save(inv);

    StockLedger ledger = new StockLedger();
    ledger.setProduct(product);
    ledger.setLocation(location);
    ledger.setMovementType(type);
    ledger.setQuantity(delta);
    stockLedgerRepository.save(ledger);

    return saved.getQuantity();
  }

  @Transactional
  public long setQuantity(Product product, Location location, long quantity, MovementType type) {
    if (quantity < 0) {
      throw new IllegalArgumentException("Quantity cannot be negative");
    }

    Inventory inv = inventoryRepository.findForUpdate(product.getId(), location.getId())
        .orElseGet(() -> {
          Inventory created = new Inventory();
          created.setProduct(product);
          created.setLocation(location);
          created.setQuantity(0);
          return inventoryRepository.save(created);
        });

    long delta = quantity - inv.getQuantity();
    inv.setQuantity(quantity);
    Inventory saved = inventoryRepository.save(inv);

    StockLedger ledger = new StockLedger();
    ledger.setProduct(product);
    ledger.setLocation(location);
    ledger.setMovementType(type);
    ledger.setQuantity(delta);
    stockLedgerRepository.save(ledger);

    return saved.getQuantity();
  }
}

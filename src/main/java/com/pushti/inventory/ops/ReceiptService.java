package com.pushti.inventory.ops;

import com.pushti.inventory.domain.enums.MovementType;
import com.pushti.inventory.domain.enums.OrderStatus;
import com.pushti.inventory.domain.model.Location;
import com.pushti.inventory.domain.model.Product;
import com.pushti.inventory.domain.model.Receipt;
import com.pushti.inventory.domain.model.ReceiptItem;
import com.pushti.inventory.domain.model.Warehouse;
import com.pushti.inventory.domain.repo.LocationRepository;
import com.pushti.inventory.domain.repo.ProductRepository;
import com.pushti.inventory.domain.repo.ReceiptRepository;
import com.pushti.inventory.domain.repo.WarehouseRepository;
import com.pushti.inventory.inventory.InventoryService;
import com.pushti.inventory.ops.dto.LineItemRequest;
import com.pushti.inventory.ops.dto.LineItemResponse;
import com.pushti.inventory.ops.dto.ReceiptRequest;
import com.pushti.inventory.ops.dto.ReceiptResponse;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReceiptService {
  private final ReceiptRepository receiptRepository;
  private final ProductRepository productRepository;
  private final WarehouseRepository warehouseRepository;
  private final LocationRepository locationRepository;
  private final InventoryService inventoryService;

  public ReceiptService(
      ReceiptRepository receiptRepository,
      ProductRepository productRepository,
      WarehouseRepository warehouseRepository,
      LocationRepository locationRepository,
      InventoryService inventoryService
  ) {
    this.receiptRepository = receiptRepository;
    this.productRepository = productRepository;
    this.warehouseRepository = warehouseRepository;
    this.locationRepository = locationRepository;
    this.inventoryService = inventoryService;
  }

  @Transactional(readOnly = true)
  public List<ReceiptResponse> list() {
    return receiptRepository.findAll().stream().map(ReceiptService::toResponse).toList();
  }

  @Transactional
  public ReceiptResponse create(ReceiptRequest req) {
    Warehouse warehouse = warehouseRepository.findById(req.warehouseId()).orElseThrow(() -> new IllegalArgumentException("Warehouse not found"));
    OrderStatus status = req.status() == null ? OrderStatus.COMPLETED : req.status();

    Receipt receipt = new Receipt();
    receipt.setSupplier(req.supplier().trim());
    receipt.setWarehouse(warehouse);
    receipt.setStatus(status);

    for (LineItemRequest itemReq : req.items()) {
      Product product = productRepository.findById(itemReq.productId())
          .orElseThrow(() -> new IllegalArgumentException("Product not found: " + itemReq.productId()));
      ReceiptItem item = new ReceiptItem();
      item.setReceipt(receipt);
      item.setProduct(product);
      item.setQuantity(itemReq.quantity());
      receipt.getItems().add(item);
    }
    Receipt saved = receiptRepository.save(receipt);

    if (saved.getStatus() == OrderStatus.COMPLETED) {
      Location defaultLocation = defaultLocationForWarehouse(warehouse);
      for (ReceiptItem item : saved.getItems()) {
        inventoryService.applyDelta(item.getProduct(), defaultLocation, item.getQuantity(), MovementType.RECEIPT);
      }
    }

    return toResponse(saved);
  }

  private static ReceiptResponse toResponse(Receipt r) {
    return new ReceiptResponse(
        r.getId(),
        r.getSupplier(),
        r.getWarehouse().getId(),
        r.getStatus(),
        r.getItems().stream().map(i -> new LineItemResponse(i.getId(), i.getProduct().getId(), i.getQuantity())).toList(),
        r.getCreatedAt(),
        r.getUpdatedAt()
    );
  }

  private Location defaultLocationForWarehouse(Warehouse warehouse) {
    return locationRepository.findFirstByWarehouseIdOrderByIdAsc(warehouse.getId())
        .orElseGet(() -> {
          Location created = new Location();
          created.setWarehouse(warehouse);
          created.setName(warehouse.getName().toUpperCase().replace(" ", "_") + "_DEFAULT");
          return locationRepository.save(created);
        });
  }
}

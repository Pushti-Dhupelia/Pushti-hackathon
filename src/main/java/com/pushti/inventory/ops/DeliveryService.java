package com.pushti.inventory.ops;

import com.pushti.inventory.domain.enums.MovementType;
import com.pushti.inventory.domain.enums.OrderStatus;
import com.pushti.inventory.domain.model.Delivery;
import com.pushti.inventory.domain.model.DeliveryItem;
import com.pushti.inventory.domain.model.Location;
import com.pushti.inventory.domain.model.Product;
import com.pushti.inventory.domain.model.Warehouse;
import com.pushti.inventory.domain.repo.DeliveryRepository;
import com.pushti.inventory.domain.repo.LocationRepository;
import com.pushti.inventory.domain.repo.ProductRepository;
import com.pushti.inventory.domain.repo.WarehouseRepository;
import com.pushti.inventory.inventory.InventoryService;
import com.pushti.inventory.ops.dto.DeliveryRequest;
import com.pushti.inventory.ops.dto.DeliveryResponse;
import com.pushti.inventory.ops.dto.LineItemRequest;
import com.pushti.inventory.ops.dto.LineItemResponse;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeliveryService {
  private final DeliveryRepository deliveryRepository;
  private final ProductRepository productRepository;
  private final WarehouseRepository warehouseRepository;
  private final LocationRepository locationRepository;
  private final InventoryService inventoryService;

  public DeliveryService(
      DeliveryRepository deliveryRepository,
      ProductRepository productRepository,
      WarehouseRepository warehouseRepository,
      LocationRepository locationRepository,
      InventoryService inventoryService
  ) {
    this.deliveryRepository = deliveryRepository;
    this.productRepository = productRepository;
    this.warehouseRepository = warehouseRepository;
    this.locationRepository = locationRepository;
    this.inventoryService = inventoryService;
  }

  @Transactional(readOnly = true)
  public List<DeliveryResponse> list() {
    return deliveryRepository.findAll().stream().map(DeliveryService::toResponse).toList();
  }

  @Transactional
  public DeliveryResponse create(DeliveryRequest req) {
    Warehouse warehouse = warehouseRepository.findById(req.warehouseId()).orElseThrow(() -> new IllegalArgumentException("Warehouse not found"));
    OrderStatus status = req.status() == null ? OrderStatus.COMPLETED : req.status();

    Delivery delivery = new Delivery();
    delivery.setCustomer(req.customer().trim());
    delivery.setWarehouse(warehouse);
    delivery.setStatus(status);

    for (LineItemRequest itemReq : req.items()) {
      Product product = productRepository.findById(itemReq.productId())
          .orElseThrow(() -> new IllegalArgumentException("Product not found: " + itemReq.productId()));
      DeliveryItem item = new DeliveryItem();
      item.setDelivery(delivery);
      item.setProduct(product);
      item.setQuantity(itemReq.quantity());
      delivery.getItems().add(item);
    }

    Delivery saved = deliveryRepository.save(delivery);

    if (saved.getStatus() == OrderStatus.COMPLETED) {
      Location defaultLocation = defaultLocationForWarehouse(warehouse);
      for (DeliveryItem item : saved.getItems()) {
        inventoryService.applyDelta(item.getProduct(), defaultLocation, -item.getQuantity(), MovementType.DELIVERY);
      }
    }

    return toResponse(saved);
  }

  private static DeliveryResponse toResponse(Delivery d) {
    return new DeliveryResponse(
        d.getId(),
        d.getCustomer(),
        d.getWarehouse().getId(),
        d.getStatus(),
        d.getItems().stream().map(i -> new LineItemResponse(i.getId(), i.getProduct().getId(), i.getQuantity())).toList(),
        d.getCreatedAt(),
        d.getUpdatedAt()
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


package com.pushti.inventory.dashboard;

import com.pushti.inventory.dashboard.dto.DashboardResponse;
import com.pushti.inventory.domain.enums.OrderStatus;
import com.pushti.inventory.domain.model.Product;
import com.pushti.inventory.domain.repo.DeliveryRepository;
import com.pushti.inventory.domain.repo.InventoryRepository;
import com.pushti.inventory.domain.repo.ProductRepository;
import com.pushti.inventory.domain.repo.ReceiptRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {
  private final ProductRepository productRepository;
  private final InventoryRepository inventoryRepository;
  private final ReceiptRepository receiptRepository;
  private final DeliveryRepository deliveryRepository;

  public DashboardService(
      ProductRepository productRepository,
      InventoryRepository inventoryRepository,
      ReceiptRepository receiptRepository,
      DeliveryRepository deliveryRepository
  ) {
    this.productRepository = productRepository;
    this.inventoryRepository = inventoryRepository;
    this.receiptRepository = receiptRepository;
    this.deliveryRepository = deliveryRepository;
  }

  @Transactional(readOnly = true)
  public DashboardResponse get() {
    long totalProducts = productRepository.count();
    long pendingReceipts = receiptRepository.countByStatus(OrderStatus.PENDING);
    long pendingDeliveries = deliveryRepository.countByStatus(OrderStatus.PENDING);

    List<Product> products = productRepository.findAll();
    long lowStock = products.stream()
        .filter(p -> inventoryRepository.sumQuantityByProductId(p.getId()) <= 0)
        .count();

    return new DashboardResponse(totalProducts, lowStock, pendingReceipts, pendingDeliveries);
  }
}

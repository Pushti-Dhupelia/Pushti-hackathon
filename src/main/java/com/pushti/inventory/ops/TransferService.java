package com.pushti.inventory.ops;

import com.pushti.inventory.domain.enums.MovementType;
import com.pushti.inventory.domain.model.Location;
import com.pushti.inventory.domain.model.Product;
import com.pushti.inventory.domain.model.Transfer;
import com.pushti.inventory.domain.model.TransferItem;
import com.pushti.inventory.domain.repo.LocationRepository;
import com.pushti.inventory.domain.repo.ProductRepository;
import com.pushti.inventory.domain.repo.TransferRepository;
import com.pushti.inventory.inventory.InventoryService;
import com.pushti.inventory.ops.dto.LineItemRequest;
import com.pushti.inventory.ops.dto.LineItemResponse;
import com.pushti.inventory.ops.dto.TransferRequest;
import com.pushti.inventory.ops.dto.TransferResponse;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TransferService {
  private final TransferRepository transferRepository;
  private final ProductRepository productRepository;
  private final LocationRepository locationRepository;
  private final InventoryService inventoryService;

  public TransferService(
      TransferRepository transferRepository,
      ProductRepository productRepository,
      LocationRepository locationRepository,
      InventoryService inventoryService
  ) {
    this.transferRepository = transferRepository;
    this.productRepository = productRepository;
    this.locationRepository = locationRepository;
    this.inventoryService = inventoryService;
  }

  @Transactional(readOnly = true)
  public List<TransferResponse> list() {
    return transferRepository.findAll().stream().map(TransferService::toResponse).toList();
  }

  @Transactional
  public TransferResponse create(TransferRequest req) {
    if (req.sourceLocationId().equals(req.destinationLocationId())) {
      throw new IllegalArgumentException("sourceLocationId and destinationLocationId cannot be same");
    }

    Location source = locationRepository.findById(req.sourceLocationId())
        .orElseThrow(() -> new IllegalArgumentException("Source location not found"));
    Location dest = locationRepository.findById(req.destinationLocationId())
        .orElseThrow(() -> new IllegalArgumentException("Destination location not found"));

    Transfer transfer = new Transfer();
    transfer.setSourceLocation(source);
    transfer.setDestinationLocation(dest);

    for (LineItemRequest itemReq : req.items()) {
      Product product = productRepository.findById(itemReq.productId())
          .orElseThrow(() -> new IllegalArgumentException("Product not found: " + itemReq.productId()));
      TransferItem item = new TransferItem();
      item.setTransfer(transfer);
      item.setProduct(product);
      item.setQuantity(itemReq.quantity());
      transfer.getItems().add(item);
    }

    Transfer saved = transferRepository.save(transfer);

    for (TransferItem item : saved.getItems()) {
      inventoryService.applyDelta(item.getProduct(), source, -item.getQuantity(), MovementType.TRANSFER_OUT);
      inventoryService.applyDelta(item.getProduct(), dest, item.getQuantity(), MovementType.TRANSFER_IN);
    }

    return toResponse(saved);
  }

  private static TransferResponse toResponse(Transfer t) {
    return new TransferResponse(
        t.getId(),
        t.getSourceLocation().getId(),
        t.getDestinationLocation().getId(),
        t.getItems().stream().map(i -> new LineItemResponse(i.getId(), i.getProduct().getId(), i.getQuantity())).toList(),
        t.getCreatedAt(),
        t.getUpdatedAt()
    );
  }
}


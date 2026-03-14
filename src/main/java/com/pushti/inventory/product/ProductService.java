package com.pushti.inventory.product;

import com.pushti.inventory.domain.model.Product;
import com.pushti.inventory.domain.model.Category;
import com.pushti.inventory.domain.repo.CategoryRepository;
import com.pushti.inventory.domain.repo.ProductRepository;
import com.pushti.inventory.product.dto.ProductRequest;
import com.pushti.inventory.product.dto.ProductResponse;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductService {
  private final ProductRepository productRepository;
  private final CategoryRepository categoryRepository;

  public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository) {
    this.productRepository = productRepository;
    this.categoryRepository = categoryRepository;
  }

  @Transactional(readOnly = true)
  public List<ProductResponse> list(String skuQuery) {
    List<Product> products;
    if (skuQuery != null && !skuQuery.isBlank()) {
      products = productRepository.findBySkuContainingIgnoreCase(skuQuery.trim());
    } else {
      products = productRepository.findAll();
    }
    return products.stream().map(ProductService::toResponse).toList();
  }

  @Transactional
  public ProductResponse create(ProductRequest req) {
    String sku = req.sku().trim();
    if (productRepository.findBySku(sku).isPresent()) {
      throw new IllegalArgumentException("SKU already exists");
    }
    Category category = categoryRepository.findById(req.categoryId())
        .orElseThrow(() -> new IllegalArgumentException("Category not found"));
    Product p = new Product();
    p.setName(req.name().trim());
    p.setSku(sku);
    p.setCategory(category);
    p.setUnit(req.unit().trim());
    Product saved = productRepository.save(p);
    return toResponse(saved);
  }

  @Transactional
  public ProductResponse update(Long id, ProductRequest req) {
    Product p = productRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Product not found"));
    String sku = req.sku().trim();
    productRepository.findBySku(sku).ifPresent(existing -> {
      if (!existing.getId().equals(id)) {
        throw new IllegalArgumentException("SKU already exists");
      }
    });
    Category category = categoryRepository.findById(req.categoryId())
        .orElseThrow(() -> new IllegalArgumentException("Category not found"));
    p.setName(req.name().trim());
    p.setSku(sku);
    p.setCategory(category);
    p.setUnit(req.unit().trim());
    return toResponse(productRepository.save(p));
  }

  @Transactional
  public void delete(Long id) {
    if (!productRepository.existsById(id)) {
      throw new IllegalArgumentException("Product not found");
    }
    productRepository.deleteById(id);
  }

  private static ProductResponse toResponse(Product p) {
    return new ProductResponse(p.getId(), p.getName(), p.getSku(), p.getCategory().getId(), p.getUnit());
  }
}

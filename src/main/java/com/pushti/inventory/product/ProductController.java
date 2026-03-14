package com.pushti.inventory.product;

import com.pushti.inventory.common.ApiResponse;
import com.pushti.inventory.product.dto.ProductRequest;
import com.pushti.inventory.product.dto.ProductResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/products")
public class ProductController {

  private final ProductService productService;

  public ProductController(ProductService productService) {
    this.productService = productService;
  }

  @GetMapping
  public ApiResponse<List<ProductResponse>> list(@RequestParam(name = "sku", required = false) String sku) {
    return ApiResponse.ok(productService.list(sku));
  }

  @PostMapping
  public ApiResponse<ProductResponse> create(@Valid @RequestBody ProductRequest req) {
    return ApiResponse.ok(productService.create(req));
  }

  @PutMapping("/{id}")
  public ApiResponse<ProductResponse> update(@PathVariable Long id, @Valid @RequestBody ProductRequest req) {
    return ApiResponse.ok(productService.update(id, req));
  }

  @DeleteMapping("/{id}")
  public ApiResponse<String> delete(@PathVariable Long id) {
    productService.delete(id);
    return ApiResponse.ok("Deleted");
  }
}


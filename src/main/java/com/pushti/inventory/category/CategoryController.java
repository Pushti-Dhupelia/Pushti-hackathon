package com.pushti.inventory.category;

import com.pushti.inventory.category.dto.CategoryRequest;
import com.pushti.inventory.category.dto.CategoryResponse;
import com.pushti.inventory.common.ApiResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/categories")
public class CategoryController {
  private final CategoryService categoryService;

  public CategoryController(CategoryService categoryService) {
    this.categoryService = categoryService;
  }

  @GetMapping
  public ApiResponse<List<CategoryResponse>> list() {
    return ApiResponse.ok(categoryService.list());
  }

  @PostMapping
  public ApiResponse<CategoryResponse> create(@Valid @RequestBody CategoryRequest req) {
    return ApiResponse.ok(categoryService.create(req));
  }
}


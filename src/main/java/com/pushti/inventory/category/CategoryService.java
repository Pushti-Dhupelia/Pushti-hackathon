package com.pushti.inventory.category;

import com.pushti.inventory.domain.model.Category;
import com.pushti.inventory.domain.repo.CategoryRepository;
import com.pushti.inventory.category.dto.CategoryRequest;
import com.pushti.inventory.category.dto.CategoryResponse;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CategoryService {
  private final CategoryRepository categoryRepository;

  public CategoryService(CategoryRepository categoryRepository) {
    this.categoryRepository = categoryRepository;
  }

  @Transactional(readOnly = true)
  public List<CategoryResponse> list() {
    return categoryRepository.findAll().stream().map(CategoryService::toResponse).toList();
  }

  @Transactional
  public CategoryResponse create(CategoryRequest req) {
    String name = req.name().trim();
    categoryRepository.findByNameIgnoreCase(name).ifPresent(c -> {
      throw new IllegalArgumentException("Category already exists");
    });
    Category c = new Category();
    c.setName(name);
    return toResponse(categoryRepository.save(c));
  }

  private static CategoryResponse toResponse(Category c) {
    return new CategoryResponse(c.getId(), c.getName());
  }
}


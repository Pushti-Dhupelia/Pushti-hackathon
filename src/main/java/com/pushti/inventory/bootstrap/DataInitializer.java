package com.pushti.inventory.bootstrap;

import com.pushti.inventory.domain.model.Category;
import com.pushti.inventory.domain.model.Location;
import com.pushti.inventory.domain.model.Role;
import com.pushti.inventory.domain.model.Warehouse;
import com.pushti.inventory.domain.repo.CategoryRepository;
import com.pushti.inventory.domain.repo.LocationRepository;
import com.pushti.inventory.domain.repo.RoleRepository;
import com.pushti.inventory.domain.repo.WarehouseRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {
  private final WarehouseRepository warehouseRepository;
  private final LocationRepository locationRepository;
  private final RoleRepository roleRepository;
  private final CategoryRepository categoryRepository;

  public DataInitializer(
      WarehouseRepository warehouseRepository,
      LocationRepository locationRepository,
      RoleRepository roleRepository,
      CategoryRepository categoryRepository
  ) {
    this.warehouseRepository = warehouseRepository;
    this.locationRepository = locationRepository;
    this.roleRepository = roleRepository;
    this.categoryRepository = categoryRepository;
  }

  @Override
  public void run(String... args) {
    seedRoles();
    seedCategories();

    if (warehouseRepository.count() == 0) {
      Warehouse main = new Warehouse();
      main.setName("Main Warehouse");
      main.setLocation("HQ");
      Warehouse savedMain = warehouseRepository.save(main);

      Location mainDefault = new Location();
      mainDefault.setWarehouse(savedMain);
      mainDefault.setName("MAIN-DEFAULT");
      locationRepository.save(mainDefault);

      Warehouse secondary = new Warehouse();
      secondary.setName("Secondary Warehouse");
      secondary.setLocation("Branch");
      Warehouse savedSecondary = warehouseRepository.save(secondary);

      Location secDefault = new Location();
      secDefault.setWarehouse(savedSecondary);
      secDefault.setName("SEC-DEFAULT");
      locationRepository.save(secDefault);
    }
  }

  private void seedRoles() {
    roleRepository.findByRoleNameIgnoreCase("USER").orElseGet(() -> {
      Role r = new Role();
      r.setRoleName("USER");
      return roleRepository.save(r);
    });
    roleRepository.findByRoleNameIgnoreCase("ADMIN").orElseGet(() -> {
      Role r = new Role();
      r.setRoleName("ADMIN");
      return roleRepository.save(r);
    });
  }

  private void seedCategories() {
    categoryRepository.findByNameIgnoreCase("General").orElseGet(() -> {
      Category c = new Category();
      c.setName("General");
      return categoryRepository.save(c);
    });
  }
}

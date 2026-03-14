package com.pushti.inventory.domain.model;

import jakarta.persistence.*;

@Entity
@Table(
    name = "locations",
    uniqueConstraints = @UniqueConstraint(name = "uk_locations_warehouse_name", columnNames = {"warehouse_id", "name"})
)
public class Location extends BaseEntity {
  @ManyToOne(optional = false, fetch = FetchType.LAZY)
  @JoinColumn(name = "warehouse_id", nullable = false)
  private Warehouse warehouse;

  @Column(nullable = false)
  private String name;

  public Warehouse getWarehouse() {
    return warehouse;
  }

  public void setWarehouse(Warehouse warehouse) {
    this.warehouse = warehouse;
  }

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }
}


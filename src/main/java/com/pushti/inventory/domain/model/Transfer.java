package com.pushti.inventory.domain.model;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "transfers")
public class Transfer extends BaseEntity {
  @ManyToOne(optional = false, fetch = FetchType.LAZY)
  @JoinColumn(name = "source_location", nullable = false)
  private Location sourceLocation;

  @ManyToOne(optional = false, fetch = FetchType.LAZY)
  @JoinColumn(name = "destination_location", nullable = false)
  private Location destinationLocation;

  @OneToMany(mappedBy = "transfer", cascade = CascadeType.ALL, orphanRemoval = true)
  private List<TransferItem> items = new ArrayList<>();

  public Location getSourceLocation() {
    return sourceLocation;
  }

  public void setSourceLocation(Location sourceLocation) {
    this.sourceLocation = sourceLocation;
  }

  public Location getDestinationLocation() {
    return destinationLocation;
  }

  public void setDestinationLocation(Location destinationLocation) {
    this.destinationLocation = destinationLocation;
  }

  public List<TransferItem> getItems() {
    return items;
  }
}


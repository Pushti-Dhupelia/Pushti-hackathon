package com.pushti.inventory.domain.model;

import jakarta.persistence.*;

@Entity
@Table(
    name = "roles",
    uniqueConstraints = @UniqueConstraint(name = "uk_roles_role_name", columnNames = {"role_name"})
)
public class Role extends BaseEntity {
  @Column(name = "role_name", nullable = false)
  private String roleName;

  public String getRoleName() {
    return roleName;
  }

  public void setRoleName(String roleName) {
    this.roleName = roleName;
  }
}


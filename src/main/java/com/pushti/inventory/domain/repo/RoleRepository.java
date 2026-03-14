package com.pushti.inventory.domain.repo;

import com.pushti.inventory.domain.model.Role;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoleRepository extends JpaRepository<Role, Long> {
  Optional<Role> findByRoleNameIgnoreCase(String roleName);
}


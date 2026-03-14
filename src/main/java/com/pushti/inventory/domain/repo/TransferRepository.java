package com.pushti.inventory.domain.repo;

import com.pushti.inventory.domain.model.Transfer;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TransferRepository extends JpaRepository<Transfer, Long> {}

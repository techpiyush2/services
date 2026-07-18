package com.feedback.backend.repository;

import com.feedback.backend.model.PurchaseHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PurchaseHistoryRepository extends JpaRepository<PurchaseHistory, Long> {
    List<PurchaseHistory> findByTenantId(Long tenantId);
    List<PurchaseHistory> findAllByOrderByPurchaseDateDesc();
}

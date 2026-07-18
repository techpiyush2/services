package com.feedback.backend.repository;

import com.feedback.backend.model.AlertHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AlertHistoryRepository extends JpaRepository<AlertHistory, Long> {
    List<AlertHistory> findByTenantId(Long tenantId);
    List<AlertHistory> findByTenantIdOrderByCreatedAtDesc(Long tenantId);
}

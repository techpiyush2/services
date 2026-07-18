package com.feedback.backend.repository;

import com.feedback.backend.model.AlertRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AlertRuleRepository extends JpaRepository<AlertRule, Long> {
    List<AlertRule> findByTenantId(Long tenantId);
    List<AlertRule> findByTenantIdAndStatus(Long tenantId, String status);
}

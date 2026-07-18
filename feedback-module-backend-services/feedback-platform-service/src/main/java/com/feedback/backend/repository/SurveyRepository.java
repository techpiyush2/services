package com.feedback.backend.repository;

import com.feedback.backend.model.Survey;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SurveyRepository extends JpaRepository<Survey, Long> {
    List<Survey> findByTenantId(Long tenantId);
    List<Survey> findByTenantIdAndProjectId(Long tenantId, Long projectId);
    Optional<Survey> findByIdAndTenantId(Long id, Long tenantId);
    boolean existsByTenantIdAndProjectIdAndTitleIgnoreCase(Long tenantId, Long projectId, String title);
    long countByTenantId(Long tenantId);
}

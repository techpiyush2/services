package com.feedback.backend.repository;

import com.feedback.backend.model.Survey;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SurveyRepository extends JpaRepository<Survey, Long> {
    List<Survey> findByTenantId(Long tenantId);
    List<Survey> findByTenantIdAndProjectId(Long tenantId, Long projectId);
    long countByTenantId(Long tenantId);
}

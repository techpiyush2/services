package com.feedback.backend.repository;

import com.feedback.backend.model.Response;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ResponseRepository extends JpaRepository<Response, Long> {
    List<Response> findByTenantId(Long tenantId);
    List<Response> findBySurveyIdAndTenantId(Long surveyId, Long tenantId);
    long countByTenantId(Long tenantId);
}

package com.feedback.backend.repository;

import com.feedback.backend.model.Template;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TemplateRepository extends JpaRepository<Template, Long> {
    
    @Query("SELECT t FROM Template t WHERE t.tenantId = :tenantId OR t.tenantId IS NULL OR t.tenantId = 0")
    List<Template> findAvailableTemplates(@Param("tenantId") Long tenantId);
    
    List<Template> findByTenantId(Long tenantId);
}

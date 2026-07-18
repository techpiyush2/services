package com.feedback.backend.repository;

import com.feedback.backend.model.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {
    List<Project> findByTenantIdOrderByIdDesc(Long tenantId);
    List<Project> findByTenantIdAndStatusOrderByIdDesc(Long tenantId, String status);
    Optional<Project> findByIdAndTenantId(Long id, Long tenantId);
    boolean existsByTenantIdAndNameIgnoreCase(Long tenantId, String name);
}

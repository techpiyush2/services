package com.feedback.backend.repository;

import com.feedback.backend.model.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface RoleRepository extends JpaRepository<Role, Long> {
    List<Role> findByTenantIdOrderByNameAsc(Long tenantId);
    Optional<Role> findByIdAndTenantId(Long id, Long tenantId);
    Optional<Role> findByTenantIdAndCodeIgnoreCase(Long tenantId, String code);
    boolean existsByTenantIdAndCodeIgnoreCase(Long tenantId, String code);
}

package com.feedback.backend.repository;

import com.feedback.backend.model.Permission;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Collection;
import java.util.List;

public interface PermissionRepository extends JpaRepository<Permission, Long> {
    List<Permission> findByIdIn(Collection<Long> ids);
    java.util.Optional<Permission> findByCode(String code);
}

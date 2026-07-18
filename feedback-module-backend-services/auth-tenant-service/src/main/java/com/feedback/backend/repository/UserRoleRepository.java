package com.feedback.backend.repository;

import com.feedback.backend.model.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface UserRoleRepository extends JpaRepository<UserRole, Long> {
    List<UserRole> findByUserId(Long userId);
    boolean existsByUserIdAndRoleId(Long userId, Long roleId);
    void deleteByUserId(Long userId);

    @Query("select distinct p.code from UserRole ur join ur.role r join r.permissions p where ur.user.id = :userId and r.active = true")
    List<String> findEffectivePermissionCodes(@Param("userId") Long userId);
}

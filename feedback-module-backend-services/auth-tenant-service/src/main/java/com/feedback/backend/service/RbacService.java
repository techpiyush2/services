package com.feedback.backend.service;

import com.feedback.backend.model.*;
import com.feedback.backend.repository.*;
import com.feedback.backend.security.TenantContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service
public class RbacService {
    private final RoleRepository roles;
    private final PermissionRepository permissions;
    private final AccessModuleRepository modules;
    private final UserRoleRepository userRoles;
    private final UserRepository users;

    public RbacService(RoleRepository roles, PermissionRepository permissions, AccessModuleRepository modules,
                       UserRoleRepository userRoles, UserRepository users) {
        this.roles = roles; this.permissions = permissions; this.modules = modules;
        this.userRoles = userRoles; this.users = users;
    }

    private Long tenantId() {
        Long tenantId = TenantContext.getCurrentTenant();
        if (tenantId == null) throw new IllegalStateException("No active tenant");
        return tenantId;
    }

    public List<Role> listRoles() { return roles.findByTenantIdOrderByNameAsc(tenantId()); }
    public Map<String, Object> catalog() {
        return Map.of("modules", modules.findByActiveTrueOrderByDisplayOrderAsc(), "permissions", permissions.findAll());
    }
    public List<String> effectivePermissions(Long userId) {
        requireTenantUser(userId);
        return userRoles.findEffectivePermissionCodes(userId);
    }

    @Transactional
    public Role createRole(String code, String name, String description, Collection<Long> permissionIds) {
        Long tenantId = tenantId();
        String normalized = normalizeCode(code);
        if (roles.existsByTenantIdAndCodeIgnoreCase(tenantId, normalized)) throw new IllegalArgumentException("Role code already exists");
        Role role = new Role();
        role.setTenantId(tenantId); role.setCode(normalized); role.setName(name.trim()); role.setDescription(description);
        role.setPermissions(resolvePermissions(permissionIds));
        return roles.save(role);
    }

    @Transactional
    public Role updateRole(Long roleId, String name, String description, boolean active, Collection<Long> permissionIds) {
        Role role = tenantRole(roleId);
        role.setName(name.trim()); role.setDescription(description); role.setActive(active);
        role.setPermissions(resolvePermissions(permissionIds));
        return roles.save(role);
    }

    @Transactional
    public void deleteRole(Long roleId) {
        Role role = tenantRole(roleId);
        if (role.isSystemRole()) throw new IllegalArgumentException("System roles cannot be deleted");
        roles.delete(role);
    }

    @Transactional
    public List<String> assignRoles(Long userId, Collection<Long> roleIds) {
        User user = requireTenantUser(userId);
        List<Role> selected = roleIds.stream().map(this::tenantRole).toList();
        userRoles.deleteByUserId(userId);
        for (Role role : selected) {
            UserRole assignment = new UserRole(); assignment.setUser(user); assignment.setRole(role); userRoles.save(assignment);
        }
        return userRoles.findEffectivePermissionCodes(userId);
    }

    private User requireTenantUser(Long userId) {
        User user = users.findById(userId).orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (!Objects.equals(user.getTenantId(), tenantId())) throw new IllegalArgumentException("User not found");
        return user;
    }
    private Role tenantRole(Long roleId) { return roles.findByIdAndTenantId(roleId, tenantId()).orElseThrow(() -> new IllegalArgumentException("Role not found")); }
    private LinkedHashSet<Permission> resolvePermissions(Collection<Long> ids) {
        List<Permission> found = permissions.findByIdIn(ids == null ? List.of() : ids);
        if (ids != null && found.size() != new HashSet<>(ids).size()) throw new IllegalArgumentException("One or more permissions do not exist");
        return new LinkedHashSet<>(found);
    }
    private String normalizeCode(String code) {
        String value = code == null ? "" : code.trim().toUpperCase(Locale.ROOT).replaceAll("[^A-Z0-9_]+", "_");
        if (value.isBlank()) throw new IllegalArgumentException("Role code is invalid");
        return value;
    }
}

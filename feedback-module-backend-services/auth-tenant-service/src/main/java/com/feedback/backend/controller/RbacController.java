package com.feedback.backend.controller;

import com.feedback.backend.model.Role;
import com.feedback.backend.service.RbacService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.Collection;

@RestController
@RequestMapping("/api/rbac")
@PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
public class RbacController {
    private final RbacService service;
    public RbacController(RbacService service) { this.service = service; }

    @GetMapping("/roles") public Object roles() { return service.listRoles(); }
    @GetMapping("/catalog") public Object catalog() { return service.catalog(); }
    @GetMapping("/users/{userId}/permissions") public Object effective(@PathVariable Long userId) { return service.effectivePermissions(userId); }

    @PostMapping("/roles")
    public ResponseEntity<Role> create(@Valid @RequestBody RoleRequest request) {
        return ResponseEntity.ok(service.createRole(request.code(), request.name(), request.description(), request.permissionIds()));
    }

    @PutMapping("/roles/{roleId}")
    public ResponseEntity<Role> update(@PathVariable Long roleId, @Valid @RequestBody UpdateRoleRequest request) {
        return ResponseEntity.ok(service.updateRole(roleId, request.name(), request.description(), request.active(), request.permissionIds()));
    }

    @DeleteMapping("/roles/{roleId}")
    public ResponseEntity<Void> delete(@PathVariable Long roleId) { service.deleteRole(roleId); return ResponseEntity.noContent().build(); }

    @PutMapping("/users/{userId}/roles")
    public Object assign(@PathVariable Long userId, @Valid @RequestBody AssignRolesRequest request) {
        return java.util.Map.of("permissions", service.assignRoles(userId, request.roleIds()));
    }

    public record RoleRequest(@NotBlank @Size(max=60) String code, @NotBlank @Size(max=100) String name,
                              @Size(max=255) String description, @NotNull Collection<Long> permissionIds) {}
    public record UpdateRoleRequest(@NotBlank @Size(max=100) String name, @Size(max=255) String description,
                                    boolean active, @NotNull Collection<Long> permissionIds) {}
    public record AssignRolesRequest(@NotEmpty Collection<Long> roleIds) {}
}

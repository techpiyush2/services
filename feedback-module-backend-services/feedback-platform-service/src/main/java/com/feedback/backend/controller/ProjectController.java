package com.feedback.backend.controller;

import com.feedback.backend.model.Project;
import com.feedback.backend.repository.ProjectRepository;
import com.feedback.backend.security.TenantContext;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Email;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectRepository projectRepository;

    public ProjectController(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
    }

    @GetMapping
    public ResponseEntity<List<Project>> getProjects(@RequestParam(defaultValue = "ACTIVE") String status) {
        Long tenantId = requiredTenant();
        if ("ALL".equalsIgnoreCase(status)) return ResponseEntity.ok(projectRepository.findByTenantIdOrderByIdDesc(tenantId));
        String normalized = status.toUpperCase();
        if (!List.of("ACTIVE", "ARCHIVED").contains(normalized)) throw new IllegalArgumentException("Unsupported project status");
        return ResponseEntity.ok(projectRepository.findByTenantIdAndStatusOrderByIdDesc(tenantId, normalized));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Project> getProject(@PathVariable Long id) {
        return ResponseEntity.ok(findTenantProject(id));
    }

    @PostMapping
    public ResponseEntity<Project> createProject(@Valid @RequestBody ProjectRequest request) {
        Long tenantId = requiredTenant();
        if (projectRepository.existsByTenantIdAndNameIgnoreCase(tenantId, request.name().trim())) {
            throw new IllegalArgumentException("A project with this name already exists");
        }
        Project project = new Project();
        apply(project, request);
        project.setTenantId(tenantId);
        return ResponseEntity.ok(projectRepository.save(project));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Project> updateProject(@PathVariable Long id, @Valid @RequestBody ProjectRequest request) {
        Project project = findTenantProject(id);
        apply(project, request);
        return ResponseEntity.ok(projectRepository.save(project));
    }

    private void apply(Project project, ProjectRequest request) {
        project.setName(request.name().trim());
        project.setType(request.type().trim());
        project.setIcon(request.icon());
        project.setDescription(request.description() == null ? null : request.description().trim());
        project.setOwnerEmail(request.ownerEmail() == null ? null : request.ownerEmail().trim().toLowerCase());
        if (project.getStatus() == null) project.setStatus("ACTIVE");
        project.setLastModified(LocalDateTime.now().format(DateTimeFormatter.ofPattern("d MMM")));
    }

    private Long requiredTenant() {
        Long tenantId = TenantContext.getCurrentTenant();
        if (tenantId == null) throw new IllegalStateException("No active tenant");
        return tenantId;
    }

    private Project findTenantProject(Long id) {
        return projectRepository.findByIdAndTenantId(id, requiredTenant())
                .orElseThrow(() -> new IllegalArgumentException("Project not found"));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Project> changeStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String status = body.getOrDefault("status", "").toUpperCase();
        if (!List.of("ACTIVE", "ARCHIVED").contains(status)) throw new IllegalArgumentException("Status must be ACTIVE or ARCHIVED");
        Project project = findTenantProject(id);
        project.setStatus(status);
        project.setLastModified(LocalDateTime.now().format(DateTimeFormatter.ofPattern("d MMM")));
        return ResponseEntity.ok(projectRepository.save(project));
    }

    public record ProjectRequest(
            @NotBlank @Size(min=2, max=120) String name,
            @NotBlank @Size(max=80) String type,
            @NotBlank @Pattern(regexp="check|chart|message|clock|pin|shield|refresh", message="Unsupported project icon") String icon,
            @Size(max=500) String description,
            @Email @Size(max=160) String ownerEmail) {}

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<?> deleteProject(@PathVariable Long id) {
        Project project = findTenantProject(id);
        projectRepository.delete(project);
        return ResponseEntity.ok(Map.of("message", "Project deleted successfully"));
    }
}

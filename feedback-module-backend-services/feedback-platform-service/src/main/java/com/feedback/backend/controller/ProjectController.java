package com.feedback.backend.controller;

import com.feedback.backend.model.Project;
import com.feedback.backend.repository.ProjectRepository;
import com.feedback.backend.security.TenantContext;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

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
    public ResponseEntity<List<Project>> getProjects() {
        Long tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(projectRepository.findByTenantId(tenantId));
    }

    @PostMapping
    public ResponseEntity<Project> createProject(@RequestBody Project project) {
        Long tenantId = TenantContext.getCurrentTenant();
        project.setTenantId(tenantId);
        
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("d MMM");
        project.setLastModified(LocalDateTime.now().format(formatter));

        return ResponseEntity.ok(projectRepository.save(project));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<?> deleteProject(@PathVariable Long id) {
        Long tenantId = TenantContext.getCurrentTenant();
        Project project = projectRepository.findById(id)
                .filter(p -> p.getTenantId().equals(tenantId))
                .orElseThrow(() -> new IllegalArgumentException("Project not found"));

        projectRepository.delete(project);
        return ResponseEntity.ok(Map.of("message", "Project deleted successfully"));
    }
}

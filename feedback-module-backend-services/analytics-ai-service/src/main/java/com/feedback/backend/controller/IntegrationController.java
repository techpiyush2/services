package com.feedback.backend.controller;

import com.feedback.backend.model.Integration;
import com.feedback.backend.repository.IntegrationRepository;
import com.feedback.backend.security.TenantContext;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/integrations")
public class IntegrationController {

    private final IntegrationRepository integrationRepository;

    public IntegrationController(IntegrationRepository integrationRepository) {
        this.integrationRepository = integrationRepository;
    }

    @GetMapping
    public ResponseEntity<List<Integration>> getIntegrations() {
        Long tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(integrationRepository.findByTenantId(tenantId));
    }

    @PostMapping("/{id}/toggle")
    @Transactional
    public ResponseEntity<?> toggleIntegration(@PathVariable Long id) {
        Long tenantId = TenantContext.getCurrentTenant();
        Integration integration = integrationRepository.findById(id)
                .filter(i -> i.getTenantId().equals(tenantId))
                .orElseThrow(() -> new IllegalArgumentException("Integration not found"));

        integration.setConnected(!integration.isConnected());
        integrationRepository.save(integration);

        return ResponseEntity.ok(Map.of(
                "connected", integration.isConnected(),
                "name", integration.getName()
        ));
    }
}

package com.feedback.backend.controller;

import com.feedback.backend.model.Tenant;
import com.feedback.backend.repository.TenantRepository;
import com.feedback.backend.security.TenantContext;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/tenant")
public class TenantController {

    private final TenantRepository tenantRepository;

    public TenantController(TenantRepository tenantRepository) {
        this.tenantRepository = tenantRepository;
    }

    @PostMapping("/upgrade")
    public ResponseEntity<?> upgradePlan(@RequestBody Map<String, String> request) {
        Long tenantId = TenantContext.getCurrentTenant();
        if (tenantId == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "No active tenant in context"));
        }

        String plan = request.get("plan");
        if (plan == null || plan.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Plan name is required"));
        }

        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new IllegalArgumentException("Tenant not found"));

        tenant.setSubscriptionPlan(plan);
        // Set mock revenue based on the plan
        double revenue = 0.0;
        if ("Startup".equalsIgnoreCase(plan) || "Basic".equalsIgnoreCase(plan)) {
            revenue = 599.0;
        } else if ("Premium".equalsIgnoreCase(plan) || "Starter".equalsIgnoreCase(plan)) {
            revenue = 1499.0;
        } else if ("Enterprise".equalsIgnoreCase(plan)) {
            revenue = 4999.0;
        }
        tenant.setMonthlyRevenue(revenue);

        Tenant updated = tenantRepository.save(tenant);

        return ResponseEntity.ok(Map.of(
            "tenantId", updated.getId(),
            "tenantPlan", updated.getSubscriptionPlan(),
            "monthlyRevenue", updated.getMonthlyRevenue(),
            "message", "Plan upgraded successfully"
        ));
    }
}

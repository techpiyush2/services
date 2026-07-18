package com.feedback.backend.controller;

import com.feedback.backend.model.*;
import com.feedback.backend.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/superadmin")
public class SuperAdminController {

    private final TenantRepository tenantRepository;
    private final UserRepository userRepository;
    private final PurchaseHistoryRepository purchaseHistoryRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    public SuperAdminController(
            TenantRepository tenantRepository,
            UserRepository userRepository,
            PurchaseHistoryRepository purchaseHistoryRepository) {
        this.tenantRepository = tenantRepository;
        this.userRepository = userRepository;
        this.purchaseHistoryRepository = purchaseHistoryRepository;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<?> getSuperAdminDashboard() {
        List<Tenant> tenants = tenantRepository.findAll();
        
        long totalTenants = tenants.size();
        long totalUsers = userRepository.count();
        long totalSurveys = 0;
        long totalResponses = 0;

        try {
            // Get stats from survey microservice
            Map stats = restTemplate.getForObject("http://localhost:8082/api/surveys/global-stats", Map.class);
            if (stats != null) {
                totalSurveys = ((Number) stats.getOrDefault("surveysCount", 0)).longValue();
                totalResponses = ((Number) stats.getOrDefault("responsesCount", 0)).longValue();
            }
        } catch (Exception e) {
            // Fallback if microservice is down
        }
        
        double totalRevenue = 0;
        List<Map<String, Object>> tenantsList = new ArrayList<>();
        
        for (Tenant t : tenants) {
            double rev = t.getMonthlyRevenue() != null ? t.getMonthlyRevenue() : 0.0;
            totalRevenue += rev;
            
            long userCount = userRepository.countByTenantId(t.getId());
            long surveyCount = 0;
            long responseCount = 0;

            try {
                Map tenantStats = restTemplate.getForObject("http://localhost:8082/api/surveys/tenant-stats/" + t.getId(), Map.class);
                if (tenantStats != null) {
                    surveyCount = ((Number) tenantStats.getOrDefault("surveyCount", 0)).longValue();
                    responseCount = ((Number) tenantStats.getOrDefault("responseCount", 0)).longValue();
                }
            } catch (Exception e) {
                // Fallback
            }
            
            Map<String, Object> tData = new HashMap<>();
            tData.put("id", t.getId());
            tData.put("name", t.getName());
            tData.put("domain", t.getDomain());
            tData.put("subscriptionPlan", t.getSubscriptionPlan() != null ? t.getSubscriptionPlan() : "Free");
            tData.put("monthlyRevenue", rev);
            tData.put("userCount", userCount);
            tData.put("surveyCount", surveyCount);
            tData.put("responseCount", responseCount);
            
            tenantsList.add(tData);
        }
        
        Map<String, Object> response = new HashMap<>();
        response.put("tenantsCount", totalTenants);
        response.put("usersCount", totalUsers);
        response.put("surveysCount", totalSurveys);
        response.put("responsesCount", totalResponses);
        response.put("totalRevenue", totalRevenue);
        response.put("tenants", tenantsList);
        response.put("purchaseHistory", purchaseHistoryRepository.findAllByOrderByPurchaseDateDesc());
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/tenants/{tenantId}/details")
    public ResponseEntity<?> getTenantDetails(@PathVariable Long tenantId) {
        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new IllegalArgumentException("Tenant not found"));

        List<User> users = userRepository.findByTenantId(tenantId).stream().map(u -> {
            u.setPassword(null);
            return u;
        }).collect(Collectors.toList());

        List<?> surveys = new ArrayList<>();
        List<?> responses = new ArrayList<>();
        List<?> projects = new ArrayList<>();
        List<?> integrations = new ArrayList<>();
        List<?> alertRules = new ArrayList<>();

        try {
            surveys = restTemplate.getForObject("http://localhost:8082/api/surveys/tenant/" + tenantId, List.class);
            responses = restTemplate.getForObject("http://localhost:8082/api/responses/tenant/" + tenantId, List.class);
        } catch (Exception e) {
            // Fallback
        }

        try {
            integrations = restTemplate.getForObject("http://localhost:8083/api/integrations/tenant/" + tenantId, List.class);
            alertRules = restTemplate.getForObject("http://localhost:8083/api/alerts/tenant/" + tenantId, List.class);
        } catch (Exception e) {
            // Fallback
        }

        Map<String, Object> response = new HashMap<>();
        response.put("tenant", tenant);
        response.put("users", users);
        response.put("surveys", surveys);
        response.put("responses", responses);
        response.put("projects", projects);
        response.put("integrations", integrations);
        response.put("alertRules", alertRules);
        response.put("purchaseHistory", purchaseHistoryRepository.findByTenantId(tenantId));

        return ResponseEntity.ok(response);
    }
}

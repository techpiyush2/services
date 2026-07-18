package com.feedback.backend.controller;

import com.feedback.backend.model.AlertHistory;
import com.feedback.backend.model.AlertRule;
import com.feedback.backend.model.Response;
import com.feedback.backend.model.Survey;
import com.feedback.backend.repository.AlertHistoryRepository;
import com.feedback.backend.repository.AlertRuleRepository;
import com.feedback.backend.repository.SurveyRepository;
import com.feedback.backend.security.TenantContext;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/alerts")
public class AlertController {

    private final AlertRuleRepository alertRuleRepository;
    private final AlertHistoryRepository alertHistoryRepository;
    private final SurveyRepository surveyRepository;

    public AlertController(
            AlertRuleRepository alertRuleRepository,
            AlertHistoryRepository alertHistoryRepository,
            SurveyRepository surveyRepository) {
        this.alertRuleRepository = alertRuleRepository;
        this.alertHistoryRepository = alertHistoryRepository;
        this.surveyRepository = surveyRepository;
    }

    @GetMapping("/rules")
    public ResponseEntity<List<AlertRule>> getRules() {
        Long tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(alertRuleRepository.findByTenantId(tenantId));
    }

    @GetMapping("/history")
    public ResponseEntity<List<AlertHistory>> getHistory() {
        Long tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(alertHistoryRepository.findByTenantIdOrderByCreatedAtDesc(tenantId));
    }

    @PostMapping("/rules")
    public ResponseEntity<AlertRule> createRule(@RequestBody AlertRule rule) {
        Long tenantId = TenantContext.getCurrentTenant();
        rule.setTenantId(tenantId);
        rule.setTriggeredCount(0);
        rule.setStatus("active");
        return ResponseEntity.ok(alertRuleRepository.save(rule));
    }

    @PostMapping("/rules/{id}/toggle")
    @Transactional
    public ResponseEntity<?> toggleRule(@PathVariable Long id) {
        Long tenantId = TenantContext.getCurrentTenant();
        AlertRule rule = alertRuleRepository.findById(id)
                .filter(r -> r.getTenantId().equals(tenantId))
                .orElseThrow(() -> new IllegalArgumentException("Rule not found"));

        rule.setStatus(rule.getStatus().equalsIgnoreCase("active") ? "paused" : "active");
        alertRuleRepository.save(rule);

        return ResponseEntity.ok(Map.of("status", rule.getStatus()));
    }

    @DeleteMapping("/rules/{id}")
    @Transactional
    public ResponseEntity<?> deleteRule(@PathVariable Long id) {
        Long tenantId = TenantContext.getCurrentTenant();
        AlertRule rule = alertRuleRepository.findById(id)
                .filter(r -> r.getTenantId().equals(tenantId))
                .orElseThrow(() -> new IllegalArgumentException("Rule not found"));

        alertRuleRepository.delete(rule);
        return ResponseEntity.ok(Map.of("message", "Rule deleted successfully"));
    }

    @PostMapping("/evaluate-response")
    @Transactional
    public ResponseEntity<Void> evaluateResponse(
            @RequestParam Long tenantId,
            @RequestBody Response response) {
        
        List<AlertRule> rules = alertRuleRepository.findByTenantIdAndStatus(tenantId, "active");
        Survey survey = surveyRepository.findById(response.getSurveyId()).orElse(null);
        String surveyTitle = survey != null ? survey.getTitle() : "Survey #" + response.getSurveyId();

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

        for (AlertRule rule : rules) {
            boolean triggered = false;
            
            if (rule.getMetric().equalsIgnoreCase("NPS Score") && response.getScore() != null) {
                if (rule.getCondition().equalsIgnoreCase("Drops below") && response.getScore() < rule.getThreshold()) {
                    triggered = true;
                }
            } else if (rule.getMetric().equalsIgnoreCase("CSAT Score") && response.getScore() != null) {
                if (rule.getCondition().equalsIgnoreCase("Drops below") && response.getScore() < rule.getThreshold()) {
                    triggered = true;
                }
            } else if (rule.getMetric().equalsIgnoreCase("Negative Sentiment") && response.getSentiment() != null && response.getSentiment().equalsIgnoreCase("Negative")) {
                triggered = true;
            }

            if (triggered) {
                String message = String.format("Alert rule '%s' triggered. Detractor response received on '%s'. Score: %d. Sentiment: %s.",
                        rule.getName(), surveyTitle, response.getScore(), response.getSentiment());

                AlertHistory alert = AlertHistory.builder()
                        .ruleName(rule.getName())
                        .severity(response.getScore() != null && response.getScore() <= 4 ? "critical" : "high")
                        .message(message)
                        .time("Just now")
                        .createdAt(LocalDateTime.now())
                        .tenantId(tenantId)
                        .build();
                alertHistoryRepository.save(alert);

                rule.setTriggeredCount(rule.getTriggeredCount() + 1);
                rule.setLastTriggered(LocalDateTime.now().format(formatter));
                alertRuleRepository.save(rule);
            }
        }
        return ResponseEntity.ok().build();
    }
}

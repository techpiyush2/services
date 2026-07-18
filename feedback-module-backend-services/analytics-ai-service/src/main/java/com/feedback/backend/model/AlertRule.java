package com.feedback.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "alert_rules")
public class AlertRule {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String metric; // "NPS Score", "CSAT Score", "Negative Sentiment"

    @Column(nullable = false)
    private String condition; // "Drops below", "Exceeds"

    @Column(nullable = false)
    private Double threshold;

    @Column(columnDefinition = "TEXT")
    private String channelsJson; // e.g. ["Slack", "Email"]

    @Column(nullable = false)
    private String status; // "active", "paused"

    private int triggeredCount;
    private String lastTriggered;

    @Column(name = "tenant_id", nullable = false)
    private Long tenantId;

    // Constructors
    public AlertRule() {}

    public AlertRule(Long id, String name, String metric, String condition, Double threshold, String channelsJson, String status, int triggeredCount, String lastTriggered, Long tenantId) {
        this.id = id;
        this.name = name;
        this.metric = metric;
        this.condition = condition;
        this.threshold = threshold;
        this.channelsJson = channelsJson;
        this.status = status;
        this.triggeredCount = triggeredCount;
        this.lastTriggered = lastTriggered;
        this.tenantId = tenantId;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getMetric() { return metric; }
    public void setMetric(String metric) { this.metric = metric; }

    public String getCondition() { return condition; }
    public void setCondition(String condition) { this.condition = condition; }

    public Double getThreshold() { return threshold; }
    public void setThreshold(Double threshold) { this.threshold = threshold; }

    public String getChannelsJson() { return channelsJson; }
    public void setChannelsJson(String channelsJson) { this.channelsJson = channelsJson; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public int getTriggeredCount() { return triggeredCount; }
    public void setTriggeredCount(int triggeredCount) { this.triggeredCount = triggeredCount; }

    public String getLastTriggered() { return lastTriggered; }
    public void setLastTriggered(String lastTriggered) { this.lastTriggered = lastTriggered; }

    public Long getTenantId() { return tenantId; }
    public void setTenantId(Long tenantId) { this.tenantId = tenantId; }

    // Builder
    public static AlertRuleBuilder builder() {
        return new AlertRuleBuilder();
    }

    public static class AlertRuleBuilder {
        private Long id;
        private String name;
        private String metric;
        private String condition;
        private Double threshold;
        private String channelsJson;
        private String status;
        private int triggeredCount;
        private String lastTriggered;
        private Long tenantId;

        AlertRuleBuilder() {}

        public AlertRuleBuilder id(Long id) { this.id = id; return this; }
        public AlertRuleBuilder name(String name) { this.name = name; return this; }
        public AlertRuleBuilder metric(String metric) { this.metric = metric; return this; }
        public AlertRuleBuilder condition(String condition) { this.condition = condition; return this; }
        public AlertRuleBuilder threshold(Double threshold) { this.threshold = threshold; return this; }
        public AlertRuleBuilder channelsJson(String channelsJson) { this.channelsJson = channelsJson; return this; }
        public AlertRuleBuilder status(String status) { this.status = status; return this; }
        public AlertRuleBuilder triggeredCount(int triggeredCount) { this.triggeredCount = triggeredCount; return this; }
        public AlertRuleBuilder lastTriggered(String lastTriggered) { this.lastTriggered = lastTriggered; return this; }
        public AlertRuleBuilder tenantId(Long tenantId) { this.tenantId = tenantId; return this; }

        public AlertRule build() {
            return new AlertRule(id, name, metric, condition, threshold, channelsJson, status, triggeredCount, lastTriggered, tenantId);
        }
    }
}

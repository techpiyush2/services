package com.feedback.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "alert_history")
public class AlertHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String ruleName;

    @Column(nullable = false)
    private String severity; // "critical", "high", "medium", "low"

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    @Column(nullable = false)
    private String time; // Display string, e.g. "2 mins ago"

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "tenant_id", nullable = false)
    private Long tenantId;

    // Constructors
    public AlertHistory() {}

    public AlertHistory(Long id, String ruleName, String severity, String message, String time, LocalDateTime createdAt, Long tenantId) {
        this.id = id;
        this.ruleName = ruleName;
        this.severity = severity;
        this.message = message;
        this.time = time;
        this.createdAt = createdAt;
        this.tenantId = tenantId;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getRuleName() { return ruleName; }
    public void setRuleName(String ruleName) { this.ruleName = ruleName; }

    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getTime() { return time; }
    public void setTime(String time) { this.time = time; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public Long getTenantId() { return tenantId; }
    public void setTenantId(Long tenantId) { this.tenantId = tenantId; }

    // Builder
    public static AlertHistoryBuilder builder() {
        return new AlertHistoryBuilder();
    }

    public static class AlertHistoryBuilder {
        private Long id;
        private String ruleName;
        private String severity;
        private String message;
        private String time;
        private LocalDateTime createdAt;
        private Long tenantId;

        AlertHistoryBuilder() {}

        public AlertHistoryBuilder id(Long id) { this.id = id; return this; }
        public AlertHistoryBuilder ruleName(String ruleName) { this.ruleName = ruleName; return this; }
        public AlertHistoryBuilder severity(String severity) { this.severity = severity; return this; }
        public AlertHistoryBuilder message(String message) { this.message = message; return this; }
        public AlertHistoryBuilder time(String time) { this.time = time; return this; }
        public AlertHistoryBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }
        public AlertHistoryBuilder tenantId(Long tenantId) { this.tenantId = tenantId; return this; }

        public AlertHistory build() {
            return new AlertHistory(id, ruleName, severity, message, time, createdAt, tenantId);
        }
    }
}

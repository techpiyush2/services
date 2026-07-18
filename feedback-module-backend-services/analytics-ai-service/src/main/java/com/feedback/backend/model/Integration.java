package com.feedback.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "integrations")
public class Integration {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String category; // "CRM", "Notifications", "Project Mgmt", "Analytics", "Messaging", etc.

    @Column(nullable = false)
    private boolean connected;

    @Column(columnDefinition = "TEXT")
    private String configJson; // e.g. Webhook API urls, Auth tokens

    @Column(name = "tenant_id", nullable = false)
    private Long tenantId;

    // Constructors
    public Integration() {}

    public Integration(Long id, String name, String category, boolean connected, String configJson, Long tenantId) {
        this.id = id;
        this.name = name;
        this.category = category;
        this.connected = connected;
        this.configJson = configJson;
        this.tenantId = tenantId;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public boolean isConnected() { return connected; }
    public void setConnected(boolean connected) { this.connected = connected; }

    public String getConfigJson() { return configJson; }
    public void setConfigJson(String configJson) { this.configJson = configJson; }

    public Long getTenantId() { return tenantId; }
    public void setTenantId(Long tenantId) { this.tenantId = tenantId; }

    // Builder
    public static IntegrationBuilder builder() {
        return new IntegrationBuilder();
    }

    public static class IntegrationBuilder {
        private Long id;
        private String name;
        private String category;
        private boolean connected;
        private String configJson;
        private Long tenantId;

        IntegrationBuilder() {}

        public IntegrationBuilder id(Long id) { this.id = id; return this; }
        public IntegrationBuilder name(String name) { this.name = name; return this; }
        public IntegrationBuilder category(String category) { this.category = category; return this; }
        public IntegrationBuilder connected(boolean connected) { this.connected = connected; return this; }
        public IntegrationBuilder configJson(String configJson) { this.configJson = configJson; return this; }
        public IntegrationBuilder tenantId(Long tenantId) { this.tenantId = tenantId; return this; }

        public Integration build() {
            return new Integration(id, name, category, connected, configJson, tenantId);
        }
    }
}

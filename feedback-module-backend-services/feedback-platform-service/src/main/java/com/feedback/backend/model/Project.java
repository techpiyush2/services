package com.feedback.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "projects")
public class Project {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String type; // "Customer CSAT", "NPS", "Employee feedback", "Others", etc.

    private String icon; // "chart", "message", "clock", "pin", "shield", etc.

    @Column(name = "last_modified")
    private String lastModified; // e.g. "16 Apr" or display date

    @Column(name = "tenant_id", nullable = false)
    private Long tenantId;

    @Column(length = 500)
    private String description;

    @Column(name = "owner_email", length = 160)
    private String ownerEmail;

    @Column(nullable = false, length = 20)
    private String status = "ACTIVE";

    // Constructors
    public Project() {}

    public Project(Long id, String name, String type, String icon, String lastModified, Long tenantId) {
        this.id = id;
        this.name = name;
        this.type = type;
        this.icon = icon;
        this.lastModified = lastModified;
        this.tenantId = tenantId;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }

    public String getLastModified() { return lastModified; }
    public void setLastModified(String lastModified) { this.lastModified = lastModified; }

    public Long getTenantId() { return tenantId; }
    public void setTenantId(Long tenantId) { this.tenantId = tenantId; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getOwnerEmail() { return ownerEmail; }
    public void setOwnerEmail(String ownerEmail) { this.ownerEmail = ownerEmail; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    // Builder
    public static ProjectBuilder builder() {
        return new ProjectBuilder();
    }

    public static class ProjectBuilder {
        private Long id;
        private String name;
        private String type;
        private String icon;
        private String lastModified;
        private Long tenantId;

        ProjectBuilder() {}

        public ProjectBuilder id(Long id) { this.id = id; return this; }
        public ProjectBuilder name(String name) { this.name = name; return this; }
        public ProjectBuilder type(String type) { this.type = type; return this; }
        public ProjectBuilder icon(String icon) { this.icon = icon; return this; }
        public ProjectBuilder lastModified(String lastModified) { this.lastModified = lastModified; return this; }
        public ProjectBuilder tenantId(Long tenantId) { this.tenantId = tenantId; return this; }

        public Project build() {
            return new Project(id, name, type, icon, lastModified, tenantId);
        }
    }
}

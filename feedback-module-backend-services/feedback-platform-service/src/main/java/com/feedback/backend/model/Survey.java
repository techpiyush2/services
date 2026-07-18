package com.feedback.backend.model;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;
import java.time.Instant;

@Entity
@Table(name = "surveys")
public class Survey {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private String status; // "Draft", "Active", "Paused", "Closed"

    @Column(nullable = false)
    private String type; // "NPS", "CSAT", "CES", "Custom"

    @OneToMany(cascade = CascadeType.ALL, fetch = FetchType.LAZY, mappedBy = "surveyId")
    private List<Question> questions = new ArrayList<>();

    @Column(name = "tenant_id", nullable = false)
    private Long tenantId;

    @Column(name = "project_id")
    private Long projectId;

    @Column(name = "theme_id", length = 60)
    private String themeId;

    @Column(name = "anonymous", nullable = false)
    private boolean anonymous;

    @Column(name = "version_number", nullable = false)
    private int versionNumber = 1;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PreUpdate void preUpdate() { updatedAt = Instant.now(); }

    // Constructors
    public Survey() {}

    public Survey(Long id, String title, String description, String status, String type, List<Question> questions, Long tenantId, Long projectId) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.status = status;
        this.type = type;
        this.questions = questions != null ? questions : new ArrayList<>();
        this.tenantId = tenantId;
        this.projectId = projectId;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public List<Question> getQuestions() { return questions; }
    public void setQuestions(List<Question> questions) { this.questions = questions; }

    public Long getTenantId() { return tenantId; }
    public void setTenantId(Long tenantId) { this.tenantId = tenantId; }

    public Long getProjectId() { return projectId; }
    public void setProjectId(Long projectId) { this.projectId = projectId; }
    public String getThemeId() { return themeId; }
    public void setThemeId(String themeId) { this.themeId = themeId; }
    public boolean isAnonymous() { return anonymous; }
    public void setAnonymous(boolean anonymous) { this.anonymous = anonymous; }
    public int getVersionNumber() { return versionNumber; }
    public void setVersionNumber(int versionNumber) { this.versionNumber = versionNumber; }
    public Instant getUpdatedAt() { return updatedAt; }

    // Builder
    public static SurveyBuilder builder() {
        return new SurveyBuilder();
    }

    public static class SurveyBuilder {
        private Long id;
        private String title;
        private String description;
        private String status;
        private String type;
        private List<Question> questions = new ArrayList<>();
        private Long tenantId;
        private Long projectId;

        SurveyBuilder() {}

        public SurveyBuilder id(Long id) { this.id = id; return this; }
        public SurveyBuilder title(String title) { this.title = title; return this; }
        public SurveyBuilder description(String description) { this.description = description; return this; }
        public SurveyBuilder status(String status) { this.status = status; return this; }
        public SurveyBuilder type(String type) { this.type = type; return this; }
        public SurveyBuilder questions(List<Question> questions) { this.questions = questions; return this; }
        public SurveyBuilder tenantId(Long tenantId) { this.tenantId = tenantId; return this; }
        public SurveyBuilder projectId(Long projectId) { this.projectId = projectId; return this; }

        public Survey build() {
            return new Survey(id, title, description, status, type, questions, tenantId, projectId);
        }
    }
}

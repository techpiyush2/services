package com.feedback.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "templates")
public class Template {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private String category;

    private String gradient;

    @Column(name = "icon_color")
    private String iconColor;

    @Column(name = "questions_count")
    private Integer questionsCount;

    @Column(name = "questions_json", columnDefinition = "TEXT")
    private String questionsJson;

    @Column(name = "tenant_id")
    private Long tenantId; // null or 0L indicates a system-wide predefined template

    public Template() {}

    public Template(Long id, String name, String description, String category, String gradient, String iconColor, Integer questionsCount, String questionsJson, Long tenantId) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.category = category;
        this.gradient = gradient;
        this.iconColor = iconColor;
        this.questionsCount = questionsCount;
        this.questionsJson = questionsJson;
        this.tenantId = tenantId;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getGradient() { return gradient; }
    public void setGradient(String gradient) { this.gradient = gradient; }

    public String getIconColor() { return iconColor; }
    public void setIconColor(String iconColor) { this.iconColor = iconColor; }

    public Integer getQuestionsCount() { return questionsCount; }
    public void setQuestionsCount(Integer questionsCount) { this.questionsCount = questionsCount; }

    public String getQuestionsJson() { return questionsJson; }
    public void setQuestionsJson(String questionsJson) { this.questionsJson = questionsJson; }

    public Long getTenantId() { return tenantId; }
    public void setTenantId(Long tenantId) { this.tenantId = tenantId; }

    public static TemplateBuilder builder() {
        return new TemplateBuilder();
    }

    public static class TemplateBuilder {
        private Long id;
        private String name;
        private String description;
        private String category;
        private String gradient;
        private String iconColor;
        private Integer questionsCount;
        private String questionsJson;
        private Long tenantId;

        TemplateBuilder() {}

        public TemplateBuilder id(Long id) { this.id = id; return this; }
        public TemplateBuilder name(String name) { this.name = name; return this; }
        public TemplateBuilder description(String description) { this.description = description; return this; }
        public TemplateBuilder category(String category) { this.category = category; return this; }
        public TemplateBuilder gradient(String gradient) { this.gradient = gradient; return this; }
        public TemplateBuilder iconColor(String iconColor) { this.iconColor = iconColor; return this; }
        public TemplateBuilder questionsCount(Integer questionsCount) { this.questionsCount = questionsCount; return this; }
        public TemplateBuilder questionsJson(String questionsJson) { this.questionsJson = questionsJson; return this; }
        public TemplateBuilder tenantId(Long tenantId) { this.tenantId = tenantId; return this; }

        public Template build() {
            return new Template(id, name, description, category, gradient, iconColor, questionsCount, questionsJson, tenantId);
        }
    }
}

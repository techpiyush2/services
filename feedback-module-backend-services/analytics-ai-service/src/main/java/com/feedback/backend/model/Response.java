package com.feedback.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "responses")
public class Response {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "survey_id", nullable = false)
    private Long surveyId;

    private Integer score; // For numeric scores (like NPS 0-10, CSAT 1-5)

    @Column(columnDefinition = "TEXT")
    private String feedbackText;

    private String sentiment; // "Positive", "Neutral", "Negative"

    @Column(columnDefinition = "TEXT")
    private String respondentDetailsJson; // e.g. {"name": "Akash", "email": "akash@example.com"}

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "tenant_id", nullable = false)
    private Long tenantId;

    // Constructors
    public Response() {}

    public Response(Long id, Long surveyId, Integer score, String feedbackText, String sentiment, String respondentDetailsJson, LocalDateTime createdAt, Long tenantId) {
        this.id = id;
        this.surveyId = surveyId;
        this.score = score;
        this.feedbackText = feedbackText;
        this.sentiment = sentiment;
        this.respondentDetailsJson = respondentDetailsJson;
        this.createdAt = createdAt;
        this.tenantId = tenantId;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getSurveyId() { return surveyId; }
    public void setSurveyId(Long surveyId) { this.surveyId = surveyId; }

    public Integer getScore() { return score; }
    public void setScore(Integer score) { this.score = score; }

    public String getFeedbackText() { return feedbackText; }
    public void setFeedbackText(String feedbackText) { this.feedbackText = feedbackText; }

    public String getSentiment() { return sentiment; }
    public void setSentiment(String sentiment) { this.sentiment = sentiment; }

    public String getRespondentDetailsJson() { return respondentDetailsJson; }
    public void setRespondentDetailsJson(String respondentDetailsJson) { this.respondentDetailsJson = respondentDetailsJson; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public Long getTenantId() { return tenantId; }
    public void setTenantId(Long tenantId) { this.tenantId = tenantId; }

    // Builder
    public static ResponseBuilder builder() {
        return new ResponseBuilder();
    }

    public static class ResponseBuilder {
        private Long id;
        private Long surveyId;
        private Integer score;
        private String feedbackText;
        private String sentiment;
        private String respondentDetailsJson;
        private LocalDateTime createdAt;
        private Long tenantId;

        ResponseBuilder() {}

        public ResponseBuilder id(Long id) { this.id = id; return this; }
        public ResponseBuilder surveyId(Long surveyId) { this.surveyId = surveyId; return this; }
        public ResponseBuilder score(Integer score) { this.score = score; return this; }
        public ResponseBuilder feedbackText(String feedbackText) { this.feedbackText = feedbackText; return this; }
        public ResponseBuilder sentiment(String sentiment) { this.sentiment = sentiment; return this; }
        public ResponseBuilder respondentDetailsJson(String respondentDetailsJson) { this.respondentDetailsJson = respondentDetailsJson; return this; }
        public ResponseBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }
        public ResponseBuilder tenantId(Long tenantId) { this.tenantId = tenantId; return this; }

        public Response build() {
            return new Response(id, surveyId, score, feedbackText, sentiment, respondentDetailsJson, createdAt, tenantId);
        }
    }
}

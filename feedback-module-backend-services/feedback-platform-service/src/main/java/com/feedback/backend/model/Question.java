package com.feedback.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "questions")
public class Question {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "survey_id", nullable = false)
    private Long surveyId;

    @Column(nullable = false)
    private String text;

    @Column(nullable = false)
    private String type; // "NPS", "Rating", "MCQ", "Text"

    @Column(columnDefinition = "TEXT")
    private String optionsJson; // Option items serialized as JSON e.g. ["Excellent", "Good", "Poor"]

    private int sequence;

    @Column(nullable = false)
    private boolean required;

    @Column(name = "settings_json", columnDefinition = "TEXT")
    private String settingsJson;

    // Constructors
    public Question() {}

    public Question(Long id, Long surveyId, String text, String type, String optionsJson, int sequence) {
        this.id = id;
        this.surveyId = surveyId;
        this.text = text;
        this.type = type;
        this.optionsJson = optionsJson;
        this.sequence = sequence;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getSurveyId() { return surveyId; }
    public void setSurveyId(Long surveyId) { this.surveyId = surveyId; }

    public String getText() { return text; }
    public void setText(String text) { this.text = text; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getOptionsJson() { return optionsJson; }
    public void setOptionsJson(String optionsJson) { this.optionsJson = optionsJson; }

    public int getSequence() { return sequence; }
    public void setSequence(int sequence) { this.sequence = sequence; }
    public boolean isRequired() { return required; }
    public void setRequired(boolean required) { this.required = required; }
    public String getSettingsJson() { return settingsJson; }
    public void setSettingsJson(String settingsJson) { this.settingsJson = settingsJson; }

    // Builder
    public static QuestionBuilder builder() {
        return new QuestionBuilder();
    }

    public static class QuestionBuilder {
        private Long id;
        private Long surveyId;
        private String text;
        private String type;
        private String optionsJson;
        private int sequence;

        QuestionBuilder() {}

        public QuestionBuilder id(Long id) { this.id = id; return this; }
        public QuestionBuilder surveyId(Long surveyId) { this.surveyId = surveyId; return this; }
        public QuestionBuilder text(String text) { this.text = text; return this; }
        public QuestionBuilder type(String type) { this.type = type; return this; }
        public QuestionBuilder optionsJson(String optionsJson) { this.optionsJson = optionsJson; return this; }
        public QuestionBuilder sequence(int sequence) { this.sequence = sequence; return this; }

        public Question build() {
            return new Question(id, surveyId, text, type, optionsJson, sequence);
        }
    }
}

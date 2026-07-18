package com.feedback.backend.controller;

import com.feedback.backend.model.Response;
import com.feedback.backend.model.Survey;
import com.feedback.backend.service.ResponseService;
import com.feedback.backend.service.SurveyService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/feedback")
public class ResponseController {

    private final ResponseService responseService;
    private final SurveyService surveyService;

    public ResponseController(ResponseService responseService, SurveyService surveyService) {
        this.responseService = responseService;
        this.surveyService = surveyService;
    }

    // Secure inbox for current authenticated tenant
    @GetMapping("/inbox")
    public ResponseEntity<List<Response>> getFeedbackInbox(
            @RequestParam(required = false) String sentiment,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(responseService.getTenantResponses(sentiment, search));
    }

    // Public endpoint to retrieve survey questions for respondents
    @GetMapping("/survey/{id}")
    public ResponseEntity<Survey> getPublicSurvey(@PathVariable Long id) {
        return surveyService.getSurveyById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Public endpoint to submit feedback responses (no auth required)
    @PostMapping("/submit")
    public ResponseEntity<?> submitFeedback(
            @RequestHeader(name = "X-Tenant-ID", required = false) Long tenantIdHeader,
            @RequestBody SubmitResponseRequest request) {
        if (request.getSurveyId() == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Survey ID is required"));
        }

        try {
            Response response = responseService.submitResponse(
                    request.getSurveyId(),
                    request.getScore(),
                    request.getFeedbackText(),
                    request.getRespondentJson(),
                    tenantIdHeader
            );
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    public static class SubmitResponseRequest {
        private Long surveyId;
        private Integer score;
        private String feedbackText;
        private String respondentJson;

        public SubmitResponseRequest() {}

        public Long getSurveyId() { return surveyId; }
        public void setSurveyId(Long surveyId) { this.surveyId = surveyId; }

        public Integer getScore() { return score; }
        public void setScore(Integer score) { this.score = score; }

        public String getFeedbackText() { return feedbackText; }
        public void setFeedbackText(String feedbackText) { this.feedbackText = feedbackText; }

        public String getRespondentJson() { return respondentJson; }
        public void setRespondentJson(String respondentJson) { this.respondentJson = respondentJson; }
    }
}

package com.feedback.backend.service;

import com.feedback.backend.model.Response;
import com.feedback.backend.model.Survey;
import com.feedback.backend.repository.ResponseRepository;
import com.feedback.backend.repository.SurveyRepository;
import com.feedback.backend.security.TenantContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ResponseService {

    private final ResponseRepository responseRepository;
    private final SurveyRepository surveyRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    public ResponseService(
            ResponseRepository responseRepository,
            SurveyRepository surveyRepository) {
        this.responseRepository = responseRepository;
        this.surveyRepository = surveyRepository;
    }

    public List<Response> getTenantResponses(String sentiment, String search) {
        Long tenantId = TenantContext.getCurrentTenant();
        List<Response> list = responseRepository.findByTenantId(tenantId);

        return list.stream()
                .filter(r -> sentiment == null || sentiment.equalsIgnoreCase("all") || r.getSentiment().equalsIgnoreCase(sentiment))
                .filter(r -> {
                    if (search == null || search.trim().isEmpty()) return true;
                    String text = r.getFeedbackText() != null ? r.getFeedbackText().toLowerCase() : "";
                    String details = r.getRespondentDetailsJson() != null ? r.getRespondentDetailsJson().toLowerCase() : "";
                    String term = search.toLowerCase();
                    return text.contains(term) || details.contains(term);
                })
                .collect(Collectors.toList());
    }

    @Transactional
    public Response submitResponse(Long surveyId, Integer score, String feedbackText, String respondentJson, Long tenantIdOverride) {
        // Resolve tenant ID
        Long tenantId = tenantIdOverride;
        if (tenantId == null) {
            // Find tenant from survey if not passed explicitly in header
            Survey survey = surveyRepository.findById(surveyId)
                    .orElseThrow(() -> new IllegalArgumentException("Survey not found"));
            tenantId = survey.getTenantId();
        }

        // 1. Analyze Sentiment
        String sentiment = analyzeSentiment(feedbackText);

        // 2. Build and save response
        Response response = Response.builder()
                .surveyId(surveyId)
                .score(score)
                .feedbackText(feedbackText)
                .sentiment(sentiment)
                .respondentDetailsJson(respondentJson)
                .createdAt(LocalDateTime.now())
                .tenantId(tenantId)
                .build();
        response = responseRepository.save(response);

        // 3. Evaluate Alerts
        evaluateAlerts(response, tenantId);

        return response;
    }

    private String analyzeSentiment(String text) {
        if (text == null || text.trim().isEmpty()) {
            return "Neutral";
        }
        String clean = text.toLowerCase();
        
        // Positive keywords
        if (clean.contains("great") || clean.contains("excellent") || clean.contains("love") || 
            clean.contains("awesome") || clean.contains("perfect") || clean.contains("good") || 
            clean.contains("satisfied") || clean.contains("happy") || clean.contains("best")) {
            return "Positive";
        }
        
        // Negative keywords
        if (clean.contains("bad") || clean.contains("poor") || clean.contains("worst") || 
            clean.contains("hate") || clean.contains("issue") || clean.contains("slow") || 
            clean.contains("broken") || clean.contains("fail") || clean.contains("difficult") || 
            clean.contains("bug") || clean.contains("error") || clean.contains("frustrat")) {
            return "Negative";
        }

        return "Neutral";
    }

    private void evaluateAlerts(Response response, Long tenantId) {
        try {
            restTemplate.postForObject("http://localhost:8083/api/alerts/evaluate-response?tenantId=" + tenantId, response, Void.class);
        } catch (Exception e) {
            System.err.println("Failed to evaluate alerts in analytics service: " + e.getMessage());
        }
    }
}

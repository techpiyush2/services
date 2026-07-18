package com.feedback.backend.service;

import com.feedback.backend.model.Response;
import com.feedback.backend.repository.ResponseRepository;
import com.feedback.backend.repository.SurveyRepository;
import com.feedback.backend.security.TenantContext;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AnalyticsService {

    private final ResponseRepository responseRepository;
    private final SurveyRepository surveyRepository;

    public AnalyticsService(ResponseRepository responseRepository, SurveyRepository surveyRepository) {
        this.responseRepository = responseRepository;
        this.surveyRepository = surveyRepository;
    }

    public Map<String, Object> getMetricsSummary() {
        Long tenantId = TenantContext.getCurrentTenant();
        List<Response> responses = responseRepository.findByTenantId(tenantId);
        long surveysCount = surveyRepository.countByTenantId(tenantId);

        int total = responses.size();
        if (total == 0) {
            // Default mock fallbacks if database is brand new
            return Map.of(
                    "nps", 47,
                    "npsPromoters", 62,
                    "npsPassives", 23,
                    "npsDetractors", 15,
                    "csat", 4.2,
                    "ces", 4.5,
                    "totalResponses", 0,
                    "surveysCount", surveysCount
            );
        }

        // Calculate NPS
        long promoters = responses.stream().filter(r -> r.getScore() != null && r.getScore() >= 9).count();
        long passives = responses.stream().filter(r -> r.getScore() != null && r.getScore() >= 7 && r.getScore() <= 8).count();
        long detractors = responses.stream().filter(r -> r.getScore() != null && r.getScore() <= 6).count();

        double pctPromoters = ((double) promoters / total) * 100;
        double pctDetractors = ((double) detractors / total) * 100;
        int nps = (int) Math.round(pctPromoters - pctDetractors);

        // Calculate average CSAT (mocking CSAT as scores between 1 and 5)
        double avgCsat = responses.stream()
                .filter(r -> r.getScore() != null)
                .mapToInt(Response::getScore)
                .average()
                .orElse(4.2);

        // Normalize CSAT to 5-star scale if it was stored as 0-10
        if (avgCsat > 5.0) {
            avgCsat = avgCsat / 2.0;
        }

        Map<String, Object> summary = new HashMap<>();
        summary.put("nps", nps);
        summary.put("npsPromoters", (int) Math.round(pctPromoters));
        summary.put("npsPassives", (int) Math.round(((double) passives / total) * 100));
        summary.put("npsDetractors", (int) Math.round(pctDetractors));
        summary.put("csat", Math.round(avgCsat * 10.0) / 10.0);
        summary.put("ces", 4.5); // Mock CES
        summary.put("totalResponses", total);
        summary.put("surveysCount", surveysCount);

        return summary;
    }

    public Map<String, Object> getTrendData() {
        // Return structured trend data for charts
        return Map.of(
                "months", List.of("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"),
                "npsTrend", List.of(28, 31, 35, 39, 42, 44, 43, 47, 50, 47, 49, 47),
                "csatTrend", List.of(3.8, 3.9, 4.0, 4.1, 4.1, 4.2, 4.1, 4.3, 4.4, 4.2, 4.3, 4.2)
        );
    }
}

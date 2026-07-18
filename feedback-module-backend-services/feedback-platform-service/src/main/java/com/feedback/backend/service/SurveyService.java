package com.feedback.backend.service;

import com.feedback.backend.model.Question;
import com.feedback.backend.model.Survey;
import com.feedback.backend.repository.QuestionRepository;
import com.feedback.backend.repository.SurveyRepository;
import com.feedback.backend.security.TenantContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class SurveyService {

    private final SurveyRepository surveyRepository;
    private final QuestionRepository questionRepository;

    public SurveyService(SurveyRepository surveyRepository, QuestionRepository questionRepository) {
        this.surveyRepository = surveyRepository;
        this.questionRepository = questionRepository;
    }

    public List<Survey> getTenantSurveys() {
        Long tenantId = TenantContext.getCurrentTenant();
        return surveyRepository.findByTenantId(tenantId);
    }

    public List<Survey> getTenantSurveysByProject(Long projectId) {
        Long tenantId = TenantContext.getCurrentTenant();
        return surveyRepository.findByTenantIdAndProjectId(tenantId, projectId);
    }

    public Optional<Survey> getSurveyById(Long id) {
        Long tenantId = TenantContext.getCurrentTenant();
        return surveyRepository.findById(id)
                .filter(s -> s.getTenantId().equals(tenantId));
    }

    @Transactional
    public Survey createSurvey(Survey survey) {
        Long tenantId = TenantContext.getCurrentTenant();
        survey.setTenantId(tenantId);

        // Disconnect question objects from payload to save parent first
        List<Question> questions = survey.getQuestions();
        survey.setQuestions(null);
        
        final Survey savedSurvey = surveyRepository.save(survey);

        if (questions != null && !questions.isEmpty()) {
            for (int i = 0; i < questions.size(); i++) {
                Question q = questions.get(i);
                q.setSurveyId(savedSurvey.getId());
                q.setSequence(i);
                questionRepository.save(q);
            }
        }

        // Reload survey with questions populated
        savedSurvey.setQuestions(questionRepository.findBySurveyIdOrderBySequenceAsc(savedSurvey.getId()));
        return savedSurvey;
    }

    @Transactional
    public Survey updateSurvey(Long id, Survey updatedSurvey) {
        Long tenantId = TenantContext.getCurrentTenant();
        Survey survey = surveyRepository.findById(id)
                .filter(s -> s.getTenantId().equals(tenantId))
                .orElseThrow(() -> new IllegalArgumentException("Survey not found or access denied"));

        survey.setTitle(updatedSurvey.getTitle());
        survey.setDescription(updatedSurvey.getDescription());
        survey.setStatus(updatedSurvey.getStatus());
        survey.setType(updatedSurvey.getType());
        survey.setProjectId(updatedSurvey.getProjectId());

        // Clear existing questions and save new ones
        questionRepository.deleteBySurveyId(survey.getId());

        List<Question> questions = updatedSurvey.getQuestions();
        if (questions != null && !questions.isEmpty()) {
            for (int i = 0; i < questions.size(); i++) {
                Question q = questions.get(i);
                q.setId(null); // Ensure they are saved as new rows
                q.setSurveyId(survey.getId());
                q.setSequence(i);
                questionRepository.save(q);
            }
        }

        Survey savedSurvey = surveyRepository.save(survey);
        savedSurvey.setQuestions(questionRepository.findBySurveyIdOrderBySequenceAsc(savedSurvey.getId()));
        return savedSurvey;
    }

    @Transactional
    public void deleteSurvey(Long id) {
        Long tenantId = TenantContext.getCurrentTenant();
        Survey survey = surveyRepository.findById(id)
                .filter(s -> s.getTenantId().equals(tenantId))
                .orElseThrow(() -> new IllegalArgumentException("Survey not found or access denied"));

        questionRepository.deleteBySurveyId(survey.getId());
        surveyRepository.delete(survey);
    }
}

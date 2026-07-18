package com.feedback.backend.service;

import com.feedback.backend.model.Question;
import com.feedback.backend.model.Survey;
import com.feedback.backend.controller.dto.SurveyRequest;
import com.feedback.backend.repository.ProjectRepository;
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
    private final ProjectRepository projectRepository;

    public SurveyService(SurveyRepository surveyRepository, QuestionRepository questionRepository, ProjectRepository projectRepository) {
        this.surveyRepository = surveyRepository;
        this.questionRepository = questionRepository;
        this.projectRepository = projectRepository;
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
    public Survey createSurvey(SurveyRequest request) {
        Long tenantId = requiredTenant();
        requireProject(request.projectId(), tenantId);
        if (surveyRepository.existsByTenantIdAndProjectIdAndTitleIgnoreCase(tenantId, request.projectId(), request.title().trim())) throw new IllegalArgumentException("A survey with this title already exists in the project");
        Survey survey = new Survey();
        applySurvey(survey, request);
        survey.setTenantId(tenantId);
        survey.setQuestions(request.questions().stream().map(this::toQuestion).toList());
        return createSurvey(survey);
    }

    @Transactional
    public Survey updateSurvey(Long id, SurveyRequest request) {
        Long tenantId = requiredTenant(); requireProject(request.projectId(), tenantId);
        Survey survey = surveyRepository.findByIdAndTenantId(id, tenantId).orElseThrow(() -> new IllegalArgumentException("Survey not found or access denied"));
        applySurvey(survey, request); survey.setVersionNumber(survey.getVersionNumber() + 1);
        Survey payload = new Survey(); applySurvey(payload, request); payload.setQuestions(request.questions().stream().map(this::toQuestion).toList());
        return updateSurvey(id, payload);
    }

    private void applySurvey(Survey survey, SurveyRequest r) { survey.setTitle(r.title().trim()); survey.setDescription(r.description()); survey.setStatus(r.status()); survey.setType(r.type()); survey.setProjectId(r.projectId()); survey.setThemeId(r.themeId()); survey.setAnonymous(r.anonymous()); }
    private Question toQuestion(SurveyRequest.QuestionRequest r) { Question q=new Question(); q.setText(r.text().trim()); q.setType(r.type()); q.setOptionsJson(r.optionsJson()); q.setSettingsJson(r.settingsJson()); q.setRequired(r.required()); return q; }
    private Long requiredTenant(){Long id=TenantContext.getCurrentTenant();if(id==null)throw new IllegalStateException("No active tenant");return id;}
    private void requireProject(Long projectId,Long tenantId){projectRepository.findByIdAndTenantId(projectId,tenantId).orElseThrow(()->new IllegalArgumentException("Project not found"));}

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

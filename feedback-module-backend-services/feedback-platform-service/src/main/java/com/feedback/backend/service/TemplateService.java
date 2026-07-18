package com.feedback.backend.service;

import com.feedback.backend.model.Template;
import com.feedback.backend.repository.TemplateRepository;
import com.feedback.backend.security.TenantContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class TemplateService {

    private final TemplateRepository templateRepository;

    public TemplateService(TemplateRepository templateRepository) {
        this.templateRepository = templateRepository;
    }

    public List<Template> getAvailableTemplates() {
        Long tenantId = TenantContext.getCurrentTenant();
        // Fallback if tenantId is null
        if (tenantId == null) {
            tenantId = 0L;
        }
        return templateRepository.findAvailableTemplates(tenantId);
    }

    public Optional<Template> getTemplateById(Long id) {
        Long tenantId = TenantContext.getCurrentTenant();
        return templateRepository.findById(id)
                .filter(t -> t.getTenantId() == null || t.getTenantId() == 0 || t.getTenantId().equals(tenantId));
    }

    @Transactional
    public Template createTemplate(Template template) {
        Long tenantId = TenantContext.getCurrentTenant();
        // Force the tenant context ID on the template to prevent tenant leakage
        template.setTenantId(tenantId);
        return templateRepository.save(template);
    }

    @Transactional
    public void deleteTemplate(Long id) {
        Long tenantId = TenantContext.getCurrentTenant();
        Template template = templateRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Template not found"));

        // Enforce that only the owning tenant can delete a template. System templates can only be deleted by the system admin (tenantId = 0 or null).
        if (template.getTenantId() == null || template.getTenantId() == 0) {
            if (tenantId != null && tenantId != 0) {
                throw new IllegalArgumentException("System templates cannot be deleted by tenants.");
            }
        } else if (!template.getTenantId().equals(tenantId)) {
            throw new IllegalArgumentException("Access denied. You cannot delete this template.");
        }

        templateRepository.delete(template);
    }
}

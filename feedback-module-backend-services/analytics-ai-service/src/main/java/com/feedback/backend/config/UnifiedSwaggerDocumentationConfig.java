package com.feedback.backend.config;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.CacheControl;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Serves the local unified Swagger shell only in profiles where Swagger UI is enabled.
 * The Swagger runtime itself remains supplied by SpringDoc's compatible WebJar.
 */
@Configuration
@ConditionalOnProperty(prefix = "springdoc.swagger-ui", name = "enabled", havingValue = "true")
public class UnifiedSwaggerDocumentationConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/swagger-ui.html")
                .addResourceLocations("classpath:/api-docs/")
                .setCacheControl(CacheControl.noCache());

        registry.addResourceHandler("/swagger-assets/**")
                .addResourceLocations("classpath:/api-docs/assets/")
                .setCacheControl(CacheControl.noCache());
    }
}

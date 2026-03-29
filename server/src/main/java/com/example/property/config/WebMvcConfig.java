package com.example.property.config;

import com.example.property.service.CrudService;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    private final CrudService crudService;

    public WebMvcConfig(CrudService crudService) {
        this.crudService = crudService;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new AuditInterceptor(crudService))
            .addPathPatterns("/api/v1/**")
            .excludePathPatterns("/api/v1/auth/login", "/api/v1/auth/refresh", "/api/v1/auth/register");
    }
}

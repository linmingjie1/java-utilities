package com.example.property.config;

import com.example.property.security.CurrentUser;
import com.example.property.service.CrudService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.servlet.HandlerInterceptor;

public class AuditInterceptor implements HandlerInterceptor {

    private final CrudService crudService;

    public AuditInterceptor(CrudService crudService) {
        this.crudService = crudService;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        CurrentUser currentUser = authentication != null && authentication.getPrincipal() instanceof CurrentUser user ? user : null;
        String path = request.getRequestURI();
        String module = path.replace("/api/v1/", "");
        if (module.contains("/")) {
            module = module.substring(0, module.indexOf('/'));
        }
        crudService.writeOperationLog(
            currentUser,
            module,
            request.getMethod(),
            request.getMethod(),
            request.getRequestURI(),
            response.getStatus(),
            ex == null && response.getStatus() < 400 ? 1 : 0,
            ex == null ? null : ex.getMessage()
        );
    }
}

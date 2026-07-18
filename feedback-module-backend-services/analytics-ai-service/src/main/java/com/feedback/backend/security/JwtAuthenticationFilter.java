package com.feedback.backend.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider tokenProvider;

    public JwtAuthenticationFilter(JwtTokenProvider tokenProvider) {
        this.tokenProvider = tokenProvider;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        try {
            String jwt = getJwtFromRequest(request);

            if (StringUtils.hasText(jwt) && tokenProvider.validateToken(jwt)) {
                String email = tokenProvider.getEmailFromToken(jwt);
                Long tenantId = tokenProvider.getTenantIdFromToken(jwt);
                String role = tokenProvider.getRoleFromToken(jwt);

                // Role format should have ROLE_ prefix for Spring Security
                String formattedRole = role.startsWith("ROLE_") ? role : "ROLE_" + role.toUpperCase();

                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                        email, null, Collections.singletonList(new SimpleGrantedAuthority(formattedRole)));
                
                SecurityContextHolder.getContext().setAuthentication(authentication);
                
                // Bind tenant ID to thread local
                TenantContext.setCurrentTenant(tenantId);
            } else {
                // Fallback for public endpoints: resolve tenant from X-Tenant-ID header if present
                String tenantHeader = request.getHeader("X-Tenant-ID");
                if (StringUtils.hasText(tenantHeader)) {
                    try {
                        TenantContext.setCurrentTenant(Long.parseLong(tenantHeader));
                    } catch (NumberFormatException e) {
                        // ignore malformed tenant id
                    }
                }
            }

            filterChain.doFilter(request, response);
        } finally {
            // Clean up ThreadLocal after request completes
            TenantContext.clear();
        }
    }

    private String getJwtFromRequest(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}

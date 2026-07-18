package com.feedback.backend.service;

import com.feedback.backend.model.*;
import com.feedback.backend.repository.*;
import com.feedback.backend.security.JwtTokenProvider;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final TenantRepository tenantRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final UserRoleRepository userRoleRepository;

    public AuthService(
            UserRepository userRepository,
            TenantRepository tenantRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenProvider tokenProvider,
            UserRoleRepository userRoleRepository) {
        this.userRepository = userRepository;
        this.tenantRepository = tenantRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
        this.userRoleRepository = userRoleRepository;
    }

    @Transactional
    public Map<String, Object> register(String orgName, String domain, String name, String email, String password) {
        if (tenantRepository.findByDomain(domain).isPresent()) {
            throw new IllegalArgumentException("Domain is already registered");
        }
        if (userRepository.findByEmail(email).isPresent()) {
            throw new IllegalArgumentException("Email is already registered");
        }

        // 1. Create Tenant
        Tenant tenant = Tenant.builder()
                .name(orgName)
                .domain(domain)
                .primaryColor("#2563EB")
                .secondaryColor("#7C3AED")
                .build();
        tenant = tenantRepository.save(tenant);

        // 2. Create Admin User
        User user = User.builder()
                .name(name)
                .email(email)
                .password(passwordEncoder.encode(password))
                .role("ADMIN")
                .tenantId(tenant.getId())
                .build();
        user = userRepository.save(user);

        // Seed default alerts and integrations via local setup on frontend/first login

        return login(email, password);
    }

    public Map<String, Object> login(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password");
        }

        Tenant tenant;
        if ("SUPER_ADMIN".equalsIgnoreCase(user.getRole())) {
            tenant = Tenant.builder()
                    .id(0L)
                    .name("Feedback Survey System")
                    .domain("feedbacksurvey.com")
                    .primaryColor("#4F46E5")
                    .secondaryColor("#818CF8")
                    .subscriptionPlan("Enterprise")
                    .monthlyRevenue(0.0)
                    .build();
        } else {
            tenant = tenantRepository.findById(user.getTenantId())
                    .orElseThrow(() -> new IllegalStateException("Tenant not found"));
        }

        String token = tokenProvider.generateToken(user.getEmail(), user.getTenantId(), user.getRole());

        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("role", user.getRole());
        response.put("name", user.getName());
        response.put("email", user.getEmail());
        response.put("tenantId", tenant.getId());
        response.put("tenantName", tenant.getName());
        response.put("tenantDomain", tenant.getDomain());
        response.put("tenantPlan", tenant.getSubscriptionPlan() != null ? tenant.getSubscriptionPlan() : "Free");
        response.put("userId", user.getId());
        response.put("permissions", userRoleRepository.findEffectivePermissionCodes(user.getId()));
        
        return response;
    }
}

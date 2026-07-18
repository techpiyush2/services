package com.feedback.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "tenants")
public class Tenant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String domain;

    private String primaryColor;
    private String secondaryColor;
    private String subscriptionPlan;
    private Double monthlyRevenue;
    private String businessType;
    private String businessSize;
    private String onboardingGoals;
    private boolean onboardingComplete;

    // Constructors
    public Tenant() {}

    public Tenant(Long id, String name, String domain, String primaryColor, String secondaryColor, String subscriptionPlan, Double monthlyRevenue) {
        this.id = id;
        this.name = name;
        this.domain = domain;
        this.primaryColor = primaryColor;
        this.secondaryColor = secondaryColor;
        this.subscriptionPlan = subscriptionPlan;
        this.monthlyRevenue = monthlyRevenue;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDomain() { return domain; }
    public void setDomain(String domain) { this.domain = domain; }

    public String getPrimaryColor() { return primaryColor; }
    public void setPrimaryColor(String primaryColor) { this.primaryColor = primaryColor; }

    public String getSecondaryColor() { return secondaryColor; }
    public void setSecondaryColor(String secondaryColor) { this.secondaryColor = secondaryColor; }

    public String getSubscriptionPlan() { return subscriptionPlan; }
    public void setSubscriptionPlan(String subscriptionPlan) { this.subscriptionPlan = subscriptionPlan; }

    public Double getMonthlyRevenue() { return monthlyRevenue; }
    public void setMonthlyRevenue(Double monthlyRevenue) { this.monthlyRevenue = monthlyRevenue; }
    public String getBusinessType() { return businessType; }
    public void setBusinessType(String businessType) { this.businessType = businessType; }
    public String getBusinessSize() { return businessSize; }
    public void setBusinessSize(String businessSize) { this.businessSize = businessSize; }
    public String getOnboardingGoals() { return onboardingGoals; }
    public void setOnboardingGoals(String onboardingGoals) { this.onboardingGoals = onboardingGoals; }
    public boolean isOnboardingComplete() { return onboardingComplete; }
    public void setOnboardingComplete(boolean onboardingComplete) { this.onboardingComplete = onboardingComplete; }

    // Builder
    public static TenantBuilder builder() {
        return new TenantBuilder();
    }

    public static class TenantBuilder {
        private Long id;
        private String name;
        private String domain;
        private String primaryColor;
        private String secondaryColor;
        private String subscriptionPlan;
        private Double monthlyRevenue;

        TenantBuilder() {}

        public TenantBuilder id(Long id) { this.id = id; return this; }
        public TenantBuilder name(String name) { this.name = name; return this; }
        public TenantBuilder domain(String domain) { this.domain = domain; return this; }
        public TenantBuilder primaryColor(String primaryColor) { this.primaryColor = primaryColor; return this; }
        public TenantBuilder secondaryColor(String secondaryColor) { this.secondaryColor = secondaryColor; return this; }
        public TenantBuilder subscriptionPlan(String subscriptionPlan) { this.subscriptionPlan = subscriptionPlan; return this; }
        public TenantBuilder monthlyRevenue(Double monthlyRevenue) { this.monthlyRevenue = monthlyRevenue; return this; }

        public Tenant build() {
            return new Tenant(id, name, domain, primaryColor, secondaryColor, subscriptionPlan, monthlyRevenue);
        }
    }
}

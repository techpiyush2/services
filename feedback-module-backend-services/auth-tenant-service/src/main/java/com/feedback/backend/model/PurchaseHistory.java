package com.feedback.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "purchase_history")
public class PurchaseHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long tenantId;

    @Column(nullable = false)
    private String tenantName;

    @Column(nullable = false)
    private Double amount;

    @Column(nullable = false)
    private String plan;

    @Column(nullable = false)
    private LocalDateTime purchaseDate;

    @Column(nullable = false)
    private String paymentStatus;

    @Column(nullable = false)
    private String paymentMethod;

    @Column(nullable = false)
    private String invoiceNumber;

    // Constructors
    public PurchaseHistory() {}

    public PurchaseHistory(Long id, Long tenantId, String tenantName, Double amount, String plan, LocalDateTime purchaseDate, String paymentStatus, String paymentMethod, String invoiceNumber) {
        this.id = id;
        this.tenantId = tenantId;
        this.tenantName = tenantName;
        this.amount = amount;
        this.plan = plan;
        this.purchaseDate = purchaseDate;
        this.paymentStatus = paymentStatus;
        this.paymentMethod = paymentMethod;
        this.invoiceNumber = invoiceNumber;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getTenantId() { return tenantId; }
    public void setTenantId(Long tenantId) { this.tenantId = tenantId; }

    public String getTenantName() { return tenantName; }
    public void setTenantName(String tenantName) { this.tenantName = tenantName; }

    public Double getAmount() { return amount; }
    public void setAmount(Double amount) { this.amount = amount; }

    public String getPlan() { return plan; }
    public void setPlan(String plan) { this.plan = plan; }

    public LocalDateTime getPurchaseDate() { return purchaseDate; }
    public void setPurchaseDate(LocalDateTime purchaseDate) { this.purchaseDate = purchaseDate; }

    public String getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getInvoiceNumber() { return invoiceNumber; }
    public void setInvoiceNumber(String invoiceNumber) { this.invoiceNumber = invoiceNumber; }

    // Builder
    public static PurchaseHistoryBuilder builder() {
        return new PurchaseHistoryBuilder();
    }

    public static class PurchaseHistoryBuilder {
        private Long id;
        private Long tenantId;
        private String tenantName;
        private Double amount;
        private String plan;
        private LocalDateTime purchaseDate;
        private String paymentStatus;
        private String paymentMethod;
        private String invoiceNumber;

        PurchaseHistoryBuilder() {}

        public PurchaseHistoryBuilder id(Long id) { this.id = id; return this; }
        public PurchaseHistoryBuilder tenantId(Long tenantId) { this.tenantId = tenantId; return this; }
        public PurchaseHistoryBuilder tenantName(String tenantName) { this.tenantName = tenantName; return this; }
        public PurchaseHistoryBuilder amount(Double amount) { this.amount = amount; return this; }
        public PurchaseHistoryBuilder plan(String plan) { this.plan = plan; return this; }
        public PurchaseHistoryBuilder purchaseDate(LocalDateTime purchaseDate) { this.purchaseDate = purchaseDate; return this; }
        public PurchaseHistoryBuilder paymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; return this; }
        public PurchaseHistoryBuilder paymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; return this; }
        public PurchaseHistoryBuilder invoiceNumber(String invoiceNumber) { this.invoiceNumber = invoiceNumber; return this; }

        public PurchaseHistory build() {
            return new PurchaseHistory(id, tenantId, tenantName, amount, plan, purchaseDate, paymentStatus, paymentMethod, invoiceNumber);
        }
    }
}

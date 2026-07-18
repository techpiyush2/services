package com.feedback.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "permissions", uniqueConstraints = @UniqueConstraint(name = "uk_permission_code", columnNames = "code"))
public class Permission {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "module_id", nullable = false)
    private AccessModule module;
    @Column(nullable = false, length = 100)
    private String code;
    @Column(nullable = false, length = 30)
    private String action;
    @Column(length = 255)
    private String description;

    public Long getId() { return id; }
    public AccessModule getModule() { return module; }
    public void setModule(AccessModule module) { this.module = module; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}

package com.feedback.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "access_modules", uniqueConstraints = @UniqueConstraint(name = "uk_access_module_code", columnNames = "code"))
public class AccessModule {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 60)
    private String code;
    @Column(nullable = false, length = 100)
    private String name;
    @Column(length = 160)
    private String route;
    @Column(name = "section_name", length = 80)
    private String sectionName;
    @Column(name = "display_order", nullable = false)
    private int displayOrder;
    @Column(nullable = false)
    private boolean active = true;

    public Long getId() { return id; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getRoute() { return route; }
    public void setRoute(String route) { this.route = route; }
    public String getSectionName() { return sectionName; }
    public void setSectionName(String sectionName) { this.sectionName = sectionName; }
    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}

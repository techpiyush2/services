package com.feedback.backend.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name="customers", uniqueConstraints=@UniqueConstraint(name="uk_customer_tenant_email", columnNames={"tenant_id","email"}), indexes={@Index(name="idx_customer_tenant_status", columnList="tenant_id,status")})
public class Customer {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(name="tenant_id",nullable=false) private Long tenantId;
 @Column(nullable=false,length=120) private String name;
 @Column(length=160) private String company;
 @Column(nullable=false,length=160) private String email;
 @Column(length=40) private String phone;
 @Column(nullable=false,length=20) private String status="ACTIVE";
 @Column(name="health_score") private Integer healthScore;
 @Column(name="created_at",nullable=false,updatable=false) private Instant createdAt=Instant.now();
 @Column(name="updated_at",nullable=false) private Instant updatedAt=Instant.now();
 @PreUpdate void preUpdate(){updatedAt=Instant.now();}
 public Long getId(){return id;} public Long getTenantId(){return tenantId;} public void setTenantId(Long v){tenantId=v;}
 public String getName(){return name;} public void setName(String v){name=v;} public String getCompany(){return company;} public void setCompany(String v){company=v;}
 public String getEmail(){return email;} public void setEmail(String v){email=v;} public String getPhone(){return phone;} public void setPhone(String v){phone=v;}
 public String getStatus(){return status;} public void setStatus(String v){status=v;} public Integer getHealthScore(){return healthScore;} public void setHealthScore(Integer v){healthScore=v;}
 public Instant getCreatedAt(){return createdAt;} public Instant getUpdatedAt(){return updatedAt;}
}

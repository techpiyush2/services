package com.feedback.backend.controller;

import com.feedback.backend.model.Customer;
import com.feedback.backend.repository.CustomerRepository;
import com.feedback.backend.security.TenantContext;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {
 private final CustomerRepository repository;
 public CustomerController(CustomerRepository repository){this.repository=repository;}
 @GetMapping public List<Customer> list(@RequestParam(defaultValue="") String search,@RequestParam(defaultValue="ALL") String status){
  String q=search.trim().toLowerCase(); String s=status.toUpperCase();
  if(!List.of("ALL","ACTIVE","AT_RISK","INACTIVE").contains(s)) throw new IllegalArgumentException("Unsupported customer status");
  return repository.findByTenantIdOrderByUpdatedAtDesc(tenant()).stream().filter(c->("ALL".equals(s)||s.equals(c.getStatus()))&&(q.isBlank()||c.getName().toLowerCase().contains(q)||(c.getCompany()!=null&&c.getCompany().toLowerCase().contains(q))||c.getEmail().toLowerCase().contains(q))).toList();
 }
 @GetMapping("/{id}") public Customer get(@PathVariable Long id){return find(id);}
 @PostMapping public Customer create(@Valid @RequestBody CustomerRequest r){
  Long tenant=tenant(); String email=r.email().trim().toLowerCase(); if(repository.existsByTenantIdAndEmailIgnoreCase(tenant,email)) throw new IllegalArgumentException("Customer email already exists");
  Customer c=new Customer(); c.setTenantId(tenant); apply(c,r); return repository.save(c);
 }
 @PutMapping("/{id}") public Customer update(@PathVariable Long id,@Valid @RequestBody CustomerRequest r){Customer c=find(id);apply(c,r);return repository.save(c);}
 @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable Long id){repository.delete(find(id));return ResponseEntity.noContent().build();}
 private void apply(Customer c,CustomerRequest r){c.setName(r.name().trim());c.setCompany(clean(r.company()));c.setEmail(r.email().trim().toLowerCase());c.setPhone(clean(r.phone()));c.setStatus(r.status().toUpperCase());c.setHealthScore(r.healthScore());}
 private String clean(String v){return v==null||v.isBlank()?null:v.trim();}
 private Long tenant(){Long id=TenantContext.getCurrentTenant();if(id==null)throw new IllegalStateException("No active tenant");return id;}
 private Customer find(Long id){return repository.findByIdAndTenantId(id,tenant()).orElseThrow(()->new IllegalArgumentException("Customer not found"));}
 public record CustomerRequest(@NotBlank @Size(max=120) String name,@Size(max=160) String company,@NotBlank @Email @Size(max=160) String email,@Size(max=40) String phone,@NotBlank @Pattern(regexp="ACTIVE|AT_RISK|INACTIVE") String status,@Min(0) @Max(100) Integer healthScore){}
}

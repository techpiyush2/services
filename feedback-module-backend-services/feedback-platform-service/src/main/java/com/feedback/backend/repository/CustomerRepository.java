package com.feedback.backend.repository;
import com.feedback.backend.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface CustomerRepository extends JpaRepository<Customer,Long>{
 List<Customer> findByTenantIdOrderByUpdatedAtDesc(Long tenantId);
 Optional<Customer> findByIdAndTenantId(Long id,Long tenantId);
 boolean existsByTenantIdAndEmailIgnoreCase(Long tenantId,String email);
}

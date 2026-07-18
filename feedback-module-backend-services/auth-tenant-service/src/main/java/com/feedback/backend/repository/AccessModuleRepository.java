package com.feedback.backend.repository;

import com.feedback.backend.model.AccessModule;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface AccessModuleRepository extends JpaRepository<AccessModule, Long> {
    Optional<AccessModule> findByCode(String code);
    List<AccessModule> findByActiveTrueOrderByDisplayOrderAsc();
}

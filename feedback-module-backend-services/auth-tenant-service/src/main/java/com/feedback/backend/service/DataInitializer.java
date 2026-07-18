package com.feedback.backend.service;

import com.feedback.backend.model.*;
import com.feedback.backend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "app.demo-data.enabled", havingValue = "true")
public class DataInitializer implements CommandLineRunner {

    private final TenantRepository tenantRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final PurchaseHistoryRepository purchaseHistoryRepository;

    public DataInitializer(
            TenantRepository tenantRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            PurchaseHistoryRepository purchaseHistoryRepository) {
        this.tenantRepository = tenantRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.purchaseHistoryRepository = purchaseHistoryRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        System.out.println("====== SEEDING AUTH-TENANT SERVICE ======");
        
        userRepository.deleteAll();
        purchaseHistoryRepository.deleteAll();
        tenantRepository.deleteAll();

        // Seed Tenants
        Tenant acme = tenantRepository.save(Tenant.builder()
                .name("Acme Corporation")
                .domain("acme.com")
                .primaryColor("#2563EB")
                .secondaryColor("#7C3AED")
                .subscriptionPlan("Premium")
                .monthlyRevenue(299.00)
                .build());

        Tenant globex = tenantRepository.save(Tenant.builder()
                .name("Globex Corporation")
                .domain("globex.com")
                .primaryColor("#10B981")
                .secondaryColor("#059669")
                .subscriptionPlan("Enterprise")
                .monthlyRevenue(999.00)
                .build());

        Tenant stark = tenantRepository.save(Tenant.builder()
                .name("Stark Industries")
                .domain("stark.com")
                .primaryColor("#EF4444")
                .secondaryColor("#B91C1C")
                .subscriptionPlan("Startup")
                .monthlyRevenue(99.00)
                .build());

        Tenant initech = tenantRepository.save(Tenant.builder()
                .name("Initech LLC")
                .domain("initech.com")
                .primaryColor("#F59E0B")
                .secondaryColor("#D97706")
                .subscriptionPlan("Free")
                .monthlyRevenue(0.00)
                .build());

        // Seed Users
        // Super Admin
        userRepository.save(User.builder()
                .name("Super Administrator")
                .email("super@techeonit.ai")
                .password(passwordEncoder.encode("demo123456"))
                .role("SUPER_ADMIN")
                .tenantId(0L)
                .build());

        // Acme Users
        userRepository.save(User.builder().name("Amar").email("amar@techeonit.ai").password(passwordEncoder.encode("demo123456")).role("Admin").tenantId(acme.getId()).build());
        userRepository.save(User.builder().name("Sarah Connor").email("sarah@company.com").password(passwordEncoder.encode("demo123456")).role("Manager").tenantId(acme.getId()).build());
        userRepository.save(User.builder().name("John Doe").email("johndoe@acme.com").password(passwordEncoder.encode("demo123456")).role("Analyst").tenantId(acme.getId()).build());
        userRepository.save(User.builder().name("Emily Watson").email("emily@acme.com").password(passwordEncoder.encode("demo123456")).role("Viewer").tenantId(acme.getId()).build());

        // Globex Users
        userRepository.save(User.builder().name("Hank Scorpio").email("hank@globex.com").password(passwordEncoder.encode("demo123456")).role("Admin").tenantId(globex.getId()).build());
        userRepository.save(User.builder().name("Homer Simpson").email("homer@globex.com").password(passwordEncoder.encode("demo123456")).role("Manager").tenantId(globex.getId()).build());

        // Stark Users
        userRepository.save(User.builder().name("Tony Stark").email("tony@stark.com").password(passwordEncoder.encode("demo123456")).role("Admin").tenantId(stark.getId()).build());
        userRepository.save(User.builder().name("Pepper Potts").email("pepper@stark.com").password(passwordEncoder.encode("demo123456")).role("Manager").tenantId(stark.getId()).build());

        // Initech Users
        userRepository.save(User.builder().name("Peter Gibbons").email("peter@initech.com").password(passwordEncoder.encode("demo123456")).role("Admin").tenantId(initech.getId()).build());
        userRepository.save(User.builder().name("Milton Waddams").email("milton@initech.com").password(passwordEncoder.encode("demo123456")).role("Viewer").tenantId(initech.getId()).build());

        System.out.println("====== AUTH-TENANT SEEDING COMPLETE ======");
    }
}

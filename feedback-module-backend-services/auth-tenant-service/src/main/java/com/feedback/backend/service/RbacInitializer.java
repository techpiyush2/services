package com.feedback.backend.service;

import com.feedback.backend.model.*;
import com.feedback.backend.repository.*;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Component
public class RbacInitializer implements ApplicationRunner {
    private static final Map<String, String> MODULES = new LinkedHashMap<>();
    static {
        MODULES.put("DASHBOARD", "/dashboard"); MODULES.put("CUSTOMERS", "/customers"); MODULES.put("PROJECTS", "/projects");
        MODULES.put("TEMPLATES", "/templates"); MODULES.put("SURVEYS", "/surveys"); MODULES.put("FEEDBACK", "/feedback");
        MODULES.put("ANALYTICS", "/analytics"); MODULES.put("REPORTS", "/reports"); MODULES.put("ACTIONS", "/actions");
        MODULES.put("ALERTS", "/alerts"); MODULES.put("INTEGRATIONS", "/integrations"); MODULES.put("LIBRARY", "/library");
        MODULES.put("USERS", "/settings?tab=users"); MODULES.put("ROLES", "/settings?tab=roles"); MODULES.put("SETTINGS", "/settings");
    }
    private final AccessModuleRepository modules; private final PermissionRepository permissions; private final RoleRepository roles;
    private final UserRepository users; private final UserRoleRepository userRoles; private final TenantRepository tenants;
    public RbacInitializer(AccessModuleRepository modules, PermissionRepository permissions, RoleRepository roles,
                           UserRepository users, UserRoleRepository userRoles, TenantRepository tenants) {
        this.modules=modules; this.permissions=permissions; this.roles=roles; this.users=users; this.userRoles=userRoles; this.tenants=tenants;
    }
    @Override @Transactional public void run(ApplicationArguments args) {
        int order=0;
        for (var entry: MODULES.entrySet()) {
            AccessModule module=modules.findByCode(entry.getKey()).orElseGet(AccessModule::new);
            module.setCode(entry.getKey()); module.setName(title(entry.getKey())); module.setRoute(entry.getValue()); module.setDisplayOrder(order++); module=modules.save(module);
            for(String action: List.of("VIEW","CREATE","EDIT","DELETE","MANAGE")) {
                String code=entry.getKey()+":"+action;
                if(permissions.findAll().stream().noneMatch(p->code.equals(p.getCode()))) {
                    Permission permission=new Permission(); permission.setModule(module); permission.setCode(code); permission.setAction(action); permission.setDescription(action+" "+module.getName()); permissions.save(permission);
                }
            }
        }
        List<Permission> all=permissions.findAll();
        seedTenant(0L, all);
        tenants.findAll().forEach(t->seedTenant(t.getId(),all));
        users.findAll().forEach(this::migrateUser);
    }
    private void seedTenant(Long tenantId,List<Permission> all) {
        createRole(tenantId,"SUPER_ADMIN","Super Administrator",all);
        createRole(tenantId,"ADMIN","Administrator",all);
        createRole(tenantId,"MANAGER","Manager",filter(all,Set.of("SETTINGS","ROLES","USERS")));
        createRole(tenantId,"ANALYST","Analyst",all.stream().filter(p->Set.of("VIEW","CREATE","EDIT").contains(p.getAction())).toList());
        createRole(tenantId,"VIEWER","Viewer",all.stream().filter(p->"VIEW".equals(p.getAction())).toList());
    }
    private List<Permission> filter(List<Permission> all,Set<String> excluded){return all.stream().filter(p->!excluded.contains(p.getModule().getCode())).toList();}
    private void createRole(Long tenantId,String code,String name,List<Permission> granted) {
        if(roles.findByTenantIdAndCodeIgnoreCase(tenantId,code).isPresent()) return;
        Role role=new Role(); role.setTenantId(tenantId); role.setCode(code); role.setName(name); role.setSystemRole(true); role.setPermissions(new LinkedHashSet<>(granted)); roles.save(role);
    }
    private void migrateUser(User user) {
        if(!userRoles.findByUserId(user.getId()).isEmpty()) return;
        String code=user.getRole().toUpperCase(Locale.ROOT).replace(' ','_');
        roles.findByTenantIdAndCodeIgnoreCase(user.getTenantId(),code).ifPresent(role->{UserRole ur=new UserRole();ur.setUser(user);ur.setRole(role);userRoles.save(ur);});
    }
    private String title(String code){String s=code.toLowerCase(Locale.ROOT).replace('_',' ');return Character.toUpperCase(s.charAt(0))+s.substring(1);}
}

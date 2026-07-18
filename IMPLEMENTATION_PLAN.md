# Feedback Platform — Master Implementation Plan

This checklist is the source of truth for completing the React and Spring Boot platform against `README.md`, all Figma image references, and production-quality requirements.

## Status legend

- `[ ]` Not started
- `[~]` Partially implemented; not accepted
- `[x]` Implemented, tested, reviewed, and accepted

An item is marked complete only after frontend, API, persistence, authorization, validation, loading/error/empty states, responsive behavior, accessibility, and automated tests pass.

## Global definition of done

- [ ] Matches relevant Figma desktop/mobile states and shared design system
- [ ] Uses real APIs; no mock data in production paths
- [ ] Enforces tenant isolation and permission checks server-side
- [ ] Validates input on client and server with consistent errors
- [ ] Includes pagination, filtering, sorting, empty/loading/error states where applicable
- [ ] Meets WCAG 2.1 AA keyboard, focus, semantics, and contrast requirements
- [ ] Includes backend unit/integration tests and frontend component/flow tests
- [ ] OpenAPI documentation and database migration included
- [ ] No secrets committed; environment-driven configuration
- [ ] Build, lint, test, and smoke checks pass in CI

---

## 0. Foundation and architecture

- [~] Java 21 / Spring Boot 3.3 multi-module Maven structure
- [~] React 19 / Vite application shell and routing
- [ ] Add Flyway migrations; replace `ddl-auto=update`
- [~] Add shared API error schema and global exception handlers
- [ ] Add audit fields, optimistic locking, soft deletion where needed
- [~] Standardize tenant-scoped repositories and prevent cross-tenant access
- [ ] Add API versioning (`/api/v1`), pagination contract, correlation IDs
- [ ] Add environment validation, secret management, health/readiness endpoints
- [ ] Add Redis/cache, async jobs, email/SMS abstractions where required
- [ ] Add CI pipeline for Maven tests, frontend lint/test/build, migration checks
- [ ] Add observability: structured logs, metrics, tracing, alerting

## 1. Identity, tenant onboarding, and RBAC

### 1.1 Authentication and account lifecycle

- [~] Email/password login and JWT persistence
- [~] Registration validation and tenant creation
- [~] Protected React routes and basic Super Admin guard
- [ ] Sign-up email flow (`Admin-Figma/Sign In/Sign Up.png`, `Signup- email.png`)
- [ ] Email sign-in (`Signin- email.png`)
- [ ] Phone sign-in, validation error, OTP request/verify/resend (`Signin- phone*.png`)
- [ ] Forgot/reset/change password with expiring one-time tokens
- [ ] Email/phone verification and account activation
- [ ] Refresh-token rotation, revocation, logout-all, session timeout
- [ ] Brute-force protection, account lockout, CAPTCHA/rate limiting
- [ ] Google/OAuth and enterprise SSO extension points

### 1.2 Tenant onboarding

- [~] Three-step onboarding UI and tenant profile persistence
- [ ] Match every Admin and client onboarding Figma state
- [ ] Persist contacts, department, locations, goals, industry, company size
- [ ] Resume incomplete onboarding and enforce completion before dashboard
- [ ] Seed tenant defaults transactionally: roles, permissions, alert rules, templates
- [ ] Validate duplicate organization/domain and onboarding ownership

### 1.3 Full RBAC data model

- [x] `roles`: id, tenant_id, code, name, description, system_role, active, timestamps
- [~] `modules`: id, code, name, route, icon, section, display_order, active
- [x] `permissions`: id, module_id, code, action, description
- [~] `role_permissions`: role_id, permission_id, scope and constraints
- [x] `user_roles`: user_id, role_id, assigned_by, assigned_at
- [ ] `data_scopes`: tenant/project/client/team/own records
- [~] Unique constraints, foreign keys, indexes, seed migrations
- [~] System roles: SUPER_ADMIN, TENANT_ADMIN, MANAGER, ANALYST, VIEWER, EMPLOYEE
- [~] Custom tenant roles with immutable system-role protection

### 1.4 RBAC APIs and enforcement

- [~] Role CRUD, clone, activate/deactivate, assignment APIs
- [x] Module and permission catalogue APIs
- [x] Permission matrix read/update APIs
- [~] User-role assignment and bulk assignment APIs
- [x] Effective-permissions endpoint included in login/current-user response
- [~] Spring method authorization using permission evaluator/annotations
- [ ] Enforce feature and data-level scope in every service
- [ ] Reject tenant spoofing; derive tenant from trusted token context
- [~] Permission-aware React route guard, actions, fields, and sidebar
- [ ] Unauthorized/forbidden pages and audit events
- [~] Match Admin and client `Roles & Permissions`, `User Management`, teams screens
- [ ] RBAC matrix and cross-tenant security integration tests

## 2. Super Admin portal

- [ ] Platform Control dashboard (`Dashboard- Superadmin`, `Platform Control`)
- [ ] Client list, search/filter/pagination, add/edit/suspend client
- [ ] Client dashboard, health, active projects, alerts and risks
- [ ] Subscription plan, usage, MRR/revenue and purchase history
- [ ] Global user management and impersonation with audit controls
- [ ] Global roles/permissions and feature entitlement management
- [ ] Feedback dashboard, inbox, responses, forms, templates
- [ ] NPS tracking, feedback analytics, platform analytics
- [ ] AI insights and recommendations
- [ ] Dashboard widget customization
- [ ] Notifications and platform settings
- [ ] Security center, teams/departments, audit logs
- [ ] Match all `Admin-Figma/*.png` states, dialogs, tables, and empty states

## 3. Customers and projects

- [~] Customer/client entity, contacts, lifecycle, health and churn fields
- [~] Customer CRUD, bulk import/export, search/filter/sort/pagination APIs
- [ ] Customer detail: projects, surveys, responses, health, notes, activity
- [~] Projects list matching `Figma/Projects*.png`
- [~] Project create/edit/archive and ownership/team assignments
- [~] Project detail and all-surveys state (`Figma/Project/all surveys.png`)
- [ ] Project metrics: NPS, CSAT, CES, response rate, trends, risks
- [~] Project-level data permissions and tenant isolation
- [~] Responsive card/table modes and complete tests

## 4. Survey templates, builder, and publishing

### 4.1 Template library

- [ ] System and tenant template data model/versioning
- [ ] Categories, industries, goals, tags, preview, favorite, clone/use
- [ ] Template CRUD and Super Admin publishing/moderation APIs
- [ ] Match template library and preview/use Figma screens

### 4.2 Survey builder

- [~] Create/edit/clone/archive survey with draft autosave
- [~] Question types: NPS, CSAT, CES, rating, text, textarea, single/multiple choice
- [ ] Matrix, ranking, date, file upload, consent and contact fields
- [ ] Drag/drop reorder, duplicate, required, descriptions, validation rules
- [ ] Conditional show/hide and skip logic with cycle validation
- [ ] Sections/pages, progress settings, welcome and thank-you screens
- [ ] Branding, theme, logo, typography and custom domain settings
- [ ] Undo/redo, mobile/desktop preview and version history
- [ ] Match all `Create new survey*.png`, `QuestionCard.png`, blank/form states

### 4.3 Distribution and collection

- [ ] Publish/close/archive/schedule state machine
- [ ] Standalone public URL, QR code, embed/widget, email and SMS channels
- [ ] Recipient lists, personalization, delivery tracking, reminders
- [ ] Anonymous/identified modes and clear privacy guarantees
- [ ] Public mobile-responsive submission with rate/spam protection
- [ ] Atomic answer validation and duplicate-submission policy
- [ ] No IP/user-agent/cookie tracking for truly anonymous submissions
- [ ] Response-rate dashboard and channel metrics

## 5. Feedback inbox, responses, actions, and tickets

- [ ] Unified inbox with search, sentiment/theme/project/client filters
- [ ] Response detail, respondent privacy, answers, context and activity
- [ ] Internal notes, tags, status, assignment and sharing
- [ ] Bulk tag/assign/status/action operations
- [ ] Manual sentiment correction with audit history
- [ ] Action item CRUD: owner, priority, due date, status, blockers, escalation
- [ ] Feedback-to-action linkage and loop-closure follow-up
- [ ] Ticket creation, assignment, SLA, comments, attachments, history
- [ ] Match all inbox, response, action and `Ticket management*.png` states
- [ ] Notifications and audit events for assignment/status changes

## 6. Dashboards, analytics, AI, alerts, and reports

### 6.1 Dashboards and metrics

- [ ] Role-specific executive, manager, analyst and employee dashboards
- [ ] NPS/CSAT/CES calculations with date/project/client/team filters
- [ ] Response rates, trends, benchmarks and comparisons
- [ ] Custom widgets, drag/reorder, saved dashboard layouts
- [ ] Real data APIs with aggregation strategy and performance tests

### 6.2 Analytics and AI

- [ ] Sentiment classification, confidence, languages, correction workflow
- [ ] Theme/topic extraction, frequency and sentiment by theme
- [ ] Summaries by project/client/team/time period
- [ ] Churn-risk scoring with explainable drivers
- [ ] Recommended actions and adoption tracking
- [ ] AI job status, retries, failure handling, model/version audit metadata
- [ ] Match analytics, AI insights, theme dialog and detail Figma states

### 6.3 Alerts

- [ ] Alert rule CRUD by score/sentiment/theme/churn/response thresholds
- [ ] Role/team/project recipient routing
- [ ] Email, Slack, Teams, SMS delivery adapters
- [ ] Acknowledge, snooze, dismiss, assign, escalate and SLA history
- [ ] Idempotency, retries, delivery logs and within-60-second processing target

### 6.4 Reports

- [ ] Standard NPS, CSAT, CES, sentiment, executive and action reports
- [ ] Report builder, filters, saved reports and role visibility
- [ ] Scheduled email delivery and recipient controls
- [ ] CSV/XLSX/PDF export and secure expiring downloads
- [ ] Report generation jobs, progress and history

## 7. Library and document management

- [ ] Match `Library.png`, `My library*.png`, and empty states
- [ ] Upload, metadata, folders/categories, search/filter/sort
- [ ] Preview, download, rename, move, archive/delete and restore
- [ ] File validation, storage abstraction, antivirus hook and signed URLs
- [ ] Permission-aware sharing and audit history

## 8. Integrations and developer platform

- [ ] Integration catalogue and connection lifecycle
- [ ] Slack, MS Teams, email/SMTP, SMS and WhatsApp
- [ ] Salesforce, HubSpot, Pipedrive; Workday/HRMS extension points
- [ ] Webhook CRUD, signing secret, delivery logs, retries and replay
- [ ] API keys with scopes, rotation, expiry and revocation
- [ ] OAuth credentials stored encrypted
- [ ] API rate limiting and usage analytics
- [ ] Integration health, test connection and actionable errors

## 9. Settings, security, compliance, and administration

### 9.1 Client settings Figma inventory

- [ ] Main settings and all `Settings.png`, `Settings-1.png` … `Settings-38.png` states
- [ ] Account access
- [ ] User management
- [ ] Roles and permissions
- [ ] Teams and departments
- [ ] Email settings and templates
- [ ] Response-rate/reminder settings
- [ ] Audit list/detail/export (`Audit*.png`)
- [ ] Password policy
- [ ] Two-factor authentication setup/verify/recovery states
- [ ] IP restrictions

### 9.2 Organization and feedback configuration

- [ ] Organization profile, branding, domains, locations, departments
- [ ] Survey defaults, feedback types, anonymity and collection methods
- [ ] Notification channels, recipients, frequency and templates
- [ ] Taxonomy, categories, custom fields and data import/export
- [ ] Locale, language, timezone, date and number formats

### 9.3 Security and compliance

- [ ] Configurable password policy and breached-password checks
- [ ] TOTP 2FA, recovery codes, enforcement by role
- [ ] Active sessions, login history, device management and revocation
- [ ] IP allow/deny rules with safe admin lockout prevention
- [ ] Immutable audit logging for authentication, permissions and data access
- [ ] GDPR consent, export, erasure request and retention workflows
- [ ] Anonymous-response identity separation and access logging
- [ ] Encryption strategy for sensitive fields and key rotation
- [ ] Security headers, CORS allowlist, CSRF analysis, dependency scanning

## 10. Billing and subscriptions

- [ ] Pricing page and plan/feature entitlement model
- [ ] Checkout/payment flow matching Figma
- [ ] Upgrade/downgrade/cancel and proration rules
- [ ] Payment methods, invoices, billing history and tax data
- [ ] Usage counters, quotas, warnings and enforcement
- [ ] Webhook-driven payment status with idempotency
- [ ] Super Admin revenue/subscription reporting

## 11. Help, support, profile, and preferences

- [ ] User profile/avatar/contact/department
- [ ] Preferences: theme, locale, timezone and notifications
- [ ] Help center, searchable articles, contextual help and walkthroughs
- [ ] Support-ticket submission/status/history/SLA
- [ ] Training/release-notes placeholders backed by manageable content

## 12. Design system and UX quality

- [ ] Extract tokens from `System-Design` references: color, typography, spacing, radius, shadow
- [ ] Shared Button, Input, Select, Modal, Drawer, Tabs, Table, Pagination components
- [ ] Shared chart, metric card, filter bar, file uploader and form patterns
- [ ] Client and Super Admin visual themes without duplicated logic
- [ ] Responsive behavior from 320px to 2560px
- [ ] Skeletons, optimistic updates, toasts, confirmations and recovery paths
- [ ] Reduced motion, keyboard navigation, focus management, screen-reader labels
- [ ] Remove dead Vite starter files and all production mock-data dependencies

## 13. Testing, performance, and release readiness

- [ ] Backend unit tests for services, validators and permission evaluator
- [ ] Repository tests for tenant isolation and queries
- [ ] MockMvc integration tests for auth, RBAC and each API domain
- [ ] Frontend component and route authorization tests
- [ ] End-to-end flows for Super Admin, Tenant Admin, Manager, Analyst, Viewer
- [ ] Anonymous survey and feedback-to-action end-to-end flows
- [ ] API contract/OpenAPI validation tests
- [ ] Accessibility automated checks and manual keyboard review
- [ ] Load tests for submissions, dashboards, search and bulk actions
- [ ] Backup/restore and migration rollback verification
- [ ] Production Docker/deployment configuration and smoke tests
- [ ] Final Figma visual-regression review for every image state

---

## Delivery sequence

1. [~] Identity/onboarding foundation
2. [ ] Full RBAC schema, APIs, enforcement, user/role UI
3. [ ] Customers and projects
4. [ ] Templates and survey builder
5. [ ] Publishing, distribution and response collection
6. [ ] Inbox, actions and tickets
7. [ ] Dashboards, analytics and AI
8. [ ] Alerts and reports
9. [ ] Library and integrations
10. [ ] Settings, security and compliance
11. [ ] Billing, profile and support
12. [ ] Full-system testing, performance, accessibility and visual refinement

## Progress log

| Date | Area | Status | Evidence |
|---|---|---|---|
| 2026-07-18 | Basic API client, JWT persistence, protected routes, onboarding persistence | Partial | Main-branch commit `Complete authentication and role authorization foundation` |
| 2026-07-18 | Master implementation inventory | Complete | This document |
| 2026-07-18 | Tenant RBAC model, APIs, effective permissions, route/sidebar guards, permission matrix UI | Partial | Main commits and !4; migrations, data scopes, enforcement coverage, and tests remain |
| 2026-07-18 | Project list/detail/create/update/delete persistence and API client restoration | Partial | !5; metrics, permissions, and tests remain |
| 2026-07-18 | Project ownership fields and active/archive lifecycle | Partial | !6; team assignment UI and tests remain |
| 2026-07-18 | Tenant customer accounts, lifecycle, health, CRUD/search UI and APIs | Partial | !7; detail, import/export, pagination, links, and tests remain |
| 2026-07-18 | Validated survey/question persistence, project ownership check, metadata and version increments | Partial | Current MR; frontend payload integration, autosave, history, and tests remain |

# Feedback Survey Platform — Project Reference

## 1. Purpose and scope

The Feedback Survey Platform is a multi-service survey, feedback, analytics, and tenant-management application. This reference is the starting point for local development, testing-server configuration, API routing, and deployment. It deliberately documents **configuration names and locations**, never real passwords, JWT values, or registry credentials.

## 2. Workspace structure

```text
feedback_survey/
├── feedback-module-react/                 React/Vite frontend
├── feedback-module-backend-services/      Maven/Spring Boot backend reactor
│   ├── auth-tenant-service/               Auth and tenant service
│   ├── feedback-platform-service/         Survey and feedback source module
│   ├── analytics-ai-service/              Analytics, alerts, integrations, API docs
│   ├── Dockerfile                         Parameterized Java 21 service image
│   ├── compose.testing.yaml               Three-service EC2 Compose definition
│   ├── Jenkinsfile                        Build, push, and testing deployment pipeline
│   ├── deploy/.env.testing.example        Safe runtime configuration template
│   └── docs/deployment/testing-server.md  AWS/Jenkins deployment runbook
└── Feedback-Module-BRD 1.1.docx           Business requirements document
```

## 3. Technology and dependency versions

| Area | Technology | Version / source |
|---|---|---|
| Backend language | Java | 21 (`pom.xml`) |
| Backend framework | Spring Boot | 3.3.4 |
| Build system | Maven reactor | Maven 3.9.9 in Docker build image |
| Persistence | Spring Data JPA / Hibernate | Managed by Spring Boot 3.3.4 |
| Database driver | PostgreSQL JDBC | Runtime dependency; version managed by Spring Boot |
| Security | Spring Security + JJWT | JJWT 0.11.5 |
| OpenAPI | SpringDoc OpenAPI | 2.6.0 |
| Backend runtime image | Eclipse Temurin JRE | Java 21, Ubuntu Jammy |
| Frontend | React / React DOM | 19.2.7 |
| Frontend build | Vite | 8.1.0 |
| Frontend language tooling | TypeScript | ~6.0.2 |
| Frontend routing/icons | React Router / Lucide | 7.18.0 / 1.21.0 |
| Package manager | npm | Lock file: `feedback-module-react/package-lock.json` |

Node.js is not pinned in the repository. Use a current Node.js LTS release compatible with Vite 8 for frontend builds, and pin the chosen version in Jenkins or the frontend deployment image.

## 4. Backend services and ports

| Service | Source module | Maven artifact / packaged JAR prefix | HTTP port | Main responsibilities |
|---|---|---|---:|---|
| Auth & Tenant | `auth-tenant-service` | `auth-tenant-service` | 8081 | Authentication, users, tenants, super-admin APIs |
| Survey & Feedback | `feedback-platform-service` | `feedback-survey-service` | 8082 | Surveys, templates, projects, questions, submissions |
| Analytics & AI | `analytics-ai-service` | `analytics-ai-service` | 8083 | Analytics, alerts, integrations, unified API documentation |

> The Survey service folder and its Maven artifact have different names. Use `feedback-platform-service` as the Docker/Maven module and `feedback-survey-service` as the artifact/JAR name.

## 5. Frontend and API routing

The React frontend has no explicit Vite port or proxy configuration, so `npm run dev` uses Vite's default port **5173**. API base URLs are currently hard-coded in `feedback-module-react/src/lib/api.js`.

| Frontend module name | Backend port | API base route |
|---|---:|---|
| `auth`, `tenant`, `superadmin` | 8081 | `http://localhost:8081/api` |
| `surveys`, `templates`, `feedback`, `projects` | 8082 | `http://localhost:8082/api` |
| `analytics`, `alerts`, `integrations` | 8083 | `http://localhost:8083/api` |

For non-local frontend deployments, replace the hard-coded localhost routing with environment-based API URLs or route requests through an API gateway/reverse proxy.

## 6. Database and profile configuration

All three backend services use PostgreSQL through Spring Data JPA. They share the same logical database configuration but maintain their own service ports and application data model.

| Profile | Intended use | Database behavior | Swagger/API documentation |
|---|---|---|---|
| `local` | Developer machine | Local PostgreSQL from `application-local.properties`; `ddl-auto=update` | Auth/Survey JSON docs enabled; Analytics unified UI enabled |
| `development` | Shared development environment | `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` can override development defaults | Auth/Survey JSON docs enabled; Analytics unified UI enabled |
| `staging` | AWS testing/staging instance | All DB values required from environment; `ddl-auto=validate` | Disabled by default |
| `production` | Production deployment | All DB values required from environment; `ddl-auto=validate` | Disabled by default |

The active profile is selected with `SPRING_PROFILES_ACTIVE`. `run_all.bat` reads the backend `.env` file for local Windows development. Docker containers and Jenkins deployments do **not** automatically read that file; they receive environment variables through Compose, Jenkins credentials, AWS Secrets Manager, or SSM Parameter Store.

### Required environment variables for testing/staging

| Variable | Purpose |
|---|---|
| `SPRING_PROFILES_ACTIVE` | `staging` for the AWS testing server |
| `DB_URL` | JDBC PostgreSQL URL, including required SSL parameters |
| `DB_USERNAME` / `DB_PASSWORD` | PostgreSQL application credentials |
| `JWT_SECRET` | Unique JWT signing secret; required in production and recommended for every non-local environment |
| `JWT_EXPIRATION_MS` | JWT lifetime; defaults to `86400000` milliseconds where configured |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed frontend origins |
| `DOCKER_REGISTRY`, `IMAGE_NAMESPACE`, `IMAGE_TAG` | Container image location/tag for Compose deployment |

Do not put real values in Markdown, Dockerfiles, Compose source, or Git-tracked dotenv files.

## 7. API documentation

When documentation is enabled in local/development, Analytics hosts the unified documentation page:

```text
http://localhost:8083/swagger-ui.html
```

The page selects among these source documents:

| Service | OpenAPI JSON endpoint |
|---|---|
| Auth & Tenant | `http://localhost:8081/v3/api-docs` |
| Survey & Feedback | `http://localhost:8082/v3/api-docs` |
| Analytics & AI | `http://localhost:8083/v3/api-docs` |

Swagger/OpenAPI is disabled by default in staging and production. This is intentional; do not use OpenAPI endpoints as a health check.

## 8. Local development commands

### Backend

```bat
cd /d C:\Projects\feedback_survey\feedback-module-backend-services
run_all.bat
```

This starts ports 8081, 8082, and 8083 using the profile in `.env`. To compile all backend modules without running them:

```bat
mvn --batch-mode clean compile
```

### Frontend

```bat
cd /d C:\Projects\feedback_survey\feedback-module-react
npm install
npm run dev
```

Useful frontend commands: `npm run build` performs `tsc && vite build`; `npm run preview` serves the production build locally.

## 9. Docker, Jenkins, and AWS testing deployment

The backend Docker deployment assets are located at the backend root:

| File | Purpose |
|---|---|
| `Dockerfile` | Builds one selected Maven module and runs it as a non-root Java 21 container |
| `.dockerignore` | Keeps secrets, targets, IDE files, and docs out of the image context |
| `compose.testing.yaml` | Runs all three services against an external PostgreSQL instance |
| `deploy/.env.testing.example` | Safe variable template for the EC2 runtime file |
| `Jenkinsfile` | Tests, builds, pushes, and deploys `dev` builds to testing |
| `docs/deployment/testing-server.md` | Detailed EC2/Jenkins setup, rollout, rollback, and security guide |

The testing Compose deployment publishes ports 8081, 8082, and 8083 on the EC2 host. AWS security groups should restrict them to approved source networks or a reverse proxy/load balancer. PostgreSQL remains external and is never started by Compose.

## 10. Current operational limitations and required follow-up

1. **Health checks:** the services do not currently include Spring Boot Actuator or `/actuator/health`; Docker/Jenkins cannot perform trustworthy readiness/liveness checks yet.
2. **Migrations:** Flyway/Liquibase is not configured. Because staging/production use `ddl-auto=validate`, the database schema must be migrated before deployment.
3. **Frontend deployment:** the frontend currently uses localhost API URLs. Add environment-driven API configuration or an API gateway before deploying it outside local development.
4. **Secrets:** `.env` has historically been tracked. Rotate exposed credentials, remove it from Git with `git rm --cached .env`, and use managed secrets.
5. **JWT configuration:** configure a unique `JWT_SECRET` in staging as well as production; do not rely on base-property fallback values.

## 11. Where to start

1. Read this document for architecture, versions, ports, and configuration names.
2. Use `docs/deployment/testing-server.md` before configuring Jenkins or EC2.
3. Populate an ignored `.env.testing` from `deploy/.env.testing.example` using secure values.
4. Ensure PostgreSQL schema readiness, AWS network access, and image-registry pull access.
5. Run the Jenkins pipeline from the `dev` branch and verify container logs after deployment.

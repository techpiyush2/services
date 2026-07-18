# AWS Testing Server Deployment Guide

## Scope

This guide deploys the three Spring Boot backend services as Docker containers on an AWS EC2 testing instance. Jenkins builds the images, pushes them to a private registry, and uses SSH to run Docker Compose on the instance. It does **not** create AWS infrastructure, databases, credentials, or schema migrations.

## Project and runtime requirements

| Item | Required version / detail |
|---|---|
| Source build | Maven reactor in `feedback-module-backend-services` |
| Build JDK | Java 21 |
| Docker build image | `maven:3.9.9-eclipse-temurin-21` |
| Runtime image | Eclipse Temurin JRE 21 on Ubuntu Jammy |
| Spring Boot | 3.3.4 |
| Database | External PostgreSQL, reachable on TCP 5432 |
| Container runtime | Docker Engine 24+ and Docker Compose v2 |
| Jenkins agent | Git, Docker CLI/daemon access, SSH Agent plugin, Credentials Binding plugin |

`feedback-platform-service` is the source directory for the Survey service, but its Maven artifact and JAR are named `feedback-survey-service`. The supplied Docker/Compose/Jenkins files account for this difference.

## Service port map

| Service | Maven artifact | Container port | Default EC2 host port | Purpose |
|---|---|---:|---:|---|
| Auth & Tenant | `auth-tenant-service` | 8081 | 8081 | Authentication and tenant APIs |
| Survey & Feedback | `feedback-survey-service` | 8082 | 8082 | Surveys, templates, projects, and responses |
| Analytics & AI | `analytics-ai-service` | 8083 | 8083 | Analytics, alerts, integrations, unified API docs in enabled profiles |
| PostgreSQL | External service | 5432 | Not published by Compose | Shared application database |

Restrict inbound EC2 security-group access to 8081–8083 to trusted testing clients or an API gateway/load balancer. Do not expose PostgreSQL publicly.

## Required runtime configuration

Create `/opt/feedback-platform/.env.testing` on the EC2 instance from `deploy/.env.testing.example`. Jenkins should upload the real file using its `feedback-testing-env` **secret-file** credential.

Required values: `DOCKER_REGISTRY`, `IMAGE_TAG`, `SPRING_PROFILES_ACTIVE`, `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, and `CORS_ALLOWED_ORIGINS`.

Use `SPRING_PROFILES_ACTIVE=staging` for the testing server. Staging and production require database settings and use `ddl-auto=validate`; ensure the target schema has been migrated before deployment. This repository does not currently include Flyway or Liquibase migrations.

Never copy the tracked development `.env` to EC2 or into an image. Rotate its values before an externally reachable deployment. The Docker build context excludes dotenv files.

## First-time EC2 preparation

1. Install Docker Engine and Docker Compose v2 on an Ubuntu/Amazon Linux EC2 instance.
2. Give the deployment user Docker permission and create the deployment path:
   ```sh
   sudo install -d -o ubuntu -g ubuntu /opt/feedback-platform
   sudo usermod -aG docker ubuntu
   ```
3. Give the instance permission to pull from the registry. For Amazon ECR, attach a least-privilege instance profile and configure ECR Docker login/credential helper. For another private registry, configure a Docker credential helper on the instance.
4. Permit SSH from Jenkins and application ports only from approved security groups/CIDRs.
5. Confirm EC2 can reach the PostgreSQL host and port 5432 using its security-group rules.

## Local image build check

From `feedback-module-backend-services`, set non-secret example values and build one service:
```sh
docker build --build-arg SERVICE_MODULE=auth-tenant-service \
  --build-arg SERVICE_JAR=auth-tenant-service-0.0.1-SNAPSHOT.jar \
  --build-arg SERVICE_PORT=8081 -t feedback/auth-tenant:local .
```

Build all images through Compose after supplying required environment values:
```sh
docker compose --env-file deploy/.env.testing -f compose.testing.yaml build
```

## Jenkins pipeline configuration

The included `Jenkinsfile` expects a Linux Jenkins agent labelled `docker` and these credentials:

| Jenkins credential ID | Type | Purpose |
|---|---|---|
| `docker-registry-credentials` | Username/password | Push three images to the private registry |
| `feedback-testing-env` | Secret file | Populated `.env.testing` runtime configuration |
| `aws-testing-server-ssh` | SSH private key | Deploy Compose file and runtime env file to EC2 |

Set the pipeline `DOCKER_REGISTRY`, `DEPLOY_HOST`, and `DEPLOY_USER` parameters to the real testing environment. For a private registry, the EC2 instance must already be permitted to pull images; the Jenkinsfile deliberately does not send registry passwords over SSH.

Pipeline flow:

1. Runs Maven tests inside the pinned Java 21 Maven image.
2. Builds Auth, Survey, and Analytics images with the root multi-stage `Dockerfile`.
3. Tags every image with Jenkins `${BUILD_NUMBER}` and pushes it to the configured registry.
4. On the `dev` multibranch pipeline only, copies Compose plus the protected runtime file to EC2.
5. Runs `docker compose pull` and `docker compose up -d --remove-orphans` remotely.

Do not run this pipeline against production until secrets are rotated, migrations are added, and a reviewed production deployment process exists.

## Manual EC2 deployment and rollback

On the EC2 instance:
```sh
cd /opt/feedback-platform
export DOCKER_REGISTRY=registry.example.com
export IMAGE_NAMESPACE=feedback
export IMAGE_TAG=123
sudo docker compose --env-file .env.testing -f compose.testing.yaml pull
sudo docker compose --env-file .env.testing -f compose.testing.yaml up -d --remove-orphans
sudo docker compose -f compose.testing.yaml ps
sudo docker compose -f compose.testing.yaml logs --tail=100 analytics-ai
```

Rollback uses a known prior image tag:
```sh
export IMAGE_TAG=122
sudo docker compose --env-file .env.testing -f compose.testing.yaml pull
sudo docker compose --env-file .env.testing -f compose.testing.yaml up -d --remove-orphans
```

## Verification and monitoring

The application currently has no Spring Boot Actuator or health endpoint. Docker Compose therefore cannot perform a truthful readiness/liveness check, and Jenkins cannot safely declare a zero-downtime deployment healthy from an HTTP probe. Verify container status and logs after every testing deployment:
```sh
sudo docker compose -f compose.testing.yaml ps
sudo docker compose -f compose.testing.yaml logs --tail=100 auth-tenant feedback-survey analytics-ai
```

Add `spring-boot-starter-actuator`, expose only `/actuator/health`, and add Docker/ALB health checks before production or automated traffic switching. SpringDoc/Swagger is disabled in `staging` and `production`; it is not a health endpoint and should not be exposed as one.

## Security checklist

- Use AWS Secrets Manager, SSM Parameter Store, or Jenkins secret-file credentials for database/JWT values.
- Rotate the credentials that have previously appeared in tracked `.env` and development configuration files; add `.env` with `git rm --cached .env` after rotation.
- Configure a unique `JWT_SECRET` for staging as well as production; never use the base default secret.
- Use TLS at an ALB/reverse proxy and restrict EC2 inbound ports 8081–8083.
- Keep Docker images, Jenkins agents, the OS, and PostgreSQL patched.
- Introduce Flyway/Liquibase before any environment that uses `ddl-auto=validate`.

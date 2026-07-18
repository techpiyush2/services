# syntax=docker/dockerfile:1
# Build one service at a time. Example:
# docker build --build-arg SERVICE_MODULE=auth-tenant-service \
#   --build-arg SERVICE_JAR=auth-tenant-service-0.0.1-SNAPSHOT.jar \
#   --build-arg SERVICE_PORT=8081 -t feedback/auth-tenant:local .
FROM maven:3.9.9-eclipse-temurin-21 AS builder
WORKDIR /workspace
COPY . .

ARG SERVICE_MODULE
ARG SERVICE_JAR
RUN test -n "$SERVICE_MODULE" && test -n "$SERVICE_JAR"
RUN mvn --batch-mode --no-transfer-progress -pl "$SERVICE_MODULE" -am clean package -DskipTests \
    && test -f "$SERVICE_MODULE/target/$SERVICE_JAR" \
    && cp "$SERVICE_MODULE/target/$SERVICE_JAR" /tmp/application.jar

FROM eclipse-temurin:21-jre-jammy
ARG SERVICE_PORT
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75.0 -Djava.security.egd=file:/dev/./urandom"
WORKDIR /app
RUN groupadd --system spring && useradd --system --gid spring --home-dir /app spring
COPY --from=builder --chown=spring:spring /tmp/application.jar /app/app.jar
USER spring
EXPOSE ${SERVICE_PORT}
ENTRYPOINT ["sh", "-c", "exec java $JAVA_TOOL_OPTIONS -jar /app/app.jar"]

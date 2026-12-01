# etapa 1: compilar el modulo indicado en MODULE
FROM maven:3.9-eclipse-temurin-17 AS build
ARG MODULE
WORKDIR /app
COPY ${MODULE}/pom.xml .
COPY ${MODULE}/src ./src
RUN mvn -B -q -DskipTests package

# etapa 2: imagen final solo con java y el jar
FROM eclipse-temurin:17-jre
WORKDIR /app
RUN useradd --system app
COPY --from=build /app/target/*.jar app.jar
USER app
ENTRYPOINT ["java", "-jar", "app.jar"]

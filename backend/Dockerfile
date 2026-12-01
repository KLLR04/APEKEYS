# Un solo Dockerfile para los 6 módulos. El compose indica cuál compilar con MODULE.
#   docker build --build-arg MODULE=ms-usuario -t apekeys-ms-usuario .

# Etapa 1: compilar con Maven (Java 17, igual que los pom.xml)
FROM maven:3.9-eclipse-temurin-17 AS build
ARG MODULE
WORKDIR /app
COPY ${MODULE}/pom.xml .
RUN mvn -q -B dependency:go-offline
COPY ${MODULE}/src ./src
RUN mvn -q -B package -DskipTests

# Etapa 2: imagen final liviana, solo con el JRE, y con un usuario sin privilegios
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY --from=build /app/target/*.jar app.jar
USER app
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=70", "-XX:+UseSerialGC", "-Xss512k", "-XX:TieredStopAtLevel=1", "-jar", "app.jar"]

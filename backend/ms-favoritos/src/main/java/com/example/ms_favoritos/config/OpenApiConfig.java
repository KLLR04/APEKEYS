package com.example.ms_favoritos.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

// documentacion swagger: abrir http://localhost:<puerto>/swagger-ui.html
// el boton "Authorize" permite pegar el token jwt del login para probar las rutas protegidas
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI apekeysOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("APEKEYS · ms-favoritos")
                        .version("1.0")
                        .description("Lista de deseos (favoritos) de cada usuario. Las rutas se consumen a traves del API Gateway (puerto 8080)."))
                .components(new Components().addSecuritySchemes("bearer",
                        new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")))
                .addSecurityItem(new SecurityRequirement().addList("bearer"));
    }
}

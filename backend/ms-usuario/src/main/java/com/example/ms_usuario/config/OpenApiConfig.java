package com.example.ms_usuario.config;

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
                        .title("APEKEYS · ms-usuario")
                        .version("1.0")
                        .description("Registro, inicio de sesión con JWT, perfil, administración de usuarios y mensajes de contacto. Las rutas se consumen a traves del API Gateway (puerto 8080)."))
                .components(new Components().addSecuritySchemes("bearer",
                        new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")))
                .addSecurityItem(new SecurityRequirement().addList("bearer"));
    }
}

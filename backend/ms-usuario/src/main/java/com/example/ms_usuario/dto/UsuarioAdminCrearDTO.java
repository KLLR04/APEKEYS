package com.example.ms_usuario.dto;

import java.time.LocalDate;

// el administrador crea un usuario con cualquier rol (ADMINISTRADOR, VENDEDOR o CLIENTE)
public record UsuarioAdminCrearDTO(
        String email,
        String password,
        String nombre,
        String apellido,
        String rol,
        String run,
        LocalDate fechaNacimiento,
        String region,
        String comuna,
        String direccion,
        Boolean activo
) {
}

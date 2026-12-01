package com.example.ms_usuario.dto;

import java.time.LocalDate;

public record UsuarioResponseDTO(
        String email,
        String nombre,
        String apellido,
        Integer idTipoUsuario,
        String rol,
        String run,
        LocalDate fechaNacimiento,
        String region,
        String comuna,
        String direccion,
        boolean activo
) {
}

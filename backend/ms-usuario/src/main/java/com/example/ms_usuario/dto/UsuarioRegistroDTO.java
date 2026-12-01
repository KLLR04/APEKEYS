package com.example.ms_usuario.dto;

import java.time.LocalDate;

public record UsuarioRegistroDTO(
        String email,
        String password,
        String nombre,
        String apellido,
        String run,
        LocalDate fechaNacimiento,
        String region,
        String comuna,
        String direccion
) {
    // registro solo con los datos obligatorios
    public UsuarioRegistroDTO(String email, String password, String nombre, String apellido) {
        this(email, password, nombre, apellido, null, null, null, null, null);
    }
}

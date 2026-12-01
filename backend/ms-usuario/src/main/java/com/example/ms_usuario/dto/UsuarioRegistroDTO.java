package com.example.ms_usuario.dto;

// datos del formulario de registro del frontend (run, fecha, region, comuna y direccion son opcionales)
public record UsuarioRegistroDTO(
        String email,
        String password,
        String nombre,
        String apellido,
        String run,
        String fechaNacimiento,
        String region,
        String comuna,
        String direccion
) {

    // constructor corto: solo los datos obligatorios
    public UsuarioRegistroDTO(String email, String password, String nombre, String apellido) {
        this(email, password, nombre, apellido, null, null, null, null, null);
    }
}

package com.example.ms_usuario.dto;

public record PerfilActualizarDTO(
        String nombre,
        String apellido,
        String password,
        String region,
        String comuna,
        String direccion
) {
    public PerfilActualizarDTO(String nombre, String apellido, String password) {
        this(nombre, apellido, password, null, null, null);
    }
}

package com.example.ms_usuario.dto;

import java.time.LocalDate;

// datos que el administrador puede cambiar; los que vienen en null no se modifican
// (salvo nombre y apellido, que son obligatorios)
public record UsuarioActualizarDTO(
        String nombre,
        String apellido,
        Integer idTipoUsuario,
        String rol,
        String run,
        LocalDate fechaNacimiento,
        String region,
        String comuna,
        String direccion,
        Boolean activo,
        String password
) {
    public UsuarioActualizarDTO(String nombre, String apellido, Integer idTipoUsuario) {
        this(nombre, apellido, idTipoUsuario, null, null, null, null, null, null, null, null);
    }
}

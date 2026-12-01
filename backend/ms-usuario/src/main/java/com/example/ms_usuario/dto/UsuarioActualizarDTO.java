package com.example.ms_usuario.dto;

// datos que el administrador puede cambiar de un usuario (los campos en null no se modifican,
// salvo nombre, apellido e idTipoUsuario que son obligatorios)
public record UsuarioActualizarDTO(
        String nombre,
        String apellido,
        Integer idTipoUsuario,
        String run,
        String fechaNacimiento,
        String region,
        String comuna,
        String direccion,
        Boolean activo,
        String password
) {

    // constructor corto: solo los datos obligatorios
    public UsuarioActualizarDTO(String nombre, String apellido, Integer idTipoUsuario) {
        this(nombre, apellido, idTipoUsuario, null, null, null, null, null, null, null);
    }
}

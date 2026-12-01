package com.example.ms_usuario.service;

import com.example.ms_usuario.config.DataInitializer;
import com.example.ms_usuario.dto.PerfilActualizarDTO;
import com.example.ms_usuario.dto.UsuarioActualizarDTO;
import com.example.ms_usuario.dto.UsuarioAdminCrearDTO;
import com.example.ms_usuario.dto.UsuarioRegistroDTO;
import com.example.ms_usuario.model.TipoUsuario;
import com.example.ms_usuario.model.Usuario;
import com.example.ms_usuario.repository.TipoUsuarioRepository;
import com.example.ms_usuario.repository.UsuarioRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;

@Service
public class UsuarioService {

    // mismas reglas que el frontend: entre 4 y 10 caracteres
    static final int LARGO_MINIMO_PASSWORD = 4;
    static final int LARGO_MAXIMO_PASSWORD = 10;

    private final UsuarioRepository usuarioRepository;
    private final TipoUsuarioRepository tipoUsuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            TipoUsuarioRepository tipoUsuarioRepository,
            PasswordEncoder passwordEncoder) {

        this.usuarioRepository = usuarioRepository;
        this.tipoUsuarioRepository = tipoUsuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // listar usuarios
    public List<Usuario> listar() {
        return usuarioRepository.findAll();
    }

    // buscar usuario por email
    public Usuario buscarPorEmail(String email) {

        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Debe indicar un correo"
            );
        }

        return usuarioRepository.findById(normalizarEmail(email))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuario no encontrado"
                ));
    }

    // registrar un usuario nuevo con rol cliente (registro publico)
    public Usuario registrar(UsuarioRegistroDTO datos) {

        if (datos == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debe completar todos los campos");
        }

        validarObligatorios(datos.email(), datos.password(), datos.nombre(), datos.apellido());
        TipoUsuario tipoCliente = buscarTipo(DataInitializer.ROL_CLIENTE);

        return crear(datos.email(), datos.password(), datos.nombre(), datos.apellido(), tipoCliente,
                datos.run(), datos.fechaNacimiento(), datos.region(), datos.comuna(), datos.direccion(), true);
    }

    // crear un usuario con cualquier rol como administrador
    public Usuario crearComoAdmin(UsuarioAdminCrearDTO datos) {

        if (datos == null || estaVacio(datos.rol())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debe completar todos los campos");
        }

        validarObligatorios(datos.email(), datos.password(), datos.nombre(), datos.apellido());

        return crear(datos.email(), datos.password(), datos.nombre(), datos.apellido(), buscarTipo(datos.rol()),
                datos.run(), datos.fechaNacimiento(), datos.region(), datos.comuna(), datos.direccion(),
                datos.activo() == null || datos.activo());
    }

    private Usuario crear(
            String emailCrudo, String password, String nombre, String apellido, TipoUsuario tipo,
            String run, LocalDate fechaNacimiento, String region, String comuna, String direccion,
            boolean activo) {

        String email = normalizarEmail(emailCrudo);

        validarEmail(email);
        validarPassword(password);
        validarNombreApellido(nombre, apellido);

        if (usuarioRepository.existsById(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Ya existe una cuenta con ese correo"
            );
        }

        Usuario usuario = new Usuario();

        usuario.setEmail(email);
        usuario.setPassword(passwordEncoder.encode(password));
        usuario.setNombre(nombre.trim());
        usuario.setApellido(apellido.trim());
        usuario.setTipoUsuario(tipo);
        usuario.setActivo(activo);
        usuario.setFechaNacimiento(fechaNacimiento);
        aplicarDireccion(usuario, region, comuna, direccion);
        aplicarRun(usuario, run);

        return usuarioRepository.save(usuario);
    }

    // actualizar los datos de un usuario como administrador
    // los campos opcionales que llegan en null no se modifican
    public Usuario actualizar(String email, UsuarioActualizarDTO datos, String emailSesion) {

        Usuario usuario = buscarPorEmail(email);

        if (datos == null
                || estaVacio(datos.nombre())
                || estaVacio(datos.apellido())
                || (datos.idTipoUsuario() == null && estaVacio(datos.rol()))) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Debe completar todos los campos"
            );
        }

        validarNombreApellido(datos.nombre(), datos.apellido());

        // el rol puede venir como id o como texto (ADMINISTRADOR, VENDEDOR, CLIENTE)
        TipoUsuario tipoUsuario = datos.idTipoUsuario() != null
                ? tipoUsuarioRepository
                        .findById(datos.idTipoUsuario())
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "El tipo de usuario indicado no existe"
                        ))
                : buscarTipo(datos.rol());

        boolean esMismo = esMismoUsuario(usuario.getEmail(), emailSesion);

        // un administrador no puede quitarse su propio rol y dejar el sistema sin acceso
        if (esMismo && !DataInitializer.ROL_ADMINISTRADOR.equalsIgnoreCase(tipoUsuario.getDescripcion())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No puedes quitarte tu propio rol de administrador"
            );
        }

        // ni desactivar su propia cuenta
        if (esMismo && Boolean.FALSE.equals(datos.activo())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No puedes desactivar tu propia cuenta"
            );
        }

        usuario.setNombre(datos.nombre().trim());
        usuario.setApellido(datos.apellido().trim());
        usuario.setTipoUsuario(tipoUsuario);

        if (datos.activo() != null) {
            usuario.setActivo(datos.activo());
        }
        if (datos.fechaNacimiento() != null) {
            usuario.setFechaNacimiento(datos.fechaNacimiento());
        }
        if (datos.run() != null) {
            aplicarRun(usuario, datos.run());
        }
        if (datos.region() != null || datos.comuna() != null || datos.direccion() != null) {
            aplicarDireccion(usuario, datos.region(), datos.comuna(), datos.direccion());
        }

        // cambiar la contrasena solo si viene informada
        if (!estaVacio(datos.password())) {
            validarPassword(datos.password());
            usuario.setPassword(passwordEncoder.encode(datos.password()));
        }

        return usuarioRepository.save(usuario);
    }

    // actualizar el perfil del usuario autenticado
    public Usuario actualizarPerfil(String email, PerfilActualizarDTO datos) {

        Usuario usuario = buscarPorEmail(email);

        if (datos == null || estaVacio(datos.nombre()) || estaVacio(datos.apellido())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Debe indicar nombre y apellido"
            );
        }

        validarNombreApellido(datos.nombre(), datos.apellido());

        usuario.setNombre(datos.nombre().trim());
        usuario.setApellido(datos.apellido().trim());

        if (datos.region() != null || datos.comuna() != null || datos.direccion() != null) {
            aplicarDireccion(usuario, datos.region(), datos.comuna(), datos.direccion());
        }

        // cambiar la contrasena solo si viene informada
        if (!estaVacio(datos.password())) {
            validarPassword(datos.password());
            usuario.setPassword(passwordEncoder.encode(datos.password()));
        }

        return usuarioRepository.save(usuario);
    }

    // eliminar usuario por email
    public void eliminar(String email, String emailSesion) {

        Usuario usuario = buscarPorEmail(email);

        // un administrador no puede eliminar su propia cuenta
        if (esMismoUsuario(usuario.getEmail(), emailSesion)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No puedes eliminar tu propia cuenta"
            );
        }

        usuarioRepository.delete(usuario);
    }

    private void validarObligatorios(String email, String password, String nombre, String apellido) {
        if (estaVacio(email) || estaVacio(password) || estaVacio(nombre) || estaVacio(apellido)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Debe completar todos los campos"
            );
        }
    }

    private TipoUsuario buscarTipo(String descripcion) {
        return tipoUsuarioRepository
                .findByDescripcionIgnoreCase(descripcion.trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "El tipo de usuario " + descripcion + " no existe"
                ));
    }

    private void aplicarRun(Usuario usuario, String run) {

        if (estaVacio(run)) {
            usuario.setRun(null);
            return;
        }

        // mismo formato que el frontend: sin puntos ni guion y con K mayuscula
        String limpio = run.replaceAll("[.\\-\\s]", "").toUpperCase(Locale.ROOT);

        if (!limpio.matches("^\\d{7,8}[0-9K]$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El RUN no es valido");
        }

        if (usuarioRepository.existsByRunAndEmailNot(limpio, usuario.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una cuenta registrada con ese RUN");
        }

        usuario.setRun(limpio);
    }

    private void aplicarDireccion(Usuario usuario, String region, String comuna, String direccion) {

        if (direccion != null && direccion.trim().length() > 300) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La direccion no puede superar 300 caracteres");
        }

        usuario.setRegion(estaVacio(region) ? null : region.trim());
        usuario.setComuna(estaVacio(comuna) ? null : comuna.trim());
        usuario.setDireccion(estaVacio(direccion) ? null : direccion.trim());
    }

    private boolean estaVacio(String texto) {
        return texto == null || texto.isBlank();
    }

    private boolean esMismoUsuario(String email, String emailSesion) {
        return emailSesion != null && normalizarEmail(emailSesion).equals(normalizarEmail(email));
    }

    private String normalizarEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private void validarEmail(String email) {

        if (email.length() > 100
                || !email.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El correo no es valido"
            );
        }
    }

    private void validarPassword(String password) {

        if (password.length() < LARGO_MINIMO_PASSWORD
                || password.length() > LARGO_MAXIMO_PASSWORD) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La contraseña debe tener entre 4 y 10 caracteres"
            );
        }
    }

    // mismos limites que el frontend: nombre hasta 50 y apellidos hasta 100
    private void validarNombreApellido(String nombre, String apellido) {

        if (nombre.trim().length() > 50 || apellido.trim().length() > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El nombre no puede superar 50 caracteres y el apellido 100"
            );
        }
    }
}

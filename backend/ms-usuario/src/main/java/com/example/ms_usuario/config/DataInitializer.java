package com.example.ms_usuario.config;

import com.example.ms_usuario.model.TipoUsuario;
import com.example.ms_usuario.model.Usuario;
import com.example.ms_usuario.repository.TipoUsuarioRepository;
import com.example.ms_usuario.repository.UsuarioRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.Locale;

@Component
public class DataInitializer implements CommandLineRunner {

    public static final String ROL_ADMINISTRADOR = "ADMINISTRADOR";
    public static final String ROL_VENDEDOR = "VENDEDOR";
    public static final String ROL_CLIENTE = "CLIENTE";

    private final TipoUsuarioRepository tipoUsuarioRepository;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    private final String adminEmail;
    private final String adminPassword;
    private final String adminNombre;
    private final String adminApellido;

    private final boolean demoHabilitado;
    private final String clientePassword;
    private final String vendedorPassword;

    public DataInitializer(
            TipoUsuarioRepository tipoUsuarioRepository,
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.email}") String adminEmail,
            @Value("${app.admin.password}") String adminPassword,
            @Value("${app.admin.nombre}") String adminNombre,
            @Value("${app.admin.apellido}") String adminApellido,
            @Value("${app.demo.habilitado:true}") boolean demoHabilitado,
            @Value("${app.demo.cliente-password}") String clientePassword,
            @Value("${app.demo.vendedor-password}") String vendedorPassword) {

        this.tipoUsuarioRepository = tipoUsuarioRepository;
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.adminNombre = adminNombre;
        this.adminApellido = adminApellido;
        this.demoHabilitado = demoHabilitado;
        this.clientePassword = clientePassword;
        this.vendedorPassword = vendedorPassword;
    }

    @Override
    public void run(String... args) {

        // crear los tipos de usuario base si no existen
        TipoUsuario administrador = buscarOCrearTipo(ROL_ADMINISTRADOR);
        TipoUsuario vendedor = buscarOCrearTipo(ROL_VENDEDOR);
        TipoUsuario cliente = buscarOCrearTipo(ROL_CLIENTE);

        // crear el usuario administrador inicial si no existe
        crearSiNoExiste(adminEmail, adminPassword, adminNombre, adminApellido, administrador,
                "190110222", LocalDate.of(1995, 3, 12),
                "Región Metropolitana de Santiago", "Santiago", "Av. Casa Matriz 1234");

        // cuentas de prueba que muestra la pantalla de login del frontend
        if (demoHabilitado) {
            crearSiNoExiste("cliente@gmail.com", clientePassword, "Camila", "Rojas Pérez", cliente,
                    "211234563", LocalDate.of(2002, 7, 25),
                    "Región de Valparaíso", "Viña del Mar", "Calle Prueba 456");
            crearSiNoExiste("vendedor@duoc.cl", vendedorPassword, "Diego", "Pérez", vendedor,
                    "185551237", null,
                    "Región del Biobío", "Concepción", "Sucursal de prueba");
        }
    }

    private void crearSiNoExiste(
            String emailCrudo, String password, String nombre, String apellido, TipoUsuario tipo,
            String run, LocalDate fechaNacimiento, String region, String comuna, String direccion) {

        String email = emailCrudo.trim().toLowerCase(Locale.ROOT);

        if (usuarioRepository.existsById(email)) {
            return;
        }

        Usuario usuario = new Usuario();
        usuario.setEmail(email);
        usuario.setPassword(passwordEncoder.encode(password));
        usuario.setNombre(nombre);
        usuario.setApellido(apellido);
        usuario.setTipoUsuario(tipo);
        usuario.setActivo(true);
        // el run es unico: si ya lo usa otra cuenta, se deja vacio
        usuario.setRun(usuarioRepository.existsByRunAndEmailNot(run, email) ? null : run);
        usuario.setFechaNacimiento(fechaNacimiento);
        usuario.setRegion(region);
        usuario.setComuna(comuna);
        usuario.setDireccion(direccion);

        usuarioRepository.save(usuario);
    }

    private TipoUsuario buscarOCrearTipo(String descripcion) {

        return tipoUsuarioRepository
                .findByDescripcionIgnoreCase(descripcion)
                .orElseGet(() -> {
                    TipoUsuario tipo = new TipoUsuario();
                    tipo.setDescripcion(descripcion);

                    return tipoUsuarioRepository.save(tipo);
                });
    }
}

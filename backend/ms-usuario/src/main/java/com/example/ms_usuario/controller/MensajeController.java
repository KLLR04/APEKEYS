package com.example.ms_usuario.controller;

import com.example.ms_usuario.model.Mensaje;
import com.example.ms_usuario.repository.MensajeRepository;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/mensajes")
public class MensajeController {

    private final MensajeRepository mensajeRepository;

    public MensajeController(MensajeRepository mensajeRepository) {
        this.mensajeRepository = mensajeRepository;
    }

    // recibir un mensaje del formulario de contacto (publico)
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Mensaje crear(@RequestBody Mensaje datos) {

        if (datos == null
                || vacio(datos.getNombre())
                || vacio(datos.getEmail())
                || vacio(datos.getComentario())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debe completar nombre, correo y comentario");
        }

        if (datos.getNombre().trim().length() > 100
                || datos.getEmail().trim().length() > 100
                || datos.getComentario().trim().length() > 500) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El mensaje es demasiado largo");
        }

        Mensaje mensaje = new Mensaje();
        mensaje.setNombre(datos.getNombre().trim());
        mensaje.setEmail(datos.getEmail().trim().toLowerCase());
        mensaje.setComentario(datos.getComentario().trim());
        mensaje.setFecha(LocalDateTime.now());

        return mensajeRepository.save(mensaje);
    }

    // listar mensajes recibidos como administrador
    @GetMapping
    public List<Mensaje> listar() {
        return mensajeRepository.findAllByOrderByFechaDesc();
    }

    private boolean vacio(String texto) {
        return texto == null || texto.isBlank();
    }
}

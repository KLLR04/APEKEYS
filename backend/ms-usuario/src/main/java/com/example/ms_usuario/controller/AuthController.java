package com.example.ms_usuario.controller;

import com.example.ms_usuario.dto.LoginRequestDTO;
import com.example.ms_usuario.dto.LoginResponseDTO;
import com.example.ms_usuario.service.AuthService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // iniciar sesion y obtener token
    @PostMapping("/login")
    public ResponseEntity<LoginResponseDTO> login(
            @RequestBody LoginRequestDTO datos) {

        return ResponseEntity.ok(authService.login(datos));
    }

    // renovar el token antes de que venza: exige un token vigente (si ya vencio, responde 401)
    @PostMapping("/renovar")
    public ResponseEntity<LoginResponseDTO> renovar(
            @AuthenticationPrincipal String email) {

        return ResponseEntity.ok(authService.renovar(email));
    }
}

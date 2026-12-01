package com.example.ms_pedidos.dto;

public record CompradorResponse(
        String nombre,
        String email,
        String direccion,
        String comuna,
        String region
) {
}

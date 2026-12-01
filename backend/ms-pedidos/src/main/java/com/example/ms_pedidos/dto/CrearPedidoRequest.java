package com.example.ms_pedidos.dto;

// datos que el cliente confirma en el checkout (todos opcionales)
public record CrearPedidoRequest(
        String compradorNombre,
        String compradorEmail,
        String direccion,
        String comuna,
        String region,
        String entrega
) {
}

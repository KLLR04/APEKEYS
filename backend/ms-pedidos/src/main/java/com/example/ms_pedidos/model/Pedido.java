package com.example.ms_pedidos.model;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "PEDIDO")
public class Pedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_pedido")
    private Integer idPedido;

    @Column(name = "fecha_pedido", nullable = false)
    private LocalDate fechaPedido;

    @Column(name = "estado", length = 1, nullable = false)
    private String estado;

    @Column(name = "total_a_pagar", precision = 6, scale = 0, nullable = false)
    private BigDecimal totalAPagar;

    @Column(name = "USUARIO_email", length = 100, nullable = false)
    private String usuarioEmail;

    // datos de facturacion y entrega que el cliente confirma en el checkout
    @Column(name = "comprador_nombre", length = 100)
    private String compradorNombre;

    @Column(name = "comprador_email", length = 100)
    private String compradorEmail;

    @Column(name = "direccion", length = 300)
    private String direccion;

    @Column(name = "comuna", length = 100)
    private String comuna;

    @Column(name = "region", length = 100)
    private String region;

    @Column(name = "entrega", length = 50)
    private String entrega;

    public Pedido() {
    }

    // gett

    public Integer getIdPedido() {
        return idPedido;
    }

    public LocalDate getFechaPedido() {
        return fechaPedido;
    }

    public String getEstado() {
        return estado;
    }

    public BigDecimal getTotalAPagar() {
        return totalAPagar;
    }

    public String getUsuarioEmail() {
        return usuarioEmail;
    }

    // sett

    public void setIdPedido(Integer idPedido) {
        this.idPedido = idPedido;
    }

    public void setFechaPedido(LocalDate fechaPedido) {
        this.fechaPedido = fechaPedido;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public void setTotalAPagar(BigDecimal totalAPagar) {
        this.totalAPagar = totalAPagar;
    }

    public void setUsuarioEmail(String usuarioEmail) {
        this.usuarioEmail = usuarioEmail;
    }

    public String getCompradorNombre() { return compradorNombre; }
    public void setCompradorNombre(String compradorNombre) { this.compradorNombre = compradorNombre; }

    public String getCompradorEmail() { return compradorEmail; }
    public void setCompradorEmail(String compradorEmail) { this.compradorEmail = compradorEmail; }

    public String getDireccion() { return direccion; }
    public void setDireccion(String direccion) { this.direccion = direccion; }

    public String getComuna() { return comuna; }
    public void setComuna(String comuna) { this.comuna = comuna; }

    public String getRegion() { return region; }
    public void setRegion(String region) { this.region = region; }

    public String getEntrega() { return entrega; }
    public void setEntrega(String entrega) { this.entrega = entrega; }
}

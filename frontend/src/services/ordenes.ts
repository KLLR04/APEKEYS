import type { Orden } from '../types'
import { enviar, pedir } from './api'

// Todos los pedidos (administrador y vendedor).
export const listarOrdenes = () => pedir<Orden[]>('/pedidos/admin')

// Mis pedidos (usuario conectado).
export const listarMisOrdenes = () => pedir<Orden[]>('/pedidos')

export interface DatosCompra {
  compradorNombre: string
  compradorEmail: string
  direccion: string
  comuna: string
  region: string
  entrega: string
}

// El backend arma el pedido con el carrito guardado en el servidor, cobra el precio real
// y descuenta el stock (todo o nada). El frontend solo manda los datos de facturación.
export const crearOrden = (datos: DatosCompra) => enviar<Orden>('/pedidos', 'POST', datos)

export const obtenerOrden = (id: number | string) => pedir<Orden>(`/pedidos/${id}`)

export const cambiarEstadoOrden = (id: number, estado: 'P' | 'E' | 'R') =>
  enviar<Orden>(`/pedidos/${id}/estado`, 'PUT', { estado })

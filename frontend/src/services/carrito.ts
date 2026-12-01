import type { ItemCarrito } from '../types'
import { enviar, pedir } from './api'

// El carrito vive en el servidor (ms-pedidos): cada usuario tiene el suyo.
interface CarritoBackend {
  idCarrito: number
  usuarioEmail: string
  productos: ItemCarrito[]
}

const items = (c: CarritoBackend) => c.productos ?? []

export const obtenerCarrito = async () => items(await pedir<CarritoBackend>('/carritos'))

export const agregarAlCarrito = async (productoId: number, cantidad: number) =>
  items(await enviar<CarritoBackend>('/carritos/productos', 'POST', { productoId, cantidad }))

export const cambiarCantidadCarrito = async (productoId: number, cantidad: number) =>
  items(await enviar<CarritoBackend>(`/carritos/productos/${productoId}`, 'PUT', { cantidad }))

export const quitarDelCarrito = async (productoId: number) =>
  items(await pedir<CarritoBackend>(`/carritos/productos/${productoId}`, { method: 'DELETE' }))

export const vaciarCarrito = async () => items(await pedir<CarritoBackend>('/carritos', { method: 'DELETE' }))

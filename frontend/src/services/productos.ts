import type { Producto } from '../types'
import { enviar, pedir } from './api'

export const listarProductos = () => pedir<Producto[]>('/productos')

export const obtenerProducto = (id: number | string) => pedir<Producto>(`/productos/${id}`)

export const crearProducto = (datos: Omit<Producto, 'idProducto'>) =>
  enviar<Producto>('/productos', 'POST', datos)

export const actualizarProducto = (producto: Producto) =>
  enviar<Producto>(`/productos/${producto.idProducto}`, 'PUT', producto)

// El backend solo acepta PUT (producto completo): se toma el producto actual y se le aplican los cambios.
export const modificarProducto = (producto: Producto, cambios: Partial<Producto>) =>
  actualizarProducto({ ...producto, ...cambios })

export const eliminarProducto = (id: number) => pedir<unknown>(`/productos/${id}`, { method: 'DELETE' })

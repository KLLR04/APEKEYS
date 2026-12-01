import { createContext } from 'react'
import type { ItemCarrito, Producto } from '../types'

export interface CartValor {
  items: ItemCarrito[]
  // false mientras se trae el carrito desde el servidor
  cargado: boolean
  totalUnidades: number
  agregar: (producto: Producto, cantidad: number) => void
  cambiarCantidad: (productoId: number, cantidad: number) => void
  quitar: (productoId: number) => void
  reemplazar: (items: ItemCarrito[]) => void
  vaciar: () => void
}

export const CartContext = createContext<CartValor | null>(null)

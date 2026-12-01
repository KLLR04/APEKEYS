import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { CartContext } from './CartContext'
import type { ItemCarrito, Producto } from '../types'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { estaActivo } from '../utils/formato'
import {
  agregarAlCarrito,
  cambiarCantidadCarrito,
  obtenerCarrito,
  quitarDelCarrito,
  vaciarCarrito,
} from '../services/carrito'

// El carrito vive en el servidor (ms-pedidos, /api/carritos) y es de cada usuario.
// Aquí se guarda una copia para dibujar la página; cada cambio se manda al backend y
// se reemplaza la copia por lo que el backend responde (así nunca quedan distintos).
export default function CartProvider({ children }: { children: ReactNode }) {
  const { usuario } = useAuth()
  const { mostrar } = useToast()
  const email = usuario?.email ?? null

  // Se recuerda de quién es la copia: si cambia el usuario, la copia anterior no se muestra.
  const [guardado, setGuardado] = useState<{ email: string | null; items: ItemCarrito[] }>({ email: null, items: [] })
  const items = useMemo(() => (email && guardado.email === email ? guardado.items : []), [email, guardado])

  // Al iniciar sesión (o recargar con sesión), se trae el carrito guardado en el servidor.
  useEffect(() => {
    if (!email) return
    let activo = true
    obtenerCarrito()
      .then((nuevos) => {
        if (activo) setGuardado({ email, items: nuevos })
      })
      .catch(() => {
        /* sin conexión: el carrito se ve vacío hasta el próximo intento */
      })
    return () => {
      activo = false
    }
  }, [email])

  const valor = useMemo(() => {
    // Ejecuta una llamada al backend y guarda el carrito que devuelve.
    async function sincronizar(accion: () => Promise<ItemCarrito[]>, exito?: string) {
      try {
        const nuevos = await accion()
        setGuardado({ email, items: nuevos })
        if (exito) mostrar(exito)
      } catch (e) {
        mostrar(e instanceof Error ? e.message : 'No se pudo actualizar el carrito.', true)
      }
    }

    function agregar(producto: Producto, cantidad: number) {
      if (!estaActivo(producto) || producto.stock <= 0) {
        mostrar('Producto sin stock disponible', true)
        return
      }
      const enCarrito = items.find((i) => i.productoId === producto.idProducto)?.cantidad ?? 0
      const unidades = Math.max(1, Math.floor(Number(cantidad)) || 1)
      const permitidas = Math.min(unidades, producto.stock - enCarrito)
      if (permitidas <= 0) {
        mostrar(`Ya tienes todo el stock de ${producto.nombre} en el carrito`, true)
        return
      }
      sincronizar(() => agregarAlCarrito(producto.idProducto, permitidas), `${producto.nombre} agregado al carrito`)
    }

    // Deja el carrito igual a "nuevos": quita lo que sobra y corrige cantidades.
    async function reemplazar(nuevos: ItemCarrito[]) {
      await sincronizar(async () => {
        let resultado = items
        for (const actual of items) {
          const nuevo = nuevos.find((n) => n.productoId === actual.productoId)
          if (!nuevo) resultado = await quitarDelCarrito(actual.productoId)
          else if (nuevo.cantidad !== actual.cantidad)
            resultado = await cambiarCantidadCarrito(actual.productoId, nuevo.cantidad)
        }
        return resultado
      })
    }

    return {
      items,
      cargado: !email || guardado.email === email,
      totalUnidades: items.reduce((suma, i) => suma + i.cantidad, 0),
      agregar,
      cambiarCantidad: (productoId: number, cantidad: number) => {
        // Se muestra el cambio al tiro y luego se confirma con el backend.
        setGuardado({ email, items: items.map((i) => (i.productoId === productoId ? { ...i, cantidad } : i)) })
        sincronizar(() => cambiarCantidadCarrito(productoId, cantidad))
      },
      quitar: (productoId: number) => {
        sincronizar(() => quitarDelCarrito(productoId))
      },
      reemplazar,
      // Después de pagar el backend ya vació el carrito; esto actualiza la copia local.
      vaciar: () => {
        setGuardado({ email, items: [] })
        if (email) vaciarCarrito().catch(() => {})
      },
    }
  }, [email, items, mostrar, guardado.email])

  return <CartContext.Provider value={valor}>{children}</CartContext.Provider>
}

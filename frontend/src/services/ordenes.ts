// Órdenes de compra en el microservicio ms-pedidos (pasan por el gateway).
// En el backend se llaman "pedidos". Aquí se traducen a la forma "Orden" que usan las pantallas.
import { ErrorApi } from './api'
import type { LineaOrden, Orden } from '../types'
import { pedirBackend } from './backend'
import { leerToken } from './token'

interface PedidoBackend {
  idPedido: number
  fechaPedido: string // "2026-11-30"
  estado: string // P = pendiente, E = enviado, R = recibido
  totalAPagar: number
  usuarioEmail: string
  productos: {
    productoId: number
    nombreProducto: string
    cantidad: number
    precioUnitario: number
    subtotal: number
  }[]
}

const ESTADOS: Record<string, string> = { P: 'Pendiente', E: 'Enviado', R: 'Recibido' }

// El backend no guarda quién compró ni cómo se entrega: eso se recuerda en este navegador
// (solo para mostrar el resumen de la compra recién hecha).
const claveExtras = (id: number | string) => `apekeys_orden_${id}`
type Extras = Pick<Orden, 'comprador' | 'entrega'>

function leerExtras(id: number | string): Extras {
  try {
    return JSON.parse(sessionStorage.getItem(claveExtras(id)) ?? '{}') as Extras
  } catch {
    return {}
  }
}

const aOrden = (p: PedidoBackend): Orden => ({
  id: p.idPedido,
  usuario: p.usuarioEmail,
  // "T12:00:00" evita que la zona horaria corra la fecha un día hacia atrás.
  fecha: `${p.fechaPedido}T12:00:00`,
  total: Number(p.totalAPagar),
  estado: ESTADOS[p.estado] ?? p.estado,
  detalle: p.productos.map(
    (d): LineaOrden => ({
      productId: d.productoId,
      codigo: '',
      nombre: d.nombreProducto,
      precio: Number(d.precioUnitario),
      cantidad: d.cantidad,
      subtotal: Number(d.subtotal),
    }),
  ),
  ...leerExtras(p.idPedido),
})

function exigirToken() {
  const token = leerToken()
  if (!token) throw new ErrorApi('Debes iniciar sesión para comprar.', 401)
  return token
}

// Un pedido nace del carrito que el backend guarda para cada usuario. Por eso se hace en 3 pasos:
// 1) vaciar el carrito del servidor, 2) cargarle las líneas, 3) crear el pedido.
// ms-pedidos revisa precio y stock, descuenta el stock en ms-catalogo y guarda el pedido.
export async function crearOrden(datos: Omit<Orden, 'id'>): Promise<Orden> {
  const token = exigirToken()
  await pedirBackend('/carritos', { metodo: 'DELETE', token })
  for (const linea of datos.detalle) {
    await pedirBackend('/carritos/productos', {
      metodo: 'POST',
      datos: { productoId: linea.productId, cantidad: linea.cantidad },
      token,
    })
  }
  const pedido = await pedirBackend<PedidoBackend>('/pedidos', { metodo: 'POST', token })
  try {
    const extras: Extras = { comprador: datos.comprador, entrega: datos.entrega }
    sessionStorage.setItem(claveExtras(pedido.idPedido), JSON.stringify(extras))
  } catch {
    /* sin almacenamiento: el resumen se muestra sin esos datos */
  }
  return aOrden(pedido)
}

// Solo administrador (el backend responde 403 a los demás).
export const listarOrdenes = async () =>
  (await pedirBackend<PedidoBackend[]>('/pedidos/admin', { token: exigirToken() })).map(aOrden)

export const obtenerOrden = async (id: number | string) =>
  aOrden(await pedirBackend<PedidoBackend>(`/pedidos/${id}`, { token: exigirToken() }))

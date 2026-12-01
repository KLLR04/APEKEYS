import type { Orden } from '../types'
import { enviar, pedir } from './api'

// Forma en que ms-pedidos entrega un pedido.
interface PedidoApi {
  idPedido: number
  fechaPedido: string
  estado: string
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

// Lo que el cliente confirma en el checkout (comprador y forma de entrega). El backend no lo
// guarda, así que se recuerda en este navegador para mostrarlo en el comprobante.
type ExtrasOrden = Pick<Orden, 'comprador' | 'entrega'>
const claveExtras = (id: number | string) => `apekeys_orden_${id}`

function leerExtras(id: number): ExtrasOrden {
  try {
    const crudo = localStorage.getItem(claveExtras(id))
    return crudo ? (JSON.parse(crudo) as ExtrasOrden) : {}
  } catch {
    return {}
  }
}

const ESTADOS: Record<string, string> = { P: 'Pagada', E: 'Enviada', R: 'Recibida' }

function aOrden(p: PedidoApi): Orden {
  return {
    id: p.idPedido,
    usuarioId: p.usuarioEmail,
    usuario: p.usuarioEmail,
    fecha: p.fechaPedido,
    total: Number(p.totalAPagar),
    estado: ESTADOS[p.estado] ?? p.estado,
    detalle: p.productos.map((l) => ({
      productId: l.productoId,
      codigo: '',
      nombre: l.nombreProducto,
      precio: Number(l.precioUnitario),
      cantidad: l.cantidad,
      subtotal: Number(l.subtotal),
    })),
    ...leerExtras(p.idPedido),
  }
}

// Todos los pedidos (solo administrador).
export const listarOrdenes = async () => (await pedir<PedidoApi[]>('/pedidos/admin')).map(aOrden)

export const obtenerOrden = async (id: number | string) => aOrden(await pedir<PedidoApi>(`/pedidos/${id}`))

// Compra: el carrito del navegador se copia al carrito del backend y se confirma el pedido.
// ms-pedidos descuenta el stock de todo el pedido en una sola operación y cobra el precio de oferta.
export async function comprar(lineas: { productId: number; cantidad: number }[], extras: ExtrasOrden) {
  await enviar('/carritos', 'DELETE')
  for (const l of lineas) {
    await enviar('/carritos/productos', 'POST', { productoId: l.productId, cantidad: l.cantidad })
  }
  const pedido = await enviar<PedidoApi>('/pedidos', 'POST')
  try {
    localStorage.setItem(claveExtras(pedido.idPedido), JSON.stringify(extras))
  } catch {
    /* sin almacenamiento: el comprobante se muestra sin los datos del comprador */
  }
  return aOrden(pedido)
}

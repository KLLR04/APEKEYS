const formatoCLP = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
})

export const formatearCLP = (valor: number) => formatoCLP.format(valor)

// El backend manda la fecha del pedido sin hora ("2026-11-30"). new Date() la leería como medianoche
// en Londres (UTC) y en Chile se vería como el día anterior; por eso se le agrega la hora local.
export const aFecha = (iso: string) => new Date(/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso}T00:00:00` : iso)

export const formatearFechaLarga = (iso: string) =>
  aFecha(iso).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' })

export const ESTADOS_PEDIDO: Record<string, string> = { P: 'Pendiente', E: 'Enviado', R: 'Recibido' }

export const etiquetaRol = (rol: string) =>
  ({ admin: 'Administrador', cliente: 'Cliente', vendedor: 'Vendedor' })[rol] ?? rol

export const esPersonal = (rol?: string) => rol === 'admin' || rol === 'vendedor'

// Ofertas: el precio que realmente se cobra es el de oferta cuando existe y es menor.
export const enOferta = (p: { precio: number; precioOferta?: number | null }) =>
  typeof p.precioOferta === 'number' && p.precioOferta > 0 && p.precioOferta < p.precio

export const precioFinal = (p: { precio: number; precioOferta?: number | null }) =>
  enOferta(p) ? (p.precioOferta as number) : p.precio

export const porcentajeDescuento = (p: { precio: number; precioOferta?: number | null }) =>
  enOferta(p) ? Math.round((1 - (p.precioOferta as number) / p.precio) * 100) : 0

// El backend guarda si un producto se vende como texto: "S" (sí) o "N" (no).
export const estaActivo = (p: { disponibilidad: string }) => p.disponibilidad === 'S'

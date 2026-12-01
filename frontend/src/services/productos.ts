// Productos en el microservicio ms-catalogo. Las pantallas siguen usando el tipo Producto
// del front: aquí se traduce hacia y desde la forma del backend.
import { EXTRAS } from '../data/extrasProductos'
import type { Producto } from '../types'
import { pedirBackend } from './backend'
import { listarCategorias } from './categorias'
import type { CategoriaBackend } from './categorias'
import { leerToken } from './token'

interface ProductoBackend {
  idProducto: number
  codigo: string
  nombre: string
  descripcion: string
  plataforma: string
  imagen: string | null
  precio: number
  precioOferta: number | null
  stock: number
  stockCritico: number
  disponibilidad: 'S' | 'N'
  categoria: CategoriaBackend
}

// Backend -> front
const aProducto = (p: ProductoBackend): Producto => ({
  ...EXTRAS[p.codigo],
  id: p.idProducto,
  codigo: p.codigo,
  nombre: p.nombre,
  descripcion: p.descripcion,
  plataforma: p.plataforma,
  imagen: p.imagen ?? '',
  precio: p.precio,
  precioOferta: p.precioOferta,
  stock: p.stock,
  stockCritico: p.stockCritico,
  activo: p.disponibilidad === 'S',
  categoria: p.categoria.nombre,
})

// Front -> backend. El front guarda el NOMBRE de la categoría; el backend necesita su id.
async function aBackend(p: Omit<Producto, 'id'>) {
  const categoria = (await listarCategorias()).find((c) => c.nombre === p.categoria)
  if (!categoria) throw new Error('Selecciona una categoría que exista.')
  const oferta = p.precioOferta
  return {
    codigo: p.codigo,
    nombre: p.nombre,
    descripcion: p.descripcion,
    plataforma: p.plataforma,
    imagen: p.imagen,
    precio: p.precio,
    // El backend solo acepta una oferta menor que el precio normal.
    precioOferta: oferta && oferta < p.precio ? oferta : null,
    stock: p.stock,
    stockCritico: p.stockCritico,
    disponibilidad: p.activo ? 'S' : 'N',
    categoria: { idCategoria: categoria.id },
  }
}

const token = () => leerToken() ?? undefined

export const listarProductos = async () =>
  (await pedirBackend<ProductoBackend[]>('/productos')).map(aProducto)

export const obtenerProducto = async (id: number | string) =>
  aProducto(await pedirBackend<ProductoBackend>(`/productos/${id}`))

export const crearProducto = async (producto: Omit<Producto, 'id'>) =>
  pedirBackend<ProductoBackend>('/productos', { metodo: 'POST', datos: await aBackend(producto), token: token() })

export const actualizarProducto = async (producto: Producto) =>
  pedirBackend<ProductoBackend>(`/productos/${producto.id}`, {
    metodo: 'PUT',
    datos: await aBackend(producto),
    token: token(),
  })

// El backend no tiene PATCH: se lee el producto, se cambian los campos y se envía completo.
export const modificarProducto = async (id: number, cambios: Partial<Producto>) =>
  actualizarProducto({ ...(await obtenerProducto(id)), ...cambios })

export const eliminarProducto = (id: number) =>
  pedirBackend<void>(`/productos/${id}`, { metodo: 'DELETE', token: token() })

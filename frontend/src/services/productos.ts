import type { Producto } from '../types'
import { enviar, pedir } from './api'

// Forma en que ms-catalogo entrega un producto.
interface ProductoApi {
  idProducto: number
  codigo: string
  nombre: string
  descripcion: string | null
  plataforma: string | null
  imagen: string | null
  precio: number
  precioOferta: number | null
  stock: number
  stockCritico: number | null
  disponibilidad: string
  categoria: { idCategoria: number; nombre: string } | null
}

interface CategoriaApi {
  idCategoria: number
  nombre: string
  descripcion?: string | null
}

// Capturas propias de juegos que no están en Steam (se guardan en public/img).
const GALERIAS: Record<string, string[]> = {
  'GAM-006': ['/img/productos/zelda-gran-arbol-deku.webp'],
}

// El id de Steam se saca de la URL de la portada (…/steam/apps/1174180/header.jpg).
function steamAppIdDe(imagen: string | null): number | null {
  const encontrado = imagen?.match(/\/steam\/apps\/(\d+)\//)
  return encontrado ? Number(encontrado[1]) : null
}

function aProducto(p: ProductoApi): Producto {
  return {
    id: p.idProducto,
    codigo: p.codigo,
    nombre: p.nombre,
    categoria: p.categoria?.nombre ?? '',
    plataforma: p.plataforma ?? '',
    precio: Number(p.precio),
    precioOferta: p.precioOferta == null ? null : Number(p.precioOferta),
    stock: p.stock,
    stockCritico: p.stockCritico ?? 0,
    descripcion: p.descripcion ?? '',
    imagen: p.imagen ?? '',
    activo: p.disponibilidad === 'S',
    steamAppId: steamAppIdDe(p.imagen),
    galeria: GALERIAS[p.codigo],
  }
}

// El front trabaja con el nombre de la categoría; la API necesita su id.
// Si la categoría no existe todavía, se crea (solo un administrador puede hacerlo).
async function idCategoria(nombre: string): Promise<number> {
  const limpio = nombre.trim()
  const categorias = await pedir<CategoriaApi[]>('/categorias')
  const existente = categorias.find((c) => c.nombre.toLowerCase() === limpio.toLowerCase())
  if (existente) return existente.idCategoria
  const creada = await enviar<CategoriaApi>('/categorias', 'POST', { nombre: limpio, descripcion: limpio })
  return creada.idCategoria
}

async function aApi(p: Omit<Producto, 'id'>) {
  return {
    codigo: p.codigo,
    nombre: p.nombre,
    descripcion: p.descripcion,
    plataforma: p.plataforma,
    imagen: p.imagen,
    precio: p.precio,
    precioOferta: p.precioOferta || null,
    stock: p.stock,
    stockCritico: p.stockCritico,
    disponibilidad: p.activo ? 'S' : 'N',
    categoria: { idCategoria: await idCategoria(p.categoria) },
  }
}

export const listarProductos = async () => (await pedir<ProductoApi[]>('/productos')).map(aProducto)

export const obtenerProducto = async (id: number | string) =>
  aProducto(await pedir<ProductoApi>(`/productos/${id}`))

export const crearProducto = async (datos: Omit<Producto, 'id'>) =>
  aProducto(await enviar<ProductoApi>('/productos', 'POST', await aApi(datos)))

export const actualizarProducto = async (producto: Producto) =>
  aProducto(await enviar<ProductoApi>(`/productos/${producto.id}`, 'PUT', await aApi(producto)))

// Cambia solo los campos indicados (ej. { activo: false }): lee el producto actual y lo guarda completo.
export async function modificarProducto(id: number, cambios: Partial<Producto>) {
  const actual = await obtenerProducto(id)
  return actualizarProducto({ ...actual, ...cambios, id })
}

export const eliminarProducto = (id: number) => enviar<unknown>(`/productos/${id}`, 'DELETE')

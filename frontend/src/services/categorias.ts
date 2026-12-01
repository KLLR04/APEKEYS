// Categorías en el microservicio ms-catalogo (pasan por el gateway).
import type { Categoria } from '../types'
import { pedirBackend } from './backend'
import { leerToken } from './token'

// La ruta /software filtra por esta categoría, por eso no se puede renombrar ni eliminar.
export const CATEGORIA_PROTEGIDA = 'Software'

export interface CategoriaBackend {
  idCategoria: number
  nombre: string
  descripcion: string
}

const aCategoria = (c: CategoriaBackend): Categoria => ({
  id: c.idCategoria,
  nombre: c.nombre,
  descripcion: c.descripcion,
})

// Leer es público; crear, editar y eliminar exigen el token de un administrador.
const token = () => leerToken() ?? undefined

export const listarCategorias = async () =>
  (await pedirBackend<CategoriaBackend[]>('/categorias')).map(aCategoria)

export const crearCategoria = (datos: Omit<Categoria, 'id'>) =>
  pedirBackend<CategoriaBackend>('/categorias', { metodo: 'POST', datos, token: token() })

export const actualizarCategoria = ({ id, ...datos }: Categoria) =>
  pedirBackend<CategoriaBackend>(`/categorias/${id}`, { metodo: 'PUT', datos, token: token() })

export const eliminarCategoria = (id: number) =>
  pedirBackend<void>(`/categorias/${id}`, { metodo: 'DELETE', token: token() })

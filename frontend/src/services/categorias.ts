import type { Categoria } from '../types'
import { enviar, pedir } from './api'

// La ruta /software filtra por esta categoría, por eso no se puede renombrar ni eliminar.
export const CATEGORIA_PROTEGIDA = 'Software'

// El producto guarda el idCategoria (no el nombre): al renombrar una categoría sus
// productos muestran el nombre nuevo solos. El backend no deja eliminar una categoría con productos.
export const listarCategorias = () => pedir<Categoria[]>('/categorias')

export const crearCategoria = (datos: Omit<Categoria, 'idCategoria'>) =>
  enviar<Categoria>('/categorias', 'POST', datos)

export const actualizarCategoria = (categoria: Categoria) =>
  enviar<Categoria>(`/categorias/${categoria.idCategoria}`, 'PUT', categoria)

export const eliminarCategoria = (id: number) => pedir<unknown>(`/categorias/${id}`, { method: 'DELETE' })

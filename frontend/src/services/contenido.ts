import type { Blog, Region } from '../types'
import { BLOGS, REGIONES } from '../data/contenido'
import { ErrorApi } from './api'

// Blogs y regiones son contenido fijo (no hay microservicio para ellos): se leen de src/data.
// Se mantienen como funciones async para que las páginas los carguen igual que el resto.

export const listarBlogs = async (): Promise<Blog[]> => BLOGS

export async function obtenerBlog(id: number | string): Promise<Blog> {
  const blog = BLOGS.find((b) => String(b.id) === String(id))
  if (!blog) throw new ErrorApi('Artículo no encontrado', 404)
  return blog
}

export const listarRegiones = async (): Promise<Region[]> => REGIONES

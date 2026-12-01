// Noticias y regiones: datos fijos del front (src/data/contenido.ts). Se mantienen funciones async
// para que las pantallas (useCarga) no cambien si algún día vuelven a venir de un servidor.
import { BLOGS, REGIONES } from '../data/contenido'
import { ErrorApi } from './api'
import type { Blog, Region } from '../types'

export const listarBlogs = async (): Promise<Blog[]> => BLOGS

export async function obtenerBlog(id: number | string): Promise<Blog> {
  const blog = BLOGS.find((b) => b.id === Number(id))
  if (!blog) throw new ErrorApi('No existe esa noticia.', 404)
  return blog
}

export const listarRegiones = async (): Promise<Region[]> => REGIONES

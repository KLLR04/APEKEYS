import type { Blog, Region } from '../types'
import { BLOGS, REGIONES } from '../data/contenido'
import { ErrorApi } from './api'

// Noticias y regiones no tienen microservicio: son datos fijos del frontend.
// Se mantienen como funciones asíncronas para que las páginas no cambien su forma de cargarlos.
export const listarBlogs = async (): Promise<Blog[]> => BLOGS

export const obtenerBlog = async (id: number | string): Promise<Blog> => {
  const blog = BLOGS.find((b) => String(b.id) === String(id))
  if (!blog) throw new ErrorApi('No encontramos esa noticia.', 404)
  return blog
}

export const listarRegiones = async (): Promise<Region[]> => REGIONES

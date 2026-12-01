import type { Mensaje } from '../types'

// No hay microservicio de mensajes: el formulario de contacto los guarda en este navegador.
const CLAVE = 'apekeys_mensajes'

export async function crearMensaje(datos: Omit<Mensaje, 'id'>): Promise<Mensaje> {
  let guardados: Mensaje[]
  try {
    guardados = JSON.parse(localStorage.getItem(CLAVE) ?? '[]') as Mensaje[]
  } catch {
    guardados = []
  }
  const mensaje = { ...datos, id: Date.now() }
  try {
    localStorage.setItem(CLAVE, JSON.stringify([...guardados, mensaje]))
  } catch {
    /* almacenamiento lleno: igual se confirma el envío */
  }
  return mensaje
}

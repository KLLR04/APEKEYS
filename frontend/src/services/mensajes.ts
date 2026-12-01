// Mensajes del formulario de contacto. No hay microservicio de mensajes: se guardan en este navegador
// (localStorage), como indica la pantalla de contacto. Si el navegador bloquea el almacenamiento,
// el mensaje igual se considera enviado (es una demostración).
import type { Mensaje } from '../types'

const CLAVE = 'apekeys_mensajes'

function leer(): Mensaje[] {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? '[]') as Mensaje[]
  } catch {
    return []
  }
}

export async function crearMensaje(datos: Omit<Mensaje, 'id'>): Promise<Mensaje> {
  const mensaje: Mensaje = { ...datos, id: Date.now() }
  try {
    localStorage.setItem(CLAVE, JSON.stringify([...leer(), mensaje]))
  } catch {
    /* sin almacenamiento: no se guarda */
  }
  return mensaje
}

import type { Mensaje } from '../types'
import { enviar } from './api'

// El backend (ms-usuario) pone la fecha al recibirlo.
export const crearMensaje = (datos: Pick<Mensaje, 'nombre' | 'email' | 'comentario'>) =>
  enviar<Mensaje>('/mensajes', 'POST', datos)

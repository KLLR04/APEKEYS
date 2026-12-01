import { createContext } from 'react'
import type { DatosRegistro } from '../services/auth'
import type { Sesion } from '../types'

export type ResultadoAuth =
  | { ok: true; sesion: Sesion }
  | { ok: false; campo?: 'email'; mensaje: string }

export interface AuthValor {
  usuario: Sesion | null
  // true mientras el backend confirma de quién es el token guardado
  cargando: boolean
  // true si la persona acaba de cerrar sesión (para no mandarla a /login?next=<página protegida>)
  sesionCerrada: boolean
  iniciarSesion: (email: string, password: string) => Promise<ResultadoAuth>
  registrar: (datos: DatosRegistro) => Promise<ResultadoAuth>
  cerrarSesion: () => void
}

export const AuthContext = createContext<AuthValor | null>(null)

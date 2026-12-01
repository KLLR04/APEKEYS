// Endpoints de autenticación del microservicio ms-usuario (pasan por el gateway).
import type { Rol, Sesion } from '../types'
import { pedirBackend } from './backend'

// Forma de las respuestas del backend (LoginResponseDTO y UsuarioResponseDTO).
interface UsuarioBackend {
  email: string
  nombre: string
  apellido: string
  rol: string // 'ADMINISTRADOR' o 'CLIENTE'
}

export interface DatosRegistro {
  email: string
  password: string
  nombre: string
  apellido: string
}

// El backend y las pantallas usan nombres distintos: se traduce en un solo lugar.
const aRol = (rol: string): Rol => (rol === 'ADMINISTRADOR' ? 'admin' : 'cliente')

const aSesion = (u: UsuarioBackend): Sesion => ({
  email: u.email,
  nombre: u.nombre,
  apellidos: u.apellido,
  rol: aRol(u.rol),
})

export async function pedirLogin(email: string, password: string) {
  const r = await pedirBackend<UsuarioBackend & { token: string }>('/auth/login', {
    metodo: 'POST',
    datos: { email, password },
  })
  return { token: r.token, sesion: aSesion(r) }
}

// Cambia un token todavía vigente por uno nuevo (POST /api/auth/renovar en ms-usuario).
export async function pedirRenovacion(token: string) {
  const r = await pedirBackend<UsuarioBackend & { token: string }>('/auth/renovar', { metodo: 'POST', token })
  return { token: r.token, sesion: aSesion(r) }
}

export const pedirRegistro = (datos: DatosRegistro) =>
  pedirBackend<UsuarioBackend>('/usuarios/registro', { metodo: 'POST', datos })

export const pedirPerfil = async (token: string) =>
  aSesion(await pedirBackend<UsuarioBackend>('/usuarios/perfil', { token }))

import type { Rol, Usuario } from '../types'
import { enviar, pedir } from './api'

// El backend nombra los roles en mayúsculas; el frontend usa nombres cortos.
const ROL_FRONT: Record<string, Rol> = { ADMINISTRADOR: 'admin', VENDEDOR: 'vendedor', CLIENTE: 'cliente' }
const ROL_BACK: Record<Rol, string> = { admin: 'ADMINISTRADOR', vendedor: 'VENDEDOR', cliente: 'CLIENTE' }

export const rolDesdeBackend = (rol: string): Rol => ROL_FRONT[rol?.toUpperCase()] ?? 'cliente'

// Forma en que ms-usuario entrega un usuario (UsuarioResponseDTO).
interface UsuarioBackend {
  email: string
  nombre: string
  apellido: string
  rol: string
  run: string | null
  fechaNacimiento: string | null
  region: string | null
  comuna: string | null
  direccion: string | null
  activo: boolean
}

export const aUsuario = (u: UsuarioBackend): Usuario => ({
  email: u.email,
  nombre: u.nombre,
  apellido: u.apellido,
  rol: rolDesdeBackend(u.rol),
  run: u.run ?? '',
  fechaNacimiento: u.fechaNacimiento ?? '',
  region: u.region ?? '',
  comuna: u.comuna ?? '',
  direccion: u.direccion ?? '',
  activo: u.activo,
})

// Lo que se manda al backend: textos vacíos como null y el rol en mayúsculas.
const aBackend = (u: Usuario) => ({
  email: u.email,
  nombre: u.nombre,
  apellido: u.apellido,
  password: u.password || null,
  rol: ROL_BACK[u.rol],
  run: u.run || null,
  fechaNacimiento: u.fechaNacimiento || null,
  region: u.region || null,
  comuna: u.comuna || null,
  direccion: u.direccion || null,
  activo: u.activo,
})

const ruta = (email: string) => `/usuarios/${encodeURIComponent(email)}`

// --- Administración (solo rol ADMINISTRADOR) ---
export const listarUsuarios = async () => (await pedir<UsuarioBackend[]>('/usuarios')).map(aUsuario)

export const crearUsuario = async (datos: Usuario) => aUsuario(await enviar<UsuarioBackend>('/usuarios', 'POST', aBackend(datos)))

export const actualizarUsuario = async (emailOriginal: string, datos: Usuario) =>
  aUsuario(await enviar<UsuarioBackend>(ruta(emailOriginal), 'PUT', aBackend(datos)))

export const eliminarUsuario = (email: string) => pedir<unknown>(ruta(email), { method: 'DELETE' })

// --- Usuario conectado ---
export const obtenerPerfil = async () => aUsuario(await pedir<UsuarioBackend>('/usuarios/perfil'))

// Registro público: siempre crea un CLIENTE.
export const registrarUsuario = async (datos: Usuario) =>
  aUsuario(await enviar<UsuarioBackend>('/usuarios/registro', 'POST', aBackend(datos)))

export interface RespuestaLogin {
  token: string
  email: string
  nombre: string
  apellido: string
  rol: string
}

export const login = (email: string, password: string) =>
  enviar<RespuestaLogin>('/auth/login', 'POST', { email, password })

// Pide un token nuevo antes de que el actual expire (dura 1 hora en el backend).
export const renovarToken = () => pedir<RespuestaLogin>('/auth/renovar', { method: 'POST' })

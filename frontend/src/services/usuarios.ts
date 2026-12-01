import type { Rol, Usuario } from '../types'
import { enviar, pedir } from './api'

// Forma en que ms-usuario entrega un usuario (nunca incluye la contraseña).
export interface UsuarioApi {
  email: string
  nombre: string
  apellido: string
  idTipoUsuario: number
  rol: string
  run: string | null
  fechaNacimiento: string | null
  region: string | null
  comuna: string | null
  direccion: string | null
  activo: boolean
}

interface TipoUsuarioApi {
  idTipoUsuario: number
  descripcion: string
}

// Roles: el backend usa ADMINISTRADOR / CLIENTE / VENDEDOR y el front admin / cliente / vendedor.
const ROL_API: Record<Rol, string> = { admin: 'ADMINISTRADOR', cliente: 'CLIENTE', vendedor: 'VENDEDOR' }

export function aRol(rolApi: string): Rol {
  const r = rolApi.toUpperCase()
  if (r === 'ADMINISTRADOR') return 'admin'
  if (r === 'VENDEDOR') return 'vendedor'
  return 'cliente'
}

// En el backend el usuario se identifica por su correo, así que el "id" del front es el email.
export function aUsuario(u: UsuarioApi): Usuario {
  return {
    id: u.email,
    run: u.run ?? '',
    nombre: u.nombre,
    apellidos: u.apellido,
    email: u.email,
    password: '',
    rol: aRol(u.rol),
    fechaNacimiento: u.fechaNacimiento ?? '',
    region: u.region ?? '',
    comuna: u.comuna ?? '',
    direccion: u.direccion ?? '',
    activo: u.activo,
  }
}

async function idTipo(rol: Rol): Promise<number> {
  const tipos = await pedir<TipoUsuarioApi[]>('/tipos-usuario')
  const tipo = tipos.find((t) => t.descripcion.toUpperCase() === ROL_API[rol])
  if (!tipo) throw new Error(`No existe el tipo de usuario ${ROL_API[rol]} en el backend.`)
  return tipo.idTipoUsuario
}

// Datos del formulario de registro (el backend crea siempre un CLIENTE).
export const registrarUsuario = (datos: Omit<Usuario, 'id'>) =>
  enviar<UsuarioApi>('/usuarios/registro', 'POST', {
    email: datos.email.trim().toLowerCase(),
    password: datos.password,
    nombre: datos.nombre,
    apellido: datos.apellidos,
    run: datos.run,
    fechaNacimiento: datos.fechaNacimiento,
    region: datos.region,
    comuna: datos.comuna,
    direccion: datos.direccion,
  })

export const listarUsuarios = async () => (await pedir<UsuarioApi[]>('/usuarios')).map(aUsuario)

// Perfil del usuario conectado (sirve para cualquier rol).
export const obtenerPerfil = async () => aUsuario(await pedir<UsuarioApi>('/usuarios/perfil'))

export const obtenerUsuario = async (id: string) =>
  aUsuario(await pedir<UsuarioApi>(`/usuarios/${encodeURIComponent(id)}`))

export async function actualizarUsuario(usuario: Usuario) {
  const actualizado = await enviar<UsuarioApi>(`/usuarios/${encodeURIComponent(usuario.id)}`, 'PUT', {
    nombre: usuario.nombre,
    apellido: usuario.apellidos,
    idTipoUsuario: await idTipo(usuario.rol),
    run: usuario.run,
    fechaNacimiento: usuario.fechaNacimiento ?? '',
    region: usuario.region,
    comuna: usuario.comuna,
    direccion: usuario.direccion,
    activo: usuario.activo,
    // solo se cambia la contraseña si el administrador escribió una nueva
    password: usuario.password || null,
  })
  return aUsuario(actualizado)
}

// El administrador crea la cuenta (queda como CLIENTE) y luego le asigna el rol y el estado elegidos.
export async function crearUsuario(datos: Omit<Usuario, 'id'>) {
  const creado = aUsuario(await registrarUsuario(datos))
  if (datos.rol === 'cliente' && datos.activo) return creado
  return actualizarUsuario({ ...datos, id: creado.id, password: '' })
}

export async function modificarUsuario(id: string, cambios: Partial<Usuario>) {
  const actual = await obtenerUsuario(id)
  return actualizarUsuario({ ...actual, ...cambios, id })
}

export const eliminarUsuario = (id: string) => enviar<unknown>(`/usuarios/${encodeURIComponent(id)}`, 'DELETE')

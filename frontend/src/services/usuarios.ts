// Usuarios en el microservicio ms-usuario (pasan por el gateway). Solo para el administrador.
// El backend guarda nombre, apellido, correo, contraseña y tipo de usuario; los demás campos de
// "Usuario" (RUN, región, comuna, dirección...) quedan vacíos.
import type { Rol, Usuario } from '../types'
import { pedirBackend } from './backend'
import { leerToken } from './token'

interface UsuarioBackend {
  email: string
  nombre: string
  apellido: string
  idTipoUsuario: number
  rol: string // 'ADMINISTRADOR' o 'CLIENTE'
}

interface TipoUsuarioBackend {
  idTipoUsuario: number
  descripcion: string
}

const aRol = (rol: string): Rol => (rol === 'ADMINISTRADOR' ? 'admin' : 'cliente')

const aUsuario = (u: UsuarioBackend): Usuario => ({
  id: u.email,
  run: '',
  nombre: u.nombre,
  apellidos: u.apellido,
  email: u.email,
  password: '',
  rol: aRol(u.rol),
  fechaNacimiento: '',
  region: '',
  comuna: '',
  direccion: '',
  activo: true,
})

const token = () => leerToken() ?? undefined
const ruta = (email: string) => `/usuarios/${encodeURIComponent(email)}`

// El backend pide el id del tipo de usuario, no su nombre: se busca en /tipos-usuario.
async function idTipo(rol: Rol) {
  const tipos = await pedirBackend<TipoUsuarioBackend[]>('/tipos-usuario')
  const buscado = rol === 'admin' ? 'ADMINISTRADOR' : 'CLIENTE'
  const tipo = tipos.find((t) => t.descripcion.trim().toUpperCase() === buscado)
  if (!tipo) throw new Error('No se encontró ese tipo de usuario en el servidor.')
  return tipo.idTipoUsuario
}

export const listarUsuarios = async () =>
  (await pedirBackend<UsuarioBackend[]>('/usuarios', { token: token() })).map(aUsuario)

export const obtenerUsuario = async (email: string) =>
  aUsuario(await pedirBackend<UsuarioBackend>(ruta(email), { token: token() }))

// El backend crea cuentas solo por /usuarios/registro (siempre como cliente). Si hace falta un
// administrador, se crea y enseguida se le cambia el tipo.
export async function crearUsuario(datos: Omit<Usuario, 'id'>) {
  await pedirBackend('/usuarios/registro', {
    metodo: 'POST',
    datos: { email: datos.email, password: datos.password, nombre: datos.nombre, apellido: datos.apellidos },
  })
  if (datos.rol === 'admin') {
    await actualizarUsuario({ ...datos, id: datos.email })
  }
}

export async function actualizarUsuario(usuario: Usuario) {
  await pedirBackend(ruta(usuario.email), {
    metodo: 'PUT',
    datos: { nombre: usuario.nombre, apellido: usuario.apellidos, idTipoUsuario: await idTipo(usuario.rol) },
    token: token(),
  })
}

export const eliminarUsuario = (email: string) =>
  pedirBackend<void>(ruta(email), { metodo: 'DELETE', token: token() })

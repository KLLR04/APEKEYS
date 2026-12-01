import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { AuthContext } from './AuthContext'
import type { ResultadoAuth } from './AuthContext'
import type { Sesion, Usuario } from '../types'
import { ErrorApi, guardarToken, leerToken } from '../services/api'
import { login, obtenerPerfil, registrarUsuario, renovarToken, rolDesdeBackend } from '../services/usuarios'

// El token del backend dura 60 minutos: se renueva cada 40 para que la sesión no se corte.
const RENOVAR_CADA_MS = 40 * 60 * 1000

const aSesion = (u: Pick<Usuario, 'nombre' | 'apellido' | 'email' | 'rol'>): Sesion => ({
  nombre: u.nombre,
  apellido: u.apellido,
  email: u.email,
  rol: u.rol,
})

// La sesión es el token JWT que entrega ms-usuario al iniciar sesión.
// Se guarda en sessionStorage (dura mientras la pestaña esté abierta) y api.ts lo
// agrega a cada petición como "Authorization: Bearer <token>".
export default function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Sesion | null>(null)
  const [cargando, setCargando] = useState(() => leerToken() !== null)
  const [sesionCerrada, setSesionCerrada] = useState(false)

  // Al abrir la app: si hay un token guardado, se pregunta al backend quién es (GET /usuarios/perfil).
  // Si el token expiró o la cuenta ya no existe, la API responde 401/404 y se queda como visitante.
  useEffect(() => {
    if (leerToken() === null) return
    let activo = true
    obtenerPerfil()
      .then((u) => {
        if (!activo) return
        if (!u.activo) {
          guardarToken(null)
          return
        }
        setUsuario(aSesion(u))
        // Al recargar la página se cambia el token por uno nuevo (la hora de expiración vuelve a empezar).
        renovarToken()
          .then((r) => guardarToken(r.token))
          .catch(() => {})
      })
      .catch(() => {
        if (activo) guardarToken(null)
      })
      .finally(() => {
        if (activo) setCargando(false)
      })
    return () => {
      activo = false
    }
  }, [])

  // Mientras haya sesión, se pide un token nuevo cada cierto tiempo (POST /auth/renovar).
  // Si el backend lo rechaza (cuenta borrada o desactivada), se cierra la sesión.
  useEffect(() => {
    if (!usuario) return
    const intervalo = setInterval(() => {
      renovarToken()
        .then((r) => guardarToken(r.token))
        .catch((e) => {
          if (e instanceof ErrorApi && (e.estado === 401 || e.estado === 403)) {
            guardarToken(null)
            setUsuario(null)
          }
        })
    }, RENOVAR_CADA_MS)
    return () => clearInterval(intervalo)
  }, [usuario])

  const valor = useMemo(() => {
    async function iniciarSesion(email: string, password: string): Promise<ResultadoAuth> {
      try {
        const respuesta = await login(email.trim().toLowerCase(), password)
        guardarToken(respuesta.token)
        const sesion = aSesion({ ...respuesta, rol: rolDesdeBackend(respuesta.rol) })
        setUsuario(sesion)
        setSesionCerrada(false)
        return { ok: true, sesion }
      } catch (e) {
        // 401 = correo o contraseña incorrectos (mensaje genérico a propósito: no revela si el correo existe).
        if (e instanceof ErrorApi && e.estado === 401) return { ok: false, mensaje: 'Correo o contraseña incorrectos.' }
        return { ok: false, mensaje: e instanceof Error ? e.message : 'Error de conexión.' }
      }
    }

    async function registrar(datos: Usuario): Promise<ResultadoAuth> {
      try {
        await registrarUsuario(datos)
      } catch (e) {
        if (e instanceof ErrorApi && e.estado === 409) {
          // El backend avisa qué dato está repetido.
          const campo = /RUN/i.test(e.message) ? 'run' : 'email'
          return { ok: false, campo, mensaje: e.message }
        }
        return { ok: false, mensaje: e instanceof Error ? e.message : 'Error de conexión.' }
      }
      // Cuenta creada: se inicia sesión de inmediato con los mismos datos.
      return iniciarSesion(datos.email, datos.password ?? '')
    }

    function cerrarSesion() {
      guardarToken(null)
      setUsuario(null)
      setSesionCerrada(true)
    }

    return { usuario, cargando, sesionCerrada, iniciarSesion, registrar, cerrarSesion }
  }, [usuario, cargando, sesionCerrada])

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

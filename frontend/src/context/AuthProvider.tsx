import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { AuthContext } from './AuthContext'
import type { ResultadoAuth } from './AuthContext'
import type { Sesion, Usuario } from '../types'
import { ErrorApi, EVENTO_SESION_VENCIDA, enviar, guardarToken, leerToken } from '../services/api'
import { aRol, obtenerPerfil, registrarUsuario } from '../services/usuarios'

// Respuesta de POST /api/auth/login (ms-usuario).
interface LoginApi {
  token: string
  email: string
  nombre: string
  apellido: string
  rol: string
}

const aSesion = (u: Pick<Usuario, 'id' | 'nombre' | 'apellidos' | 'email' | 'rol'>): Sesion => ({
  id: u.id,
  nombre: u.nombre,
  apellidos: u.apellidos,
  email: u.email,
  rol: u.rol,
})

// El token JWT se guarda en sessionStorage: la sesión dura mientras la pestaña esté abierta.
export default function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Sesion | null>(null)
  const [cargando, setCargando] = useState(() => leerToken() !== null)
  const [sesionCerrada, setSesionCerrada] = useState(false)

  // Al abrir la app: si hay un token guardado, se confirma con la API quién es el usuario
  // (así el rol siempre es el real y un token vencido no deja una sesión "fantasma").
  useEffect(() => {
    if (leerToken() === null) return
    let activo = true
    obtenerPerfil()
      .then((u) => {
        if (activo) setUsuario(aSesion(u))
      })
      .catch(() => {
        guardarToken(null)
      })
      .finally(() => {
        if (activo) setCargando(false)
      })
    return () => {
      activo = false
    }
  }, [])

  // Si la API responde 401 con un token guardado, el token venció: se cierra la sesión.
  useEffect(() => {
    function vencida() {
      guardarToken(null)
      setUsuario(null)
    }
    window.addEventListener(EVENTO_SESION_VENCIDA, vencida)
    return () => window.removeEventListener(EVENTO_SESION_VENCIDA, vencida)
  }, [])

  const valor = useMemo(() => {
    async function iniciarSesion(email: string, password: string): Promise<ResultadoAuth> {
      try {
        const r = await enviar<LoginApi>('/auth/login', 'POST', { email: email.trim().toLowerCase(), password })
        guardarToken(r.token)
        const sesion = aSesion({ id: r.email, nombre: r.nombre, apellidos: r.apellido, email: r.email, rol: aRol(r.rol) })
        setUsuario(sesion)
        setSesionCerrada(false)
        return { ok: true, sesion }
      } catch (e) {
        // Mensaje genérico a propósito: no revelamos si el correo existe.
        if (e instanceof ErrorApi && e.estado === 401) return { ok: false, mensaje: 'Correo o contraseña incorrectos.' }
        return { ok: false, mensaje: e instanceof Error ? e.message : 'Error de conexión.' }
      }
    }

    async function registrar(datos: Omit<Usuario, 'id'>): Promise<ResultadoAuth> {
      try {
        await registrarUsuario(datos)
      } catch (e) {
        if (e instanceof ErrorApi && e.estado === 409)
          return { ok: false, campo: 'email', mensaje: 'Ya existe una cuenta con ese correo.' }
        return { ok: false, mensaje: e instanceof Error ? e.message : 'Error de conexión.' }
      }
      // Cuenta creada: se inicia sesión de inmediato con los mismos datos.
      return iniciarSesion(datos.email, datos.password)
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

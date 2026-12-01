import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { AuthContext } from './AuthContext'
import type { ResultadoAuth } from './AuthContext'
import type { Sesion } from '../types'
import { ErrorApi } from '../services/api'
import { pedirLogin, pedirPerfil, pedirRegistro } from '../services/auth'
import type { DatosRegistro } from '../services/auth'
import { guardarToken, leerToken } from '../services/token'

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Sesion | null>(null)
  const [cargando, setCargando] = useState(() => leerToken() !== null)
  const [sesionCerrada, setSesionCerrada] = useState(false)

  // Al abrir o recargar la app: si hay un token guardado, se le pregunta al backend
  // de quién es. Así el rol siempre es el real y un token vencido no sirve.
  useEffect(() => {
    const token = leerToken()
    if (token === null) return
    let activo = true
    pedirPerfil(token)
      .then((sesion) => {
        if (activo) setUsuario(sesion)
      })
      .catch((e) => {
        // 401/403: el token ya no vale y se borra. Si el servidor está apagado, se conserva.
        if (e instanceof ErrorApi && (e.estado === 401 || e.estado === 403)) guardarToken(null)
      })
      .finally(() => {
        if (activo) setCargando(false)
      })
    return () => {
      activo = false
    }
  }, [])

  const valor = useMemo(() => {
    async function iniciarSesion(email: string, password: string): Promise<ResultadoAuth> {
      try {
        const { token, sesion } = await pedirLogin(email.trim().toLowerCase(), password)
        guardarToken(token)
        setUsuario(sesion)
        setSesionCerrada(false)
        return { ok: true, sesion }
      } catch (e) {
        if (e instanceof ErrorApi && e.estado === 401)
          return { ok: false, mensaje: 'Correo o contraseña incorrectos.' }
        return { ok: false, mensaje: e instanceof Error ? e.message : 'Error de conexión.' }
      }
    }

    // El registro no devuelve token, así que después se inicia sesión.
    async function registrar(datos: DatosRegistro): Promise<ResultadoAuth> {
      try {
        await pedirRegistro(datos)
      } catch (e) {
        if (e instanceof ErrorApi && e.estado === 409)
          return { ok: false, campo: 'email', mensaje: 'Ya existe una cuenta con ese correo.' }
        return { ok: false, mensaje: e instanceof Error ? e.message : 'Error de conexión.' }
      }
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

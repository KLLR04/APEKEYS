// Llamadas al backend real (API Gateway). api.ts sigue siendo para json-server mientras migramos.
import { ErrorApi } from './api'

// La dirección sale de .env.local (VITE_API_URL). Si no existe, se usa el gateway local.
const BASE = import.meta.env?.VITE_API_URL ?? 'http://localhost:8080/api'

// Aviso que escucha AuthProvider para cerrar la sesión cuando el token ya no sirve.
export const SESION_VENCIDA = 'apekeys:sesion-vencida'

const MENSAJES: Record<number, string> = {
  400: 'El servidor rechazó los datos. Revisa los campos.',
  401: 'Tu sesión venció. Vuelve a iniciar sesión.',
  403: 'No tienes permiso para esta acción.',
  409: 'No se puede: hay un dato repetido o en uso.',
  503: 'El servidor está iniciando. Espera un momento.',
}

interface Opciones {
  metodo?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  datos?: unknown
  token?: string
}

export async function pedirBackend<T>(ruta: string, { metodo = 'GET', datos, token }: Opciones = {}): Promise<T> {
  const headers: Record<string, string> = {}
  if (datos !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let respuesta: Response
  try {
    respuesta = await fetch(BASE + ruta, {
      method: metodo,
      headers,
      body: datos === undefined ? undefined : JSON.stringify(datos),
    })
  } catch {
    // Sin conexión, o el navegador bloqueó la respuesta por CORS.
    throw new ErrorApi('No se pudo conectar con el servidor.', 0)
  }
  if (!respuesta.ok) {
    if (respuesta.status === 401 && token) window.dispatchEvent(new Event(SESION_VENCIDA))
    const mensaje = MENSAJES[respuesta.status] ?? `El servidor respondió ${respuesta.status}.`
    throw new ErrorApi(mensaje, respuesta.status)
  }
  // 204 = salió bien y no hay contenido (así responden los DELETE).
  if (respuesta.status === 204) return undefined as T
  return (await respuesta.json()) as T
}

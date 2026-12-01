// Llamadas al backend real (API Gateway). api.ts sigue siendo para json-server mientras migramos.
import { ErrorApi } from './api'

// La dirección sale de .env.local (VITE_API_URL). Si no existe, se usa el gateway local.
const BASE = import.meta.env?.VITE_API_URL ?? 'http://localhost:8080/api'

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
    throw new ErrorApi(`El servidor respondió ${respuesta.status}.`, respuesta.status)
  }
  return (await respuesta.json()) as T
}

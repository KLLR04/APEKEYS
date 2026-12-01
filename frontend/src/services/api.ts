// Capa base de acceso a la API de Spring Boot (API Gateway). Todos los servicios usan esta función.
// En desarrollo "/api" lo reenvía Vite al gateway (ver vite.config.ts).
// En producción VITE_API_URL trae la URL completa del backend (ver .env.production).

const BASE = import.meta.env.VITE_API_URL ?? '/api'
const CLAVE_TOKEN = 'apekeys_token'

// --- Token JWT de la sesión (lo entrega el login) ---
export function leerToken(): string | null {
  try {
    return sessionStorage.getItem(CLAVE_TOKEN)
  } catch {
    return null
  }
}

export function guardarToken(token: string | null) {
  try {
    if (token) sessionStorage.setItem(CLAVE_TOKEN, token)
    else sessionStorage.removeItem(CLAVE_TOKEN)
  } catch {
    /* si el navegador bloquea el almacenamiento, la sesión dura solo mientras no se recargue */
  }
}

// Aviso para AuthProvider: el token venció o ya no es válido (la API respondió 401).
export const EVENTO_SESION_VENCIDA = 'apekeys:sesion-vencida'

export class ErrorApi extends Error {
  estado: number
  constructor(mensaje: string, estado: number) {
    super(mensaje)
    this.estado = estado
  }
}

// Spring responde los errores como { status, error, message, path }: se usa "message" si viene.
async function mensajeDeError(respuesta: Response, ruta: string): Promise<string> {
  try {
    const cuerpo = (await respuesta.json()) as { message?: string }
    if (cuerpo.message) return cuerpo.message
  } catch {
    /* la respuesta no era JSON */
  }
  if (respuesta.status === 401) return 'Debes iniciar sesión para continuar.'
  if (respuesta.status === 403) return 'No tienes permisos para esta acción.'
  if (respuesta.status === 503) return 'El servicio no está disponible. Intenta en unos segundos.'
  return `La API respondió ${respuesta.status} en ${ruta}`
}

export async function pedir<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const token = leerToken()
  let respuesta: Response
  try {
    respuesta = await fetch(BASE + ruta, {
      ...opciones,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...opciones.headers,
      },
    })
  } catch {
    // fetch solo lanza error cuando no hay conexión con el servidor.
    throw new ErrorApi('No se pudo conectar con el backend. Revisa que la API esté encendida.', 0)
  }
  if (!respuesta.ok) {
    if (respuesta.status === 401 && token) window.dispatchEvent(new Event(EVENTO_SESION_VENCIDA))
    throw new ErrorApi(await mensajeDeError(respuesta, ruta), respuesta.status)
  }
  // 204 No Content (por ejemplo al eliminar) no trae cuerpo.
  if (respuesta.status === 204) return undefined as T
  const texto = await respuesta.text()
  return (texto ? JSON.parse(texto) : undefined) as T
}

export function enviar<T>(ruta: string, metodo: 'POST' | 'PUT' | 'PATCH' | 'DELETE', datos?: unknown) {
  return pedir<T>(ruta, { method: metodo, body: datos === undefined ? undefined : JSON.stringify(datos) })
}

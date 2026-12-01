// Capa base de acceso a la API. Todos los servicios usan esta función.
// En desarrollo VITE_API_URL queda vacía y "/api" lo reenvía Vite al API Gateway (ver vite.config.ts).
// En AWS (frontend en S3, sin Vite) VITE_API_URL trae la dirección del gateway, ej. http://34.197.142.89
// (se acepta con o sin "/api" al final: la plantilla anterior lo incluía)

// "?." porque en las pruebas (Karma + webpack) import.meta.env no existe.
export const API_URL = (import.meta.env?.VITE_API_URL ?? '').replace(/\/+$/, '').replace(/\/api$/, '')

const BASE = `${API_URL}/api`
const CLAVE_TOKEN = 'apekeys_token'

export class ErrorApi extends Error {
  estado: number
  constructor(mensaje: string, estado: number) {
    super(mensaje)
    this.estado = estado
  }
}

// El token JWT que entrega el login. Se guarda en sessionStorage: dura mientras la pestaña esté abierta.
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
    /* si el navegador bloquea el almacenamiento, la sesión dura solo hasta recargar */
  }
}

// Mensajes en español para los códigos más comunes (si el backend no manda uno propio).
const MENSAJES: Record<number, string> = {
  401: 'Tu sesión expiró. Vuelve a iniciar sesión.',
  403: 'No tienes permiso para hacer esto.',
  404: 'No encontramos lo que buscabas.',
  503: 'El servicio aún está iniciando. Intenta de nuevo en unos segundos.',
}

export async function pedir<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const token = leerToken()
  let respuesta: Response
  try {
    respuesta = await fetch(BASE + ruta, {
      ...opciones,
      headers: {
        'Content-Type': 'application/json',
        // Las rutas protegidas del backend piden "Authorization: Bearer <token>".
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...opciones.headers,
      },
    })
  } catch {
    // fetch solo lanza error cuando no hay conexión con el servidor.
    throw new ErrorApi('No se pudo conectar con la API. ¿Está corriendo el API Gateway (puerto 8080)?', 0)
  }
  if (!respuesta.ok) {
    // Spring responde { message: "..." } con el motivo (server.error.include-message=always).
    let mensaje = ''
    try {
      const cuerpo = (await respuesta.json()) as { message?: string }
      mensaje = cuerpo.message ?? ''
    } catch {
      /* respuesta sin cuerpo JSON */
    }
    const generico = ['No autenticado', 'Acceso denegado', 'No message available']
    if (!mensaje || generico.includes(mensaje))
      mensaje = MENSAJES[respuesta.status] ?? `La API respondió ${respuesta.status} en ${ruta}`
    throw new ErrorApi(mensaje, respuesta.status)
  }
  // 204 No Content (ej. DELETE): no hay cuerpo que leer.
  if (respuesta.status === 204) return undefined as T
  const texto = await respuesta.text()
  return (texto ? JSON.parse(texto) : undefined) as T
}

export function enviar<T>(ruta: string, metodo: 'POST' | 'PUT' | 'PATCH', datos: unknown) {
  return pedir<T>(ruta, { method: metodo, body: JSON.stringify(datos) })
}

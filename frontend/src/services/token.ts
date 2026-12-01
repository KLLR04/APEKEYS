// Dónde se guarda el JWT. localStorage sobrevive a recargas y a cerrar la pestaña.
const CLAVE = 'apekeys_token'

export function leerToken(): string | null {
  try {
    return localStorage.getItem(CLAVE)
  } catch {
    return null
  }
}

export function guardarToken(token: string | null) {
  try {
    if (token === null) localStorage.removeItem(CLAVE)
    else localStorage.setItem(CLAVE, token)
  } catch {
    /* si el navegador bloquea el almacenamiento, no se recuerda la sesión */
  }
}

// Un JWT son tres partes separadas por puntos: cabecera.contenido.firma.
// El "contenido" es JSON en base64 y trae "exp" (cuándo vence, en segundos). Cualquiera puede leerlo:
// el token está firmado, no cifrado. Aquí solo se lee para saber cuánto le queda; el que decide si
// vale o no es el backend, que verifica la firma.
export function segundosRestantes(token: string): number {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const { exp } = JSON.parse(atob(base64)) as { exp?: number }
    return typeof exp === 'number' ? exp - Math.floor(Date.now() / 1000) : 0
  } catch {
    return 0
  }
}

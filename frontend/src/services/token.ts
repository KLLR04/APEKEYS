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

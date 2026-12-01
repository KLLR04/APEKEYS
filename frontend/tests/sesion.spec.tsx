// Pruebas de la sesión (JWT) y del contenido fijo: funciones sin pantalla, sin servidor.
import { segundosRestantes } from '../src/services/token'
import { listarRegiones, obtenerBlog } from '../src/services/contenido'

// Arma un JWT de mentira: cabecera.contenido.firma. Solo importa el "contenido" (con exp).
function tokenQueVenceEn(segundos: number) {
  const exp = Math.floor(Date.now() / 1000) + segundos
  const contenido = btoa(JSON.stringify({ sub: 'a@b.cl', exp })).replace(/=+$/, '')
  return `cabecera.${contenido}.firma`
}

describe('segundosRestantes (vencimiento del token)', () => {
  it('calcula cuánto le queda a un token vigente', () => {
    const restante = segundosRestantes(tokenQueVenceEn(3000))
    expect(restante).toBeGreaterThan(2990)
    expect(restante).toBeLessThanOrEqual(3000)
  })

  it('da un valor negativo si el token ya venció', () => {
    expect(segundosRestantes(tokenQueVenceEn(-60))).toBeLessThan(0)
  })

  it('da 0 si el texto no es un token', () => {
    expect(segundosRestantes('esto-no-es-un-token')).toBe(0)
    expect(segundosRestantes('')).toBe(0)
  })
})

describe('contenido fijo', () => {
  it('trae las regiones con sus comunas', async () => {
    const regiones = await listarRegiones()
    expect(regiones.length).toBeGreaterThan(0)
    expect(regiones[0].comunas.length).toBeGreaterThan(0)
  })

  it('rechaza una noticia que no existe', async () => {
    let fallo = false
    try {
      await obtenerBlog(9999)
    } catch {
      fallo = true
    }
    expect(fallo).toBeTrue()
  })
})

// Pruebas de la integración con el backend (API Gateway), con "fetch" simulado:
// no hace falta levantar los microservicios para correrlas.
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import RutaProtegida from '../src/components/RutaProtegida'
import { AuthContext } from '../src/context/AuthContext'
import type { AuthValor } from '../src/context/AuthContext'
import { ErrorApi, guardarToken, pedir } from '../src/services/api'
import { crearOrden } from '../src/services/ordenes'
import { agregarAlCarrito } from '../src/services/carrito'
import { listarUsuarios, login, rolDesdeBackend } from '../src/services/usuarios'
import { listarRegiones, obtenerBlog } from '../src/services/contenido'
import { formatearFechaLarga } from '../src/utils/formato'
import type { Sesion } from '../src/types'

const json = (datos: unknown, status = 200) => new Response(JSON.stringify(datos), { status })

afterEach(() => {
  cleanup()
  guardarToken(null)
})

describe('api.ts (token JWT y errores)', () => {
  it('agrega "Authorization: Bearer <token>" cuando hay sesión', async () => {
    guardarToken('token-de-prueba')
    const espia = spyOn(window, 'fetch').and.resolveTo(json([]))
    await pedir('/pedidos')
    const opciones = espia.calls.mostRecent().args[1] as RequestInit
    expect((opciones.headers as Record<string, string>).Authorization).toBe('Bearer token-de-prueba')
  })

  it('sin sesión no manda la cabecera Authorization', async () => {
    const espia = spyOn(window, 'fetch').and.resolveTo(json([]))
    await pedir('/productos')
    const opciones = espia.calls.mostRecent().args[1] as RequestInit
    expect((opciones.headers as Record<string, string>).Authorization).toBeUndefined()
  })

  it('muestra el mensaje que manda el backend cuando rechaza la petición', async () => {
    spyOn(window, 'fetch').and.resolveTo(json({ message: 'Stock insuficiente para Hades II' }, 400))
    await expectAsync(pedir('/pedidos')).toBeRejectedWith(jasmine.objectContaining({ estado: 400, message: 'Stock insuficiente para Hades II' }))
  })

  it('traduce 401 a un mensaje en español', async () => {
    spyOn(window, 'fetch').and.resolveTo(json({ message: 'No autenticado' }, 401))
    await expectAsync(pedir('/carritos')).toBeRejectedWithError(ErrorApi, /sesión expiró/)
  })

  it('una respuesta 204 (DELETE) no intenta leer JSON', async () => {
    spyOn(window, 'fetch').and.resolveTo(new Response(null, { status: 204 }))
    await expectAsync(pedir('/productos/1', { method: 'DELETE' })).toBeResolvedTo(undefined)
  })
})

describe('servicios contra el backend', () => {
  it('login envía correo y contraseña por POST a /api/auth/login', async () => {
    const espia = spyOn(window, 'fetch').and.resolveTo(json({ token: 't', email: 'a@duoc.cl', nombre: 'A', apellido: 'B', rol: 'CLIENTE' }))
    const r = await login('a@duoc.cl', '1234')
    const [url, opciones] = espia.calls.mostRecent().args as [string, RequestInit]
    expect(url).toBe('/api/auth/login')
    expect(opciones.method).toBe('POST')
    expect(JSON.parse(String(opciones.body))).toEqual({ email: 'a@duoc.cl', password: '1234' })
    expect(r.token).toBe('t')
  })

  it('traduce los roles del backend a los del frontend', () => {
    expect(rolDesdeBackend('ADMINISTRADOR')).toBe('admin')
    expect(rolDesdeBackend('VENDEDOR')).toBe('vendedor')
    expect(rolDesdeBackend('CLIENTE')).toBe('cliente')
  })

  it('listarUsuarios convierte los null del backend en textos vacíos', async () => {
    spyOn(window, 'fetch').and.resolveTo(
      json([{ email: 'a@duoc.cl', nombre: 'A', apellido: 'B', rol: 'VENDEDOR', run: null, fechaNacimiento: null, region: null, comuna: null, direccion: null, activo: true }]),
    )
    const [u] = await listarUsuarios()
    expect(u.rol).toBe('vendedor')
    expect(u.run).toBe('')
    expect(u.comuna).toBe('')
  })

  it('agregar al carrito hace POST /api/carritos/productos y devuelve los ítems', async () => {
    const espia = spyOn(window, 'fetch').and.resolveTo(json({ idCarrito: 1, usuarioEmail: 'a@duoc.cl', productos: [{ productoId: 3, cantidad: 2 }] }))
    const items = await agregarAlCarrito(3, 2)
    const [url, opciones] = espia.calls.mostRecent().args as [string, RequestInit]
    expect(url).toBe('/api/carritos/productos')
    expect(JSON.parse(String(opciones.body))).toEqual({ productoId: 3, cantidad: 2 })
    expect(items).toEqual([{ productoId: 3, cantidad: 2 }])
  })

  it('crear la orden solo manda los datos del comprador (el backend calcula el total)', async () => {
    const espia = spyOn(window, 'fetch').and.resolveTo(json({ idPedido: 9 }, 201))
    const orden = await crearOrden({ compradorNombre: 'Ana', compradorEmail: 'a@duoc.cl', direccion: 'Calle 1', comuna: 'Santiago', region: 'RM', entrega: 'Clave por correo' })
    const cuerpo = JSON.parse(String((espia.calls.mostRecent().args[1] as RequestInit).body))
    expect(cuerpo.totalAPagar).toBeUndefined()
    expect(orden.idPedido).toBe(9)
  })
})

describe('contenido fijo y formato', () => {
  it('las regiones y noticias vienen del frontend (sin llamar a la API)', async () => {
    const espia = spyOn(window, 'fetch')
    expect((await listarRegiones()).length).toBeGreaterThan(0)
    await expectAsync(obtenerBlog(999)).toBeRejectedWithError(/No encontramos/)
    expect(espia).not.toHaveBeenCalled()
  })

  it('una fecha sin hora del backend no se corre al día anterior', () => {
    expect(formatearFechaLarga('2026-11-30')).toContain('30')
  })
})

describe('<RutaProtegida /> (restricción por rol)', () => {
  function dibujar(usuario: Sesion | null) {
    const auth: AuthValor = {
      usuario, cargando: false, sesionCerrada: false,
      iniciarSesion: async () => ({ ok: false, mensaje: '' }), registrar: async () => ({ ok: false, mensaje: '' }), cerrarSesion: () => {},
    }
    render(
      <AuthContext.Provider value={auth}>
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route element={<RutaProtegida roles={['admin']} />}>
              <Route path="/admin" element={<p>Panel de administración</p>} />
            </Route>
            <Route path="/login" element={<p>Pantalla de login</p>} />
            <Route path="/catalogo" element={<p>Catálogo</p>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>,
    )
  }

  it('sin sesión manda al login', async () => {
    dibujar(null)
    await waitFor(() => expect(screen.getByText('Pantalla de login')).toBeTruthy())
  })

  it('un cliente no puede entrar al panel de administración', async () => {
    dibujar({ nombre: 'C', apellido: 'C', email: 'c@gmail.com', rol: 'cliente' })
    await waitFor(() => expect(screen.getByText('Catálogo')).toBeTruthy())
  })

  it('el administrador sí ve el panel', () => {
    dibujar({ nombre: 'A', apellido: 'A', email: 'a@duoc.cl', rol: 'admin' })
    expect(screen.getByText('Panel de administración')).toBeTruthy()
  })
})

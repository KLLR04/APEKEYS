import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { claseControl } from '../utils/formulario'
import logo from '../img/logo.png'
import banner from '../img/banner_holder.jpg'
import { useAuth } from '../hooks/useAuth'
import { useFormulario } from '../hooks/useFormulario'
import { useTitulo } from '../hooks/useTitulo'
import { destinoSeguro } from '../utils/navegacion'
import { validarCorreoLogin } from '../utils/validaciones'

// Cuentas de demostración que se muestran bajo el formulario (proyecto de laboratorio).
// El cliente de prueba lo crea el backend al iniciar (ms-usuario). La del administrador NO está en el
// código: se escribe en .env.local o .env.production como VITE_DEMO_ADMIN=correo|clave, así la clave
// real no queda en GitHub. Si esa variable no existe, solo se muestra la del cliente.
const [adminCorreo, adminClave] = String(import.meta.env.VITE_DEMO_ADMIN ?? '').split('|')
const CUENTAS_DEMO = [
  ...(adminCorreo && adminClave ? [{ rol: 'Administrador', claseRol: 'text-bg-warning', correo: adminCorreo, clave: adminClave }] : []),
  { rol: 'Cliente', claseRol: 'text-bg-success', correo: 'cliente@gmail.com', clave: 'Cliente123' },
]

export default function Login() {
  useTitulo('Iniciar sesión | APEKEYS')
  const { usuario, iniciarSesion } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next')
  const [mensaje, setMensaje] = useState('')

  const { valores, errores, cambiar, salir, validar, ponerValor } = useFormulario(
    { email: '', password: '' },
    {
      email: validarCorreoLogin,
      password: (v) => (v ? null : 'La contraseña es obligatoria.'),
    },
  )

  // Si ya hay sesión, no tiene sentido mostrar el login.
  if (usuario) return <Navigate to={destinoSeguro(next, usuario.rol)} replace />

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setMensaje('')
    if (!validar()) return

    const resultado = await iniciarSesion(valores.email, valores.password)
    if (!resultado.ok) {
      setMensaje(resultado.mensaje)
      ponerValor('password', '')
      document.getElementById('password')?.focus()
      return
    }
    navigate(destinoSeguro(next, resultado.sesion.rol), { replace: true })
  }

  return (
    <main className="login-page">
      <div className="row g-0 min-vh-100">
        <div className="col-12 col-md-6 d-flex justify-content-center align-items-center p-4 bg-login">
          <div className="card shadow p-4 w-100" style={{ maxWidth: 450 }}>
            <Link to="/" className="logo-box text-body mb-3">
              <img src={logo} alt="Logo APEKEYS" />
              <span>APEKEYS</span>
            </Link>
            <h1 className="h3 text-center mb-4">Iniciar sesión</h1>
            <form onSubmit={enviar} noValidate>
              {mensaje && <div className="alert alert-danger">{mensaje}</div>}
              <div className="field mb-3">
                <label className="form-label" htmlFor="email">
                  Correo electrónico
                </label>
                <input
                  className={claseControl(errores.email)}
                  id="email"
                  type="email"
                  name="email"
                  maxLength={100}
                  autoComplete="username"
                  value={valores.email}
                  onChange={cambiar}
                  onBlur={salir}
                />
                <span className="field-error">{errores.email}</span>
              </div>
              <div className="field mb-3">
                <label className="form-label" htmlFor="password">
                  Contraseña
                </label>
                <input
                  className={claseControl(errores.password)}
                  id="password"
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  value={valores.password}
                  onChange={cambiar}
                  onBlur={salir}
                />
                <span className="field-error">{errores.password}</span>
              </div>
              <button className="btn btn-primary w-100" type="submit">
                Iniciar sesión
              </button>
            </form>
            <Link
              className="btn btn-outline-secondary w-100 mt-2"
              to={next ? `/registro?next=${encodeURIComponent(next)}` : '/registro'}
            >
              Crear cuenta
            </Link>

            <section className="demo-cuentas" aria-labelledby="demoTitulo">
              <h2 id="demoTitulo" className="demo-titulo">
                Cuentas de demostración
              </h2>
              {CUENTAS_DEMO.map((c) => (
                <div className="demo-fila" key={c.rol}>
                  <span className={`badge ${c.claseRol}`}>{c.rol}</span>
                  <div className="demo-datos">
                    <span className="demo-dato-etiqueta">Usuario</span>
                    <code className="demo-dato">{c.correo}</code>
                    <span className="demo-dato-etiqueta">Clave</span>
                    <code className="demo-dato">{c.clave}</code>
                  </div>
                </div>
              ))}
              <p className="demo-ayuda">Un clic sobre el dato lo selecciona; luego Ctrl+C y Ctrl+V.</p>
            </section>
          </div>
        </div>
        <div className="col-md-6 d-none d-md-block">
          <img src={banner} alt="Banner APEKEYS" className="w-100 h-100 object-fit-cover" />
        </div>
      </div>
    </main>
  )
}

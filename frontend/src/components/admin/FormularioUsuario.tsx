import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Campo from '../Campo'
import { claseControl } from '../../utils/formulario'
import { useFormulario } from '../../hooks/useFormulario'
import type { Rol, Usuario } from '../../types'
import { validarCorreo, validarPassword, validarTextoRequerido } from '../../utils/validaciones'

interface Props {
  usuario: Usuario | null // null = usuario nuevo
  usuarios: Usuario[]
  sesionEmail: string
  esUltimoAdmin: (u: Usuario) => boolean
  onGuardar: (datos: Omit<Usuario, 'id'>) => Promise<boolean>
  onCancelar: () => void
}

export default function FormularioUsuario({
  usuario,
  usuarios,
  sesionEmail,
  esUltimoAdmin,
  onGuardar,
  onCancelar,
}: Props) {
  const panel = useRef<HTMLElement>(null)
  const [mensaje, setMensaje] = useState('')
  const editando = usuario !== null
  const otros = usuarios.filter((u) => u.id !== usuario?.id)

  const { valores, errores, cambiar, salir, validar, ponerError } = useFormulario(
    {
      rol: usuario?.rol ?? 'cliente',
      nombre: usuario?.nombre ?? '',
      apellidos: usuario?.apellidos ?? '',
      email: usuario?.email ?? '',
      password: '',
    },
    {
      nombre: (v) => validarTextoRequerido(v, 'El nombre', 50, 2),
      apellidos: (v) => validarTextoRequerido(v, 'Los apellidos', 100, 2),
      email: (v) => {
        const base = validarCorreo(v)
        if (base) return base
        return otros.some((u) => u.email.toLowerCase() === v.trim().toLowerCase())
          ? 'Ya existe otro usuario con ese correo.'
          : null
      },
      // La contraseña solo se pide al crear: el backend no la cambia desde esta pantalla.
      password: (v) => (editando ? null : validarPassword(v)),
      rol: (v) => (v ? null : 'Selecciona el tipo de usuario.'),
    },
  )

  useEffect(() => {
    panel.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    document.getElementById('usrNombre')?.focus()
  }, [])

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setMensaje('')
    if (!validar()) {
      setMensaje('Revisa los campos marcados en rojo.')
      return
    }

    // Protecciones para no quedarse sin administradores.
    if (usuario && usuario.email === sesionEmail && valores.rol !== 'admin') {
      ponerError('rol', 'Conserva tu propia cuenta activa como administrador.')
      return
    }
    if (usuario && usuario.rol === 'admin' && valores.rol !== 'admin' && esUltimoAdmin(usuario)) {
      ponerError('rol', 'Debe quedar al menos un administrador activo.')
      return
    }

    await onGuardar({
      // El backend solo guarda estos campos; el resto de Usuario queda vacío.
      run: '',
      fechaNacimiento: '',
      region: '',
      comuna: '',
      direccion: '',
      activo: true,
      nombre: valores.nombre.trim(),
      apellidos: valores.apellidos.trim(),
      email: valores.email.trim().toLowerCase(),
      password: valores.password || usuario?.password || '',
      rol: valores.rol as Rol,
    })
  }

  return (
    <section className="card form-card" ref={panel} aria-labelledby="userFormTitle">
      <h2 id="userFormTitle">{editando ? 'Editar usuario' : 'Nuevo usuario'}</h2>
      <form onSubmit={enviar} noValidate>
        {mensaje && (
          <div className="alert alert-danger" role="alert">
            {mensaje}
          </div>
        )}

        <div className="form-grid">
          <Campo etiqueta="Tipo de usuario" htmlFor="usrRol" error={errores.rol}>
            <select
              className={claseControl(errores.rol, 'form-select')}
              id="usrRol"
              name="rol"
              value={valores.rol}
              onChange={cambiar}
              onBlur={salir}
            >
              <option value="cliente">Cliente</option>
              <option value="admin">Administrador</option>
            </select>
          </Campo>

          <Campo etiqueta="Nombre" htmlFor="usrNombre" error={errores.nombre}>
            <input
              className={claseControl(errores.nombre)}
              id="usrNombre"
              type="text"
              name="nombre"
              maxLength={50}
              value={valores.nombre}
              onChange={cambiar}
              onBlur={salir}
            />
          </Campo>

          <Campo etiqueta="Apellidos" htmlFor="usrApellidos" error={errores.apellidos}>
            <input
              className={claseControl(errores.apellidos)}
              id="usrApellidos"
              type="text"
              name="apellidos"
              maxLength={100}
              value={valores.apellidos}
              onChange={cambiar}
              onBlur={salir}
            />
          </Campo>

          <Campo etiqueta="Correo electrónico" htmlFor="usrEmail" error={errores.email}>
            <input
              className={claseControl(errores.email)}
              id="usrEmail"
              type="email"
              disabled={editando}
              name="email"
              maxLength={100}
              value={valores.email}
              onChange={cambiar}
              onBlur={salir}
            />
          </Campo>

          {!editando && (
            <Campo
              etiqueta="Contraseña"
              htmlFor="usrPassword"
              ayuda="Entre 4 y 10 caracteres."
              error={errores.password}
            >
              <input
                className={claseControl(errores.password)}
                id="usrPassword"
                type="password"
                name="password"
                maxLength={10}
                autoComplete="new-password"
                value={valores.password}
                onChange={cambiar}
                onBlur={salir}
              />
            </Campo>
          )}

        </div>

        <div className="form-actions">
          <button className="btn btn-primary" type="submit">
            Guardar usuario
          </button>
          <button className="btn btn-secondary" type="button" onClick={onCancelar}>
            Cancelar
          </button>
        </div>
      </form>
    </section>
  )
}

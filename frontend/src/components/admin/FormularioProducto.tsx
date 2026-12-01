import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Campo from '../Campo'
import { claseControl } from '../../utils/formulario'
import { useFormulario } from '../../hooks/useFormulario'
import type { Producto } from '../../types'
import {
  validarPrecio,
  validarStock,
  validarTextoRequerido,
  validarUrlImagen,
} from '../../utils/validaciones'

const PLATAFORMAS = ['PC', 'Steam', 'PlayStation', 'Xbox', 'Nintendo eShop']

interface Props {
  producto: Producto | null // null = producto nuevo
  productos: Producto[] // para comprobar que código y nombre no se repitan
  categorias: string[] // nombres que entrega el mantenedor de categorías
  onGuardar: (datos: Omit<Producto, 'id'>) => Promise<boolean>
  onCancelar: () => void
}

export default function FormularioProducto({ producto, productos, categorias, onGuardar, onCancelar }: Props) {
  const panel = useRef<HTMLElement>(null)
  const [mensaje, setMensaje] = useState('')

  const id = producto?.id ?? null
  const otros = productos.filter((p) => p.id !== id)

  const { valores, errores, cambiar, salir, validar } = useFormulario(
    {
      codigo: producto?.codigo ?? '',
      nombre: producto?.nombre ?? '',
      // Si la categoría del producto ya no existe (se eliminó), queda vacía para elegir otra.
      categoria: producto && categorias.includes(producto.categoria) ? producto.categoria : '',
      plataforma: producto?.plataforma ?? '',
      // Precio y stock quedan VACÍOS en un producto nuevo: hay que escribirlos a propósito.
      precio: producto ? String(producto.precio) : '',
      stock: producto ? String(producto.stock) : '',
      stockCritico: producto ? String(producto.stockCritico) : '',
      descripcion: producto?.descripcion ?? '',
      activo: producto?.activo ?? true,
      imagenUrl: producto?.imagen ?? '',
    },
    {
      codigo: (v) => {
        const base = validarTextoRequerido(v, 'El código', 20, 3)
        if (base) return base
        if (!/^[A-Za-z0-9-]+$/.test(v.trim())) return 'El código solo admite letras, números y guiones.'
        return otros.some((p) => p.codigo.toLowerCase() === v.trim().toLowerCase())
          ? 'Ya existe otro producto con ese código.'
          : null
      },
      nombre: (v) => {
        const base = validarTextoRequerido(v, 'El nombre', 50, 3)
        if (base) return base
        return otros.some((p) => p.nombre.toLowerCase() === v.trim().toLowerCase())
          ? 'Ya existe otro producto con ese nombre.'
          : null
      },
      categoria: (v) => (v ? null : 'Selecciona una categoría.'),
      plataforma: (v) => (v ? null : 'Selecciona una plataforma.'),
      precio: validarPrecio,
      stock: (v) => validarStock(v, 'El stock'),
      stockCritico: (v) => (v.trim() ? validarStock(v, 'El stock crítico') : null),
      descripcion: (v) => validarTextoRequerido(v, 'La descripción', 100),
      imagenUrl: validarUrlImagen,
    },
  )

  // Al abrir el formulario se hace scroll hasta él y el foco va al primer campo.
  useEffect(() => {
    panel.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    document.getElementById('prodCodigo')?.focus()
  }, [])

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setMensaje('')
    if (!validar()) {
      setMensaje('Revisa los campos marcados en rojo.')
      return
    }
    await onGuardar({
      codigo: valores.codigo.trim(),
      nombre: valores.nombre.trim(),
      categoria: valores.categoria,
      plataforma: valores.plataforma,
      precio: Number(valores.precio),
      stock: Number(valores.stock),
      stockCritico: Number(valores.stockCritico),
      descripcion: valores.descripcion.trim(),
      imagen: valores.imagenUrl.trim(),
      activo: valores.activo,
    })
  }

  const urlValida = valores.imagenUrl.trim() !== '' && !validarUrlImagen(valores.imagenUrl)
  const vista = urlValida ? valores.imagenUrl.trim() : ''

  return (
    <section className="card form-card" ref={panel} aria-labelledby="productFormTitle">
      <h2 id="productFormTitle">{producto ? 'Editar producto' : 'Nuevo producto'}</h2>
      <form onSubmit={enviar} noValidate>
        {mensaje && (
          <div className="alert alert-danger" role="alert">
            {mensaje}
          </div>
        )}

        <div className="form-grid">
          <Campo
            etiqueta="Código"
            htmlFor="prodCodigo"
            ayuda="Mínimo 3 caracteres. Solo letras, números y guiones."
            error={errores.codigo}
          >
            <input
              className={claseControl(errores.codigo)}
              id="prodCodigo"
              type="text"
              name="codigo"
              maxLength={20}
              value={valores.codigo}
              onChange={cambiar}
              onBlur={salir}
            />
          </Campo>

          <Campo etiqueta="Nombre" htmlFor="prodNombre" error={errores.nombre}>
            <input
              className={claseControl(errores.nombre)}
              id="prodNombre"
              type="text"
              name="nombre"
              maxLength={50}
              value={valores.nombre}
              onChange={cambiar}
              onBlur={salir}
            />
          </Campo>

          <Campo etiqueta="Categoría" htmlFor="prodCategoria" error={errores.categoria}>
            <select
              className={claseControl(errores.categoria, 'form-select')}
              id="prodCategoria"
              name="categoria"
              value={valores.categoria}
              onChange={cambiar}
              onBlur={salir}
            >
              <option value="">Selecciona una categoría</option>
              {categorias.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Campo>

          <Campo etiqueta="Plataforma de la clave" htmlFor="prodPlataforma" error={errores.plataforma}>
            <select
              className={claseControl(errores.plataforma, 'form-select')}
              id="prodPlataforma"
              name="plataforma"
              value={valores.plataforma}
              onChange={cambiar}
              onBlur={salir}
            >
              <option value="">Selecciona una plataforma</option>
              {PLATAFORMAS.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </Campo>

          <Campo etiqueta="Precio (CLP)" htmlFor="prodPrecio" ayuda="Obligatorio y mayor a cero." error={errores.precio}>
            <input
              className={claseControl(errores.precio)}
              id="prodPrecio"
              type="number"
              name="precio"
              min="1"
              step="1"
              placeholder="Ej: 19990"
              value={valores.precio}
              onChange={cambiar}
              onBlur={salir}
            />
          </Campo>

          <Campo etiqueta="Stock" htmlFor="prodStock" error={errores.stock}>
            <input
              className={claseControl(errores.stock)}
              id="prodStock"
              type="number"
              name="stock"
              min="0"
              step="1"
              placeholder="Ej: 25"
              value={valores.stock}
              onChange={cambiar}
              onBlur={salir}
            />
          </Campo>

          <Campo
            etiqueta="Stock crítico"
            htmlFor="prodStockCritico"
            ayuda="Nivel en que el panel muestra alerta de inventario."
            error={errores.stockCritico}
          >
            <input
              className={claseControl(errores.stockCritico)}
              id="prodStockCritico"
              type="number"
              name="stockCritico"
              min="0"
              step="1"
              placeholder="Ej: 5"
              value={valores.stockCritico}
              onChange={cambiar}
              onBlur={salir}
            />
          </Campo>

          <label className="field" style={{ display: 'flex', alignItems: 'center', gap: 10, alignSelf: 'end' }}>
            <input type="checkbox" name="activo" checked={valores.activo} onChange={cambiar} /> Producto activo en
            la tienda
          </label>

          <Campo
            etiqueta="Descripción"
            htmlFor="prodDescripcion"
            className="span-2"
            ayuda="Obligatoria. Máximo 100 caracteres."
            error={errores.descripcion}
          >
            <textarea
              className={claseControl(errores.descripcion)}
              id="prodDescripcion"
              name="descripcion"
              maxLength={100}
              value={valores.descripcion}
              onChange={cambiar}
              onBlur={salir}
            />
          </Campo>

          <fieldset className="field span-2 image-field">
            <legend>Imagen del producto</legend>

            <div className="image-layout">
              <div className="image-inputs">
                <Campo etiqueta="Dirección de la imagen (URL)" htmlFor="prodImagenUrl" error={errores.imagenUrl}>
                  <input
                    className={claseControl(errores.imagenUrl)}
                    id="prodImagenUrl"
                    type="url"
                    name="imagenUrl"
                    maxLength={500}
                    placeholder="https://..."
                    value={valores.imagenUrl}
                    onChange={cambiar}
                    onBlur={salir}
                  />
                </Campo>
              </div>

              <div className="image-preview card">
                {vista ? (
                  <img src={vista} alt="Vista previa de la imagen del producto" />
                ) : (
                  <span className="muted">Sin imagen</span>
                )}
              </div>
            </div>
          </fieldset>
        </div>

        <div className="form-actions">
          <button className="btn btn-primary" type="submit">
            Guardar producto
          </button>
          <button className="btn btn-secondary" type="button" onClick={onCancelar}>
            Cancelar
          </button>
        </div>
      </form>
    </section>
  )
}

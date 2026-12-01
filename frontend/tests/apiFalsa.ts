// Convierte un Producto del front al formato JSON que entrega ms-catalogo (Spring Boot),
// para simular la respuesta de la API en las pruebas.
import type { Producto } from '../src/types'

export const productoApi = (p: Producto) => ({
  idProducto: p.id,
  codigo: p.codigo,
  nombre: p.nombre,
  descripcion: p.descripcion,
  plataforma: p.plataforma,
  imagen: p.imagen,
  precio: p.precio,
  precioOferta: p.precioOferta ?? null,
  stock: p.stock,
  stockCritico: p.stockCritico,
  disponibilidad: p.activo ? 'S' : 'N',
  categoria: { idCategoria: 1, nombre: p.categoria },
})

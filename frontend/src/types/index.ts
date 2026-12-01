// Tipos que describen la forma de los datos que entrega el backend (API Gateway).
// TypeScript solo los usa al escribir/compilar: en el navegador desaparecen.

export type Rol = 'admin' | 'cliente' | 'vendedor'

export interface Producto {
  idProducto: number
  codigo: string
  nombre: string
  categoria: Categoria
  plataforma: string
  precio: number
  // Precio rebajado (opcional). Si existe y es menor que precio, el producto está en oferta.
  precioOferta?: number | null
  stock: number
  stockCritico: number
  descripcion: string
  imagen: string
  // "S" = se vende en la tienda, "N" = oculto (así lo guarda el backend)
  disponibilidad: 'S' | 'N'
  // Id del juego en la tienda de Steam (para traer capturas de gameplay). null si no está en Steam.
  steamAppId?: number | null
  // Capturas propias guardadas en public/img (para juegos que no están en Steam, ej. Nintendo).
  galeria?: string[]
}

export interface Categoria {
  idCategoria: number
  nombre: string
  descripcion?: string
}

// En el backend el usuario se identifica por su correo (no tiene id numérico).
export interface Usuario {
  email: string
  run: string
  nombre: string
  apellido: string
  // Solo se envía al crear o cambiar la contraseña: el backend nunca la devuelve.
  password?: string
  rol: Rol
  fechaNacimiento?: string
  region: string
  comuna: string
  direccion: string
  activo: boolean
}

// Lo que se guarda como "usuario conectado": nunca incluye la contraseña.
export type Sesion = Pick<Usuario, 'nombre' | 'apellido' | 'email' | 'rol'>

export interface LineaOrden {
  productoId: number
  nombreProducto: string
  precioUnitario: number
  cantidad: number
  subtotal: number
}

export interface Orden {
  idPedido: number
  usuarioEmail: string
  fechaPedido: string
  totalAPagar: number
  // P = pendiente, E = enviado, R = recibido
  estado: string
  productos: LineaOrden[]
  // Datos que el cliente confirma en el checkout
  comprador?: { nombre: string; email: string; direccion: string; comuna: string; region: string } | null
  entrega?: string | null
}

export interface Mensaje {
  id: number
  nombre: string
  email: string
  comentario: string
  fecha: string
}

export interface Blog {
  id: number
  titulo: string
  resumen: string
  imagen: string
  fecha: string
  contenido: string[]
}

export interface Region {
  id: number
  nombre: string
  comunas: string[]
}

// El carrito solo guarda qué producto y cuántas unidades.
// El precio y el stock se leen siempre del producto actual.
export interface ItemCarrito {
  productoId: number
  cantidad: number
}

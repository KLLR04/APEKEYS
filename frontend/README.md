# APEKEYS · Entrega 2 (React)

Tienda online de claves de videojuegos. Proyecto de **DSY1104 Full Stack 2** (Duoc UC).
Equipo: FR4004, Jonás y Bayron.

Migración del sitio HTML/CSS/JS de la Entrega 1 a **React 19 + TypeScript + Vite**,
con **Bootstrap 5.3** para el diseño responsivo. Los datos vienen del **backend en Spring Boot**
(microservicios detrás de un API Gateway, ver [`../backend/README.md`](../backend/README.md)).

## Requisitos

- Node.js 20 o superior (incluye npm)
- Google Chrome o Microsoft Edge (para las pruebas con Karma)

## Cómo ejecutarlo

1. Levantar el backend (MySQL, Eureka, los 4 microservicios y el API Gateway en el puerto 8080).
   Los pasos están en [`../backend/README.md`](../backend/README.md).
2. En esta carpeta:

```bash
npm install
```

```bash
npm run dev
```

La app queda en `http://localhost:5173`. Vite reenvía todo lo que empieza con `/api/...` al
API Gateway (`http://127.0.0.1:8080`), así el navegador no choca con CORS (ver `vite.config.ts`).

### Cuentas de demostración

`ms-usuario` crea al arrancar un usuario de cada rol (administrador, vendedor y cliente).
Los correos y contraseñas de prueba están en el **manual de usuario** (no se muestran en la tienda).

| Rol | Qué puede hacer |
| --- | --- |
| Cliente | Comprar (carrito y checkout), ver sus pedidos |
| Vendedor | Ver el panel de administración en modo consulta (productos y pedidos) |
| Administrador | CRUD de productos, categorías y usuarios; cambiar el estado de los pedidos |

### Cómo se conecta con el backend

| Archivo | Qué hace |
| --- | --- |
| `services/api.ts` | Función `pedir()` que usan todos los servicios: arma la URL (`VITE_API_URL` + `/api`), agrega el token `Authorization: Bearer ...` y traduce los errores del backend a mensajes en español |
| `services/usuarios.ts` | Login (`POST /api/auth/login`), renovación del token (`POST /api/auth/renovar`), registro, perfil y CRUD de usuarios (admin) |
| `services/productos.ts`, `categorias.ts` | CRUD del catálogo (`/api/productos`, `/api/categorias`) |
| `services/carrito.ts` | Carrito guardado en el servidor (`/api/carritos`) |
| `services/ordenes.ts` | Compra (`POST /api/pedidos`), mis pedidos, todos los pedidos (admin) y cambio de estado |
| `services/mensajes.ts` | Formulario de contacto (`POST /api/mensajes`) |
| `services/contenido.ts` | Noticias y regiones: datos fijos del frontend (`data/contenido.ts`), no tienen microservicio |
| `context/AuthProvider.tsx` | Guarda el token en `sessionStorage`; al recargar la página pregunta `GET /api/usuarios/perfil` para recuperar la sesión y renueva el token cada 40 minutos (dura 60) |
| `components/RutaProtegida.tsx` | Bloquea las rutas según sesión y rol (el backend además valida el token en cada petición) |

### Variable de entorno para producción

En desarrollo no hace falta nada. Cuando el frontend se publica fuera de Vite (por ejemplo en un
bucket S3) hay que decirle dónde está el gateway **antes de compilar**:

```bash
VITE_API_URL=http://<ip-o-dominio-del-gateway>:8080 npm run build
```

Ver `.env.production.example` y la guía [`../DESPLIEGUE.md`](../DESPLIEGUE.md).

### API externa: galería de gameplay (Steam)

La ficha de cada juego muestra una **galería de capturas de gameplay** sacadas de la API pública
de la tienda de Steam (`services/steam.ts`). No necesita clave: Vite reenvía `/steam-tienda/...`
a `store.steampowered.com/api/...` para evitar el bloqueo CORS. Cada producto indica su
`steamAppId` en el catálogo; las imágenes repetidas se descartan. Los juegos que no están en Steam
(como Zelda) usan sus capturas propias del campo `galeria`. Sin internet, la galería muestra solo
las capturas propias (o no aparece) y el resto de la tienda funciona igual.

### API externa: SteamGridDB (opcional, no usada por la galería)

El servicio `services/steamgriddb.ts` queda disponible para pedir arte de juegos a
[SteamGridDB](https://www.steamgriddb.com). Para activarlo:

1. Crea una clave gratis en <https://www.steamgriddb.com/profile/preferences/api>.
2. Copia `.env.example` como `.env` y pega la clave después de `STEAMGRIDDB_API_KEY=`.
3. Reinicia `npm run dev`.

La clave la agrega el servidor de Vite (ver `vite.config.ts`), nunca llega al navegador, y `.env`
no se sube a GitHub. En desarrollo ambas APIs externas pasan por el proxy de Vite; publicado en
AWS pasan por el API Gateway (rutas `/steam-tienda/**` y `/steamgriddb/**`), que agrega la clave
desde la variable `STEAMGRIDDB_API_KEY`.

## Pruebas unitarias (Jasmine + Karma)

```bash
npm test
```

- Ejecuta las pruebas una vez en un navegador sin ventana (Chrome o, si no existe, Edge).
- El informe de cobertura queda en `coverage/html/index.html`.
- `npm run test:watch` deja Karma abierto y vuelve a ejecutar al guardar.

Las pruebas están en `tests/` y cubren:

| Archivo | Qué prueba |
| --- | --- |
| `utils.spec.tsx` | Validaciones (RUN, correo, contraseña, textos) y cálculo de ofertas |
| `componentes.spec.tsx` | Renderizado, props y renderizado condicional: `Precio`, `PasosCompra`, `Campo`, `ModalConfirmacion` (eventos y tecla Escape) |
| `interaccion.spec.tsx` | Estado y eventos: `TarjetaProducto` con y sin sesión, formulario con `useFormulario`, servicios con `fetch` simulado (`spyOn`) |
| `catalogo.spec.tsx` | Renderizado de listas: el Catálogo dibuja una tarjeta por producto activo, la vista Ofertas y el buscador filtran; el mensaje de error aparece solo cuando la API falla |
| `contador.spec.tsx` | Contador de lanzamientos: cálculo de días/horas/minutos/segundos y el componente `ContadorLanzamiento` con y sin fecha cumplida |
| `steamgriddb.spec.tsx` | Servicio de la API externa SteamGridDB con `fetch` simulado: rutas que llama, juego no encontrado y clave rechazada |
| `steam.spec.tsx` | Servicio de capturas de Steam con `fetch` simulado: ruta que llama, límite de cantidad, quitar repetidas y juego no encontrado |
| `integracion.spec.tsx` | Integración con el backend (`fetch` simulado): cabecera `Authorization: Bearer`, mensajes de error del backend, 401 y 204, login, roles, carrito, compra, contenido fijo, y `RutaProtegida` (sin sesión → login, cliente → bloqueado, admin → entra) |

## Otros comandos

```bash
npm run build
```

```bash
npm run lint
```

## Vistas

| Ruta | Vista | Acceso |
| --- | --- | --- |
| `/` | Inicio (carrusel, destacados, video) | Público |
| `/catalogo`, `/software` | Catálogo con búsqueda, filtros y orden | Público |
| `/categorias` | Categorías | Público |
| `/ofertas` | Productos con precio rebajado | Público |
| `/ficha/:id` | Detalle de producto | Público |
| `/login`, `/registro` | Inicio de sesión y registro | Público |
| `/noticias`, `/contacto`, `/nosotros` | Contenido | Público |
| `/carrito` | Paso 1: carrito | Con sesión |
| `/checkout` | Paso 2: datos del comprador y entrega (precargados del perfil) | Con sesión |
| `/compra/exitosa/:id` | Paso 3: compra exitosa con detalle de la orden | Con sesión |
| `/compra/fallida` | Paso 3: pago rechazado (reintentar / volver al carrito) | Con sesión |
| `/admin` | Panel: productos (CRUD), pedidos y su estado | Admin / vendedor (consulta) |
| `/admin/usuarios`, `/admin/categorias` | Mantenedores de usuarios y categorías (CRUD) | Admin |

> En el checkout, la casilla **"Demo: simular pago rechazado"** muestra la vista de pago fallido
> sin descontar stock ni crear órdenes.

## Estructura

```
src/
  components/   Piezas reutilizables (Header, TarjetaProducto, Precio, ModalConfirmacion, ...)
  context/      Estado global con Context API: sesión, carrito, avisos (toast), confirmaciones
  hooks/        Hooks propios (useCart, useAuth, useFormulario, useCarga, useConfirmar, ...)
  pages/        Una página por ruta
  services/     Llamadas al API Gateway (fetch) — productos, categorías, usuarios, carrito, pedidos
  types/        Tipos TypeScript de los datos
  data/         Contenido fijo (noticias, regiones, lanzamientos)
  utils/        Validaciones y formato (CLP, ofertas)
tests/          Pruebas Jasmine + Karma
```

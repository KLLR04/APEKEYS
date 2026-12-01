# Despliegue en AWS

ApeKeys está publicado en AWS (Learner Lab) con Docker. Esta guía explica cómo está armado y
cómo actualizarlo.

> **Nunca subir a GitHub:** `labsuser.pem`, las credenciales de *AWS Details*, `.env`, `.env.prod`.
> El `.gitignore` ya los ignora, pero revisa `git status` antes de cada commit.

## 1. Cómo está desplegado

| Pieza | Dónde corre |
| --- | --- |
| Frontend (React + Vite) | S3, sitio estático: <http://apekeys-tienda-2026.s3-website-us-east-1.amazonaws.com> |
| Backend (Eureka, gateway y 4 microservicios) + MySQL 8.4 | EC2 `apekeys-api` con Docker Compose, IP elástica `34.197.142.89` |

- La API entra solo por el gateway, en el puerto **80** de la EC2: `http://34.197.142.89/api/...`.
  MySQL no tiene puertos abiertos hacia internet.
- Los secretos viven solo en la EC2, en `~/APEKEYS/backend/.env.prod`
  (plantilla: [`backend/.env.prod.example`](backend/.env.prod.example)).

| Archivo | Para qué sirve |
| --- | --- |
| [`backend/Dockerfile`](backend/Dockerfile) | Un solo Dockerfile multi-etapa para los 6 módulos (se elige con `MODULE`). Compila con Maven y corre con Java 17 JRE y un usuario sin privilegios |
| [`backend/docker-compose.prod.yml`](backend/docker-compose.prod.yml) | MySQL + Eureka + 4 microservicios + gateway (`80:8080`) con límites de memoria |
| [`backend/mysql-init/01-bases.sql`](backend/mysql-init/01-bases.sql) | Crea las 4 bases y da permisos al usuario `apekeys` (solo la primera vez, con el volumen vacío) |
| [`backend/migraciones/`](backend/migraciones/) | Cambios de columnas para una base que ya existía (ver sección 3) |

## 2. Variables

Los `application.properties` leen todo desde variables de entorno, con valores por defecto
para trabajar en local. El compose define las de Docker:

| Variable | En Docker |
| --- | --- |
| `DB_HOST` / `DB_PORT` | `mysql` / `3306` |
| `DB_USER` / `DB_PASSWORD` | `apekeys` / la de `.env.prod` |
| `DB_PARAMS` | `useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=America/Santiago` (necesario para el usuario `apekeys`) |
| `EUREKA_URL` | `http://eureka-server:8761/eureka/` |
| `EUREKA_INSTANCE_PREFER_IP_ADDRESS` | `true` (cada servicio se anota en Eureka con la IP de su contenedor) |
| `JWT_SECRET`, `INTERNAL_API_KEY`, `ADMIN_PASSWORD` | las de `.env.prod` |
| `CORS_ORIGINS` (gateway) | la URL del bucket S3 (y `http://localhost:5173` para pruebas) |

## 3. Actualizar AWS a una versión nueva de `main`

### 3.1 Backend (en la EC2, por SSH)

```bash
cd ~/APEKEYS && git pull && cd backend
```

**Solo la primera vez después de la unificación (diciembre 2026):** la base de la EC2 se creó con
la versión anterior. Hibernate agrega solo las columnas y tablas nuevas, pero **no cambia el tipo**
de las que ya existían (nombres más largos, fecha de nacimiento como fecha, imágenes subidas).
Por eso hay que correr la migración **antes** de levantar la versión nueva:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod exec -T mysql \
  sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD"' < migraciones/migracion-aws-2026-12.sql
```

No muestra nada si sale bien. Conserva los usuarios, productos y pedidos que ya existen.
Después:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```

Los servicios tardan ~30 s en anotarse en Eureka: un 503 justo al inicio es normal.

### 3.2 Frontend (en el PC, dentro de `frontend/`)

1. Crear `.env.production` desde [`frontend/.env.production.example`](frontend/.env.production.example)
   con `VITE_API_URL=http://34.197.142.89` (sin `/` final; el puerto 80 no se escribe).
2. `npm install` y `npm run build`.
3. Reemplazar el contenido del bucket por lo que quedó en `dist/`
   (o `aws s3 sync dist s3://apekeys-tienda-2026/ --delete`).

El bucket debe tener **static website hosting** con documento de índice **y de error**
`index.html` (la app usa rutas de React como `/catalogo`; sin esto, recargar esas páginas da 404).

## 4. Lista de verificación

- [ ] `http://34.197.142.89/api/productos` responde con los 7 juegos (incluido GTA VI).
- [ ] La página del bucket carga el catálogo (si dice "No se pudo conectar con la API", revisa
      `VITE_API_URL` y el puerto 80 del grupo de seguridad).
- [ ] Login con las cuentas de prueba (ver manual de usuario) y con una cuenta creada antes de la actualización.
- [ ] Comprar algo como cliente y cambiar el estado del pedido en `/admin` como administrador.
- [ ] Formulario de contacto: "Mensaje enviado".
- [ ] Si el navegador muestra un error de **CORS**, falta la URL exacta del bucket en `CORS_ORIGINS`.
- [ ] La IP elástica no cambia al detener la EC2, pero el Learner Lab sí apaga la EC2 al terminar
      la sesión: antes de presentar, iniciar el lab y la instancia (los contenedores arrancan solos,
      `restart: unless-stopped`).

## 5. Ver qué pasa en el servidor

Por SSH en la EC2 (por ejemplo con PuTTY o MobaXterm y la llave del lab), dentro de `~/APEKEYS/backend`:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod ps
docker compose -f docker-compose.prod.yml --env-file .env.prod logs -f --tail 50 ms-pedidos
docker compose -f docker-compose.prod.yml --env-file .env.prod exec mysql \
  sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" db_pedidos'
```

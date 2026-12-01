# Despliegue en AWS (para Bayron)

El código ya está preparado para salir de "mi PC" a Docker y AWS. Esta guía dice **qué quedó listo**
y **qué falta hacer** (Dockerfiles, docker compose, EC2 y S3), con los valores que hay que usar.

> **Nunca subir a GitHub:** `labsuser.pem`, las credenciales de *AWS Details*, `.env`, `.env.prod`.
> El `.gitignore` de la raíz ya los ignora, pero revisa `git status` antes de cada commit.

## 1. Qué quedó listo en el código

| Pieza | Qué se hizo | Dónde |
| --- | --- | --- |
| Configuración por variables | Todos los `application.properties` leen la base de datos, Eureka, CORS y claves desde variables de entorno (con valores por defecto para local) | `backend/*/src/main/resources/application.properties` |
| Lista de variables | Todas las variables con su explicación y ejemplo para Docker | [`backend/.env.example`](backend/.env.example) |
| Eureka en Docker | Cada servicio se anota con `EUREKA_INSTANCE_HOSTNAME` (en Docker: el nombre de su contenedor) | `eureka.instance.hostname` en cada properties |
| CORS | El gateway acepta los orígenes de `CORS_ORIGINS` (ahí va la URL del bucket S3) | `backend/api-gateway/.../application.properties` |
| Frontend fuera de Vite | `VITE_API_URL` define dónde está el gateway al compilar | [`frontend/.env.production.example`](frontend/.env.production.example), `frontend/src/services/api.ts` |
| APIs externas sin Vite | El gateway reenvía `/steam-tienda/**` (Steam) y `/steamgriddb/**` (con `STEAMGRIDDB_API_KEY`) | rutas 4 y 5 del gateway |
| Swagger | `/swagger-ui.html` en cada microservicio (puertos 8081–8084) | `config/OpenApiConfig.java` |

## 2. Qué tienes que hacer

### 2.1 Dockerfile por módulo (6)

`eureka-server`, `api-gateway`, `ms-usuario`, `ms-catalogo`, `ms-pedidos`, `ms-favoritos`.

- Todos son **Java 17** con Maven Wrapper (`mvnw`). Se compilan con `./mvnw -DskipTests package`
  y generan `target/*.jar`.
- Imagen recomendada para ejecutar: `eclipse-temurin:17-jre`.
- Puertos internos: eureka **8761**, gateway **8080**, ms-usuario **8081**, ms-catalogo **8082**,
  ms-pedidos **8083**, ms-favoritos **8084**.
- Ojo en Windows: si `mvnw` da error de permisos o `\r` dentro del contenedor, conviértelo a LF
  o dale `chmod +x` en el Dockerfile.

### 2.2 docker-compose (en `backend/`)

Servicios: `mysql` (imagen `mysql:8.4`), `eureka-server`, los 4 `ms-*` y `api-gateway`.

| Variable | Valor dentro de compose |
| --- | --- |
| `DB_HOST` / `DB_PORT` | `mysql` / `3306` (nombre del servicio y puerto **interno**) |
| `DB_USER` / `DB_PASSWORD` | los que definas para el contenedor de MySQL |
| `EUREKA_URL` | `http://eureka-server:8761/eureka/` |
| `EUREKA_INSTANCE_HOSTNAME` | el nombre de cada servicio: `ms-usuario`, `ms-catalogo`, `ms-pedidos`, `ms-favoritos`, `api-gateway` |
| `JWT_SECRET`, `INTERNAL_API_KEY` | iguales en los 4 microservicios (JWT_SECRET de 32+ caracteres) |
| `CORS_ORIGINS` (gateway) | `http://localhost:5173,http://<bucket>.s3-website-us-east-1.amazonaws.com` |

- Las bases `db_usuarios`, `db_catalogo`, `db_pedidos` y `db_favoritos` **se crean solas** al
  arrancar (`createDatabaseIfNotExist=true`), y los datos iniciales también.
- Orden de arranque: mysql → eureka → microservicios → gateway (`depends_on` + healthcheck de MySQL).
  Los servicios tardan ~30 s en verse en Eureka: un 503 justo al inicio es normal.
- Solo hace falta publicar hacia afuera el **8080** (gateway). Opcional: 8761 para mostrar Eureka.
- Pon las variables en un `.env.prod` (copia de `backend/.env.example`) y úsalo con `env_file`.

### 2.3 Memoria de la EC2

Son 6 programas Java + MySQL. En una **t3.small (2 GB)** no alcanza sin limitar memoria:
agrega `JAVA_TOOL_OPTIONS=-Xmx256m` a cada servicio Java. Con **t3.medium (4 GB)** va holgado.

### 2.4 EC2

1. Grupo de seguridad: entrada **22** (SSH, tu IP) y **8080** (gateway). Opcional 8761.
2. Instalar Docker y el plugin de compose, copiar la carpeta `backend/` (git clone) y el `.env.prod`
   (este archivo se copia a mano con `scp`, no por GitHub).
3. `docker compose up -d --build` y probar `http://<ip-ec2>:8080/api/productos`.

### 2.5 Frontend en S3

1. En `frontend/`, crear `.env.production` con `VITE_API_URL=http://<ip-ec2>:8080` (sin `/` final).
2. `npm install` y `npm run build` → la carpeta `dist/` es lo que se sube.
3. Bucket S3 con **static website hosting** activado: documento índice `index.html` y
   **documento de error también `index.html`** (la app usa rutas de React como `/catalogo`;
   sin esto, recargar esas páginas da 404).
4. Desbloquear el acceso público y agregar una *bucket policy* de solo lectura (`s3:GetObject`).
5. Agregar la URL del bucket a `CORS_ORIGINS` del gateway y reiniciarlo.

### 2.6 Lista de verificación final

- [ ] `http://<ip-ec2>:8080/api/productos` responde con los 7 juegos.
- [ ] La página del bucket carga el catálogo (si dice "No se pudo conectar con la API", revisa
      `VITE_API_URL` y el puerto 8080 del grupo de seguridad).
- [ ] Login con las cuentas de prueba de la pantalla de inicio de sesión.
- [ ] Comprar algo como cliente y ver el pedido en `/admin` como administrador.
- [ ] Si el navegador muestra un error de **CORS**, falta la URL exacta del bucket en `CORS_ORIGINS`.
- [ ] Ojo con la IP pública: cambia al detener la EC2 (Learner Lab). Si cambia, hay que volver a
      compilar el frontend con la IP nueva y subirlo otra vez.

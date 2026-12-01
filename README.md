# APEKEYS

Tienda online de claves de videojuegos. Proyecto de **DSY1104 Desarrollo Full Stack 2** (Duoc UC).

Equipo: FR4004, Jonás y Bayron.

## Estructura del repositorio

| Carpeta | Qué contiene | Cómo se usa |
| --- | --- | --- |
| [`frontend/`](frontend/) | La tienda en React 19 + Vite + Bootstrap 5, conectada al backend por el API Gateway | Ver [`frontend/README.md`](frontend/README.md) |
| [`backend/`](backend/) | API REST en Spring Boot con microservicios (Eureka, Gateway, usuarios, catálogo, pedidos, favoritos) | Ver [`backend/README.md`](backend/README.md) |
| [`entrega1/`](entrega1/) | **Entrega 1**: el sitio original en HTML, CSS y JavaScript | Ver [`entrega1/README.md`](entrega1/README.md) |

## Inicio rápido (local)

1. **Base de datos:** MySQL 8 en el puerto 3308 (por ejemplo con Docker):

```bash
docker run -d --name apekeys-mysql -p 3308:3306 -e MYSQL_ALLOW_EMPTY_PASSWORD=yes -v apekeys-mysql-datos:/var/lib/mysql --restart unless-stopped mysql:8.4
```

2. **Backend:** Eureka, los 4 microservicios y el gateway, en ese orden. Pasos y variables de
   entorno en [`backend/README.md`](backend/README.md).
3. **Frontend:**

```bash
cd frontend
npm install
npm run dev
```

Luego abrir <http://localhost:5173>.

| Qué | Dónde |
| --- | --- |
| Tienda | <http://localhost:5173> |
| API Gateway | <http://localhost:8080/api/...> |
| Eureka (servicios registrados) | <http://localhost:8761> |
| Swagger de cada microservicio | <http://localhost:8081/swagger-ui.html> (usuario) · `:8082` (catálogo) · `:8083` (pedidos) · `:8084` (favoritos) |

## Despliegue en AWS

| Pieza | Dónde corre |
| --- | --- |
| Tienda (frontend) | S3: <http://apekeys-tienda-2026.s3-website-us-east-1.amazonaws.com> |
| API Gateway + microservicios + MySQL | EC2 con Docker Compose: `http://34.197.142.89/api/...` |

Cómo está armado y cómo actualizarlo: [`DESPLIEGUE.md`](DESPLIEGUE.md).

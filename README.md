# APEKEYS

Tienda online de claves de videojuegos. Proyecto de **DSY1104 Desarrollo Full Stack 2** (Duoc UC).

Equipo: FR4004, Jonás y Bayron.

## Estructura del repositorio

| Carpeta | Qué contiene | Cómo se usa |
| --- | --- | --- |
| [`frontend/`](frontend/) | **Entrega 2**: la tienda en React 19 + Vite + Bootstrap 5, con datos en json-server y rutas con react-router | Ver [`frontend/README.md`](frontend/README.md) |
| [`backend/`](backend/) | API REST en Spring Boot con microservicios (Eureka, Gateway, usuarios, catálogo, pedidos, favoritos) | Ver [`backend/README.md`](backend/README.md) |
| [`entrega1/`](entrega1/) | **Entrega 1**: el sitio original en HTML, CSS y JavaScript | Ver [`entrega1/README.md`](entrega1/README.md) |

## Inicio rápido (Entrega 2)

```bash
cd frontend
npm install
npm run api
```

En otra terminal:

```bash
cd frontend
npm run dev
```

Luego abrir <http://localhost:5173>.

## Despliegue en AWS (Learner Lab)

| Pieza | Dónde corre |
| --- | --- |
| Frontend (React + Vite) | S3, sitio estático: <http://apekeys-tienda-2026.s3-website-us-east-1.amazonaws.com> |
| Backend (Eureka, gateway y 4 microservicios) + MySQL 8.4 | EC2 `apekeys-api` con Docker Compose, IP elástica `34.197.142.89` |

- La API entra solo por el gateway: `http://34.197.142.89/api/...`. MySQL no tiene puertos abiertos hacia internet.
- Los secretos viven solo en la EC2, en `~/APEKEYS/backend/.env.prod` (plantilla: `backend/.env.prod.example`).

**Actualizar el backend** (en la EC2, por SSH):

```bash
cd ~/APEKEYS && git pull && cd backend
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```

**Actualizar el frontend** (en el PC, dentro de `frontend/`, con `.env.production` creado desde `.env.production.example`):

```bash
npm run build
```

Luego reemplazar el contenido del bucket por lo que quedó en `dist/` (o con `aws s3 sync dist s3://apekeys-tienda-2026/ --delete` desde la EC2).

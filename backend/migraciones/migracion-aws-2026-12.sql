-- Migración para la base que YA EXISTE en la EC2 (creada con la versión anterior de main).
-- Hibernate (ddl-auto=update) agrega las columnas y tablas nuevas solo, pero NO cambia
-- el tipo de las columnas que ya existen. Este script hace esos cambios.
--
-- Se ejecuta UNA vez, como root, ANTES de levantar la versión nueva (dentro de backend/):
--   docker compose -f docker-compose.prod.yml --env-file .env.prod exec -T mysql \
--     sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD"' < migraciones/migracion-aws-2026-12.sql
--
-- No hace falta en una base nueva (por ejemplo en local): ahí las tablas nacen bien.
-- Está fuera de mysql-init/ a propósito: esa carpeta se ejecuta sola al crear MySQL y en una
-- base vacía este script fallaría (las tablas todavía no existen).

-- ---------- ms-usuario ----------
USE db_usuarios;

-- los textos vacíos pasan a NULL para poder convertir la fecha y marcar el RUN como único
UPDATE usuario SET run = NULL WHERE run IS NOT NULL AND TRIM(run) = '';
UPDATE usuario SET fecha_nacimiento = NULL
 WHERE fecha_nacimiento IS NOT NULL AND fecha_nacimiento NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}$';
UPDATE usuario SET activo = 1 WHERE activo IS NULL;

ALTER TABLE usuario
  MODIFY nombre           VARCHAR(50)  NOT NULL,
  MODIFY apellido         VARCHAR(100) NOT NULL,
  MODIFY run              VARCHAR(9)   NULL,
  MODIFY fecha_nacimiento DATE         NULL,
  MODIFY direccion        VARCHAR(300) NULL,
  MODIFY activo           BIT(1)       NOT NULL DEFAULT 1;

-- ---------- ms-catalogo ----------
USE db_catalogo;

-- las imágenes subidas desde el panel admin se guardan como data:image/... (hasta 400 KB)
ALTER TABLE producto MODIFY imagen MEDIUMTEXT NULL;

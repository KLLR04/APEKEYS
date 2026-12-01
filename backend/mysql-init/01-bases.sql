-- Se ejecuta UNA sola vez, cuando el contenedor de MySQL arranca con el volumen vacío.
-- Crea las 4 bases de los microservicios y le da permisos al usuario de la aplicación
-- (el usuario "apekeys" lo crea la imagen de MySQL a partir de MYSQL_USER / MYSQL_PASSWORD).

CREATE DATABASE IF NOT EXISTS db_usuarios  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE IF NOT EXISTS db_catalogo  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE IF NOT EXISTS db_pedidos   CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE IF NOT EXISTS db_favoritos CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

GRANT ALL PRIVILEGES ON db_usuarios.*  TO 'apekeys'@'%';
GRANT ALL PRIVILEGES ON db_catalogo.*  TO 'apekeys'@'%';
GRANT ALL PRIVILEGES ON db_pedidos.*   TO 'apekeys'@'%';
GRANT ALL PRIVILEGES ON db_favoritos.* TO 'apekeys'@'%';

FLUSH PRIVILEGES;

/// <reference types="vite/client" />

interface ImportMetaEnv {
  // Dirección del API Gateway cuando el frontend NO corre con Vite (ej. en S3). Vacía en desarrollo.
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

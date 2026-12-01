// Contenido fijo de la tienda (noticias y regiones). No cambia con el uso de la app, así que vive
// en el código y no en la base de datos: funciona igual en local y publicado en S3, sin servidor.
import type { Blog, Region } from '../types'

export const BLOGS: Blog[] = [
  {
    "id": 1,
    "titulo": "Cómo elegir tu próxima aventura",
    "resumen": "Cinco preguntas simples para encontrar un juego que encaje con tu tiempo y tu estilo de juego.",
    "imagen": "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/367520/library_hero.jpg",
    "fecha": "2026-08-14",
    "contenido": [
      "Antes de mirar una oferta, piensa cuánto tiempo quieres dedicarle y si prefieres jugar solo o acompañado. Un juego de 120 horas no es buena compra si solo tienes un par de tardes libres al mes.",
      "Revisa plataforma, clasificación por edad, requisitos técnicos y modalidad (campaña, cooperativo o competitivo). En APEKEYS cada ficha indica la plataforma de la clave para que no te equivoques al canjear.",
      "Por último, mira las reseñas recientes y no solo la nota general: muchos títulos mejoran bastante después de sus primeros parches. Una buena compra es la que realmente vas a poder disfrutar."
    ]
  },
  {
    "id": 2,
    "titulo": "Tres claves para cuidar tu biblioteca digital",
    "resumen": "Orden, seguridad y respaldos para mantener tus juegos y licencias siempre disponibles.",
    "imagen": "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/library_hero.jpg",
    "fecha": "2026-09-02",
    "contenido": [
      "Usa contraseñas únicas para cada tienda y activa la verificación en dos pasos cuando la plataforma lo permita. La mayoría de las cuentas robadas se pierden por reutilizar la misma clave en varios sitios.",
      "Guarda los correos de compra y los códigos de activación en una carpeta dedicada de tu correo. Si alguna vez necesitas soporte, ese comprobante es lo primero que te van a pedir.",
      "Nunca compartas claves de activación en redes sociales, foros o chats públicos: una clave digital se canjea una sola vez y quien la use primero se queda con el juego."
    ]
  }
]

export const REGIONES: Region[] = [
  {
    "id": 1,
    "nombre": "Región Metropolitana de Santiago",
    "comunas": [
      "Santiago",
      "Maipú",
      "Puente Alto",
      "La Florida",
      "Las Condes",
      "Ñuñoa",
      "Providencia"
    ]
  },
  {
    "id": 2,
    "nombre": "Región de Valparaíso",
    "comunas": [
      "Valparaíso",
      "Viña del Mar",
      "Quilpué",
      "Villa Alemana",
      "San Antonio"
    ]
  },
  {
    "id": 3,
    "nombre": "Región del Biobío",
    "comunas": [
      "Concepción",
      "Talcahuano",
      "Chiguayante",
      "San Pedro de la Paz",
      "Los Ángeles"
    ]
  },
  {
    "id": 4,
    "nombre": "Región de La Araucanía",
    "comunas": [
      "Temuco",
      "Padre Las Casas",
      "Villarrica",
      "Angol"
    ]
  },
  {
    "id": 5,
    "nombre": "Región de Ñuble",
    "comunas": [
      "Chillán",
      "Chillán Viejo",
      "San Carlos",
      "Bulnes"
    ]
  },
  {
    "id": 6,
    "nombre": "Región de Antofagasta",
    "comunas": [
      "Antofagasta",
      "Calama",
      "Tocopilla",
      "Mejillones"
    ]
  }
]

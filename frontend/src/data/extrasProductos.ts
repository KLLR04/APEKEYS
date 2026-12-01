// Datos de la galería que el backend no guarda. Se unen al producto por su código.
export const EXTRAS: Record<string, { steamAppId?: number; galeria?: string[] }> = {
  'GAM-001': { steamAppId: 1174180 },
  'GAM-002': { steamAppId: 2417610 },
  'GAM-003': { steamAppId: 553850 },
  'GAM-004': { steamAppId: 367520 },
  'GAM-005': { steamAppId: 2050650 },
  'GAM-006': { galeria: ['/img/productos/zelda-gran-arbol-deku.webp'] },
}

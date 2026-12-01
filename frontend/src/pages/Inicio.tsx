import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import Carrusel from '../components/Carrusel'
import type { Diapositiva } from '../components/Carrusel'
import TarjetaProducto from '../components/TarjetaProducto'
import ContadorLanzamiento from '../components/ContadorLanzamiento'
import { buscarLanzamiento } from '../data/lanzamientos'
import { Cargando, ErrorApiMensaje } from '../components/MensajeEstado'
import { useCarga } from '../hooks/useCarga'
import { useTitulo } from '../hooks/useTitulo'
import { listarProductos } from '../services/productos'
import video from '../video/instrucciones-compra.mp4'
import portada from '../img/video-portada.jpg'
import fondoViceCity from '../img/Lanzamientos/vice-city.webp'
import zeldaVertical from '../img/Lanzamientos/zelda-ocarina-vertical.webp'
import { estaActivo } from '../utils/formato'

const STEAM = 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps'

const DIAPOSITIVAS: Diapositiva[] = [
  {
    imagen: `${STEAM}/2417610/library_hero.jpg`,
    alt: 'Escena de Metal Gear Solid Delta',
    titulo: 'Metal Gear Solid Delta',
    texto: (
      <>
        Acción y sigilo. <Link to="/ficha/2">Ver juego →</Link>
      </>
    ),
  },
  {
    imagen: `${STEAM}/1174180/library_hero.jpg`,
    alt: 'Escena de Red Dead Redemption 2',
    titulo: 'Red Dead Redemption 2',
    texto: (
      <>
        Una aventura en el lejano oeste. <Link to="/ficha/1">Ver juego →</Link>
      </>
    ),
  },
  {
    imagen: `${STEAM}/553850/library_hero.jpg`,
    alt: 'Escena de Helldivers 2',
    titulo: 'Helldivers 2',
    texto: (
      <>
        La misión se juega en equipo. <Link to="/ficha/3">Ver juego →</Link>
      </>
    ),
  },
]

// Lanzamiento destacado en el inicio. Para destacar otro juego, cambiar solo esta clave.
const DESTACADO = buscarLanzamiento('gta6')

export default function Inicio() {
  useTitulo('APEKEYS')
  const { datos, cargando, error } = useCarga(listarProductos)
  const productoGta6 = datos?.find((p) => p.codigo === 'GAM-007')
  const enlaceGta = productoGta6 ? `/ficha/${productoGta6.idProducto}` : '/catalogo'

  // Destacados: los primeros 8 productos activos por orden alfabético.
  const destacados = (datos ?? [])
    .filter((p) => estaActivo(p))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    .slice(0, 8)

  return (
    // El fondo de Vice City se pasa como variable CSS; el difuminado lo hace .inicio-fondo en index.css.
    <div className="inicio-fondo" style={{ '--fondo-inicio': `url(${fondoViceCity})` } as CSSProperties}>
      <div className="home-layout">
        {/* Lleva a la ficha del producto GTA VI. Se busca por su código (no por el id) porque
            el id lo asigna la base de datos y puede ser distinto en cada computador.
            Si el producto aún no existe, lleva al catálogo. */}
        <Link className="side-banner" to={enlaceGta}>
          <strong>
            Grand Theft
            <br />
            Auto VI
          </strong>
          <img
            src="https://media-rockstargames-com.akamaized.net/mfe6/prod/__common/img/f7eab33a4989ce5f0cd89c70723909b3.jpg"
            alt="Grand Theft Auto VI"
            width="600"
            height="900"
          />
          <span>Ya disponible</span>
        </Link>

        <div className="home-content">
          <div className="container">
            {DESTACADO && (
              <div className="mb-4">
                <ContadorLanzamiento
                  nombre={DESTACADO.nombre}
                  fechaLanzamiento={DESTACADO.fechaLanzamiento}
                  imagen={DESTACADO.imagen}
                  descripcion={DESTACADO.descripcion}
                  enlace={enlaceGta}
                  textoEnlace="Comprar ahora"
                />
              </div>
            )}

            <Carrusel diapositivas={DIAPOSITIVAS} />

            <section className="mt-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h4 text-white mb-0">Juegos destacados</h2>
                <Link className="btn btn-outline-success btn-sm" to="/catalogo">
                  Ver productos
                </Link>
              </div>
              {cargando && <Cargando />}
              {error && <ErrorApiMensaje mensaje={error} />}
              {datos && (
                <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-3">
                  {destacados.length === 0 ? (
                    <div className="col-12">
                      <div className="alert alert-light mb-0">No encontramos productos con esos filtros.</div>
                    </div>
                  ) : (
                    destacados.map((p) => (
                      <div className="col" key={p.idProducto}>
                        <TarjetaProducto producto={p} />
                      </div>
                    ))
                  )}
                </div>
              )}
            </section>
          </div>

          <section className="container mt-4 text-white">
            <h2 className="h4">Cómo comprar</h2>
            <p>Video de demostración del proceso de compra.</p>
            <video className="w-100" style={{ maxWidth: 720 }} controls preload="metadata" poster={portada}>
              <source src={video} type="video/mp4" />
            </video>
            <p className="small">
              La compra se simula en el navegador. No se cobran pagos ni se envían claves.
            </p>
          </section>
        </div>

        <Link className="side-banner" to="/ficha/6">
          <strong>
            Zelda
            <br />
            Ocarina of Time
          </strong>
          <img className="banner-zoom-link" src={zeldaVertical} alt="The Legend of Zelda: Ocarina of Time" width="1000" height="1500" />
          <span>Ya disponible</span>
        </Link>
      </div>
    </div>
  )
}

package com.example.ms_catalogo.config;

import com.example.ms_catalogo.model.Categoria;
import com.example.ms_catalogo.model.Producto;
import com.example.ms_catalogo.repository.CategoriaRepository;
import com.example.ms_catalogo.repository.ProductoRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final String STEAM = "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/";

    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;

    public DataInitializer(
            CategoriaRepository categoriaRepository,
            ProductoRepository productoRepository) {

        this.categoriaRepository = categoriaRepository;
        this.productoRepository = productoRepository;
    }

    @Override
    public void run(String... args) {
        cargarCatalogoInicial();
        agregarGtaVi();
    }

    // cargar el catalogo de ejemplo del frontend solo si la base esta vacia
    private void cargarCatalogoInicial() {

        if (productoRepository.count() > 0 || categoriaRepository.count() > 0) {
            return;
        }

        // mismo catalogo que tenia el frontend en db.json (11 categorias y 7 productos)
        Map<String, Categoria> categorias = new HashMap<>();
        categorias.put("Acción", categoria("Acción", "Combate y reflejos"));
        categorias.put("Aventura", categoria("Aventura", "Historias y exploracion"));
        categorias.put("Battle Royale", categoria("Battle Royale", "Todos contra todos hasta que quede uno"));
        categorias.put("Carreras", categoria("Carreras", "Velocidad y conduccion"));
        categorias.put("Deportes", categoria("Deportes", "Futbol, basquetbol y mas"));
        categorias.put("Multijugador", categoria("Multijugador", "Para jugar con amigos en linea"));
        categorias.put("Mundo Abierto", categoria("Mundo Abierto", "Mundos grandes para explorar libremente"));
        categorias.put("Plataformas", categoria("Plataformas", "Saltos, precision y exploracion"));
        categorias.put("Rol", categoria("Rol", "Personajes que crecen con la historia"));
        categorias.put("Software", categoria("Software", "Programas y licencias"));
        categorias.put("Terror", categoria("Terror", "Supervivencia y suspenso"));

        producto("GAM-001", "Red Dead Redemption 2", categorias.get("Mundo Abierto"), "Steam",
                29990, 19990, 45, 5,
                "Aventura de acción ambientada en el lejano oeste.",
                STEAM + "1174180/header.jpg", 1174180, List.of());

        producto("GAM-002", "Metal Gear Solid Delta", categorias.get("Acción"), "Steam",
                49990, null, 12, 5,
                "Juego de acción y sigilo de la saga Metal Gear.",
                STEAM + "2417610/header.jpg", 2417610, List.of());

        producto("GAM-003", "Helldivers 2", categorias.get("Acción"), "Steam",
                39990, 29990, 20, 5,
                "Juego cooperativo de acción para hasta cuatro jugadores.",
                STEAM + "553850/header.jpg", 553850, List.of());

        producto("GAM-004", "Hollow Knight", categorias.get("Plataformas"), "Steam",
                9990, null, 30, 5,
                "Aventura de acción en un reino subterráneo.",
                STEAM + "367520/header.jpg", 367520, List.of());

        producto("GAM-005", "Resident Evil 4 Remake", categorias.get("Terror"), "Steam",
                39990, null, 8, 5,
                "Juego de acción y supervivencia contra criaturas infectadas.",
                STEAM + "2050650/header.jpg", 2050650, List.of());

        producto("GAM-006", "The Legend of Zelda: Ocarina of Time", categorias.get("Aventura"), "Nintendo eShop",
                59990, null, 25, 5,
                "El clásico de Nintendo 64 rehecho por completo para Nintendo Switch 2. Clave digital para Nintendo eShop.",
                "/img/productos/zelda-ocarina.webp", null, List.of("/img/productos/zelda-gran-arbol-deku.webp"));
    }

    // gta vi se revisa en cada arranque para que tambien llegue a una base que ya tenia datos
    // (por ejemplo la de aws, creada antes de que el juego estuviera a la venta)
    private void agregarGtaVi() {

        if (productoRepository.existsByCodigoIgnoreCase("GAM-007")) {
            return;
        }

        Categoria accion = categoriaRepository.findAll().stream()
                .filter(c -> c.getNombre().equalsIgnoreCase("Acción"))
                .findFirst()
                .orElseGet(() -> categoria("Acción", "Combate y reflejos"));

        producto("GAM-007", "Grand Theft Auto VI", accion, "PlayStation",
                74990, null, 35, 5,
                "• Vive la nueva era del mundo abierto con Grand Theft Auto VI, la esperada superproducción de Rockstar Games para PlayStation 5 y Xbox Series X/S. Sumérgete en las calles de una Vice City renovada y todo el estado de Leonida junto a Lucía Caminos y Jason Duval, una pareja criminal envuelta en una peligrosa conspiración. Alterna entre ambos protagonistas, desafía la ley en golpes inolvidables y explora un mundo vibrante, sátira pura de la cultura actual, lleno de acción, libertad y adrenalina.",
                "https://i.ytimg.com/vi/mTK88IF6SUM/maxresdefault.jpg", null, List.of());
    }

    private Categoria categoria(String nombre, String descripcion) {

        Categoria categoria = new Categoria();
        categoria.setNombre(nombre);
        categoria.setDescripcion(descripcion);

        return categoriaRepository.save(categoria);
    }

    private void producto(String codigo, String nombre, Categoria categoria, String plataforma,
                          int precio, Integer precioOferta, int stock, int stockCritico,
                          String descripcion, String imagen, Integer steamAppId, List<String> galeria) {

        Producto producto = new Producto();
        producto.setCodigo(codigo);
        producto.setNombre(nombre);
        producto.setCategoria(categoria);
        producto.setPlataforma(plataforma);
        producto.setPrecio(BigDecimal.valueOf(precio));
        producto.setPrecioOferta(precioOferta == null ? null : BigDecimal.valueOf(precioOferta));
        producto.setStock(stock);
        producto.setStockCritico(stockCritico);
        producto.setDescripcion(descripcion);
        producto.setImagen(imagen);
        producto.setSteamAppId(steamAppId);
        producto.setGaleria(galeria);
        producto.setDisponibilidad("S");

        productoRepository.save(producto);
    }
}

# ViceMaps · Atlas de Leonida

Mapa interactivo de fans de **GTA VI** sobre un mapa comunitario de Leonida.

- **Códigos:** 73 cajas fuertes y puertas, con dónde está la pista de cada una y si las guías no coinciden.
- **Armas y bandas:** 112 armas únicas con foto y gráfico de estadísticas, agrupadas por tipo, los 39 escondites de bandas y 33 planos esquemáticos de interiores.
- **Misiones:** 91 de historia más opcionales y contactos, con selector de capítulo (filtra la lista y el mapa) y modo anti-spoilers.
- **Vehículos especiales:** con foto en 261 de los 263; coches raros y destacados, restos del encargo de Wyman (Ultimate), lista de Randy y encargos de Moses.
- **Secretos y easter eggs** con su ubicación y cómo verlos.
- **Coleccionables:** 808 en 16 capas (flamencos, cartas, meteoritos, revistas, estilos, meditación, saltos,
  descubrimientos submarinos, tesoros de Kenton, cajas amarillas, arte callejero…), 700 de ellos en su punto exacto;
  765 con foto (164 de su propio sitio, el resto con una foto de ejemplo de su tipo).
- **Edición Ultimate:** interruptor para mostrar u ocultar su contenido y los bonus de reserva.
- **Negocios y edificios:** 1.853, con iconos (gasolineras, Pay 'n' Spray, armerías, tiendas…).
- **Progreso:** se guarda en el dispositivo; la web se puede instalar como app y funciona sin conexión.
- **Copias de seguridad:** exportar e importar el progreso.

Es una página estática, sin compilación: `index.html`, `app.js`, `data/` y `tiles/`.

**Pendientes:** `PENDIENTES.md` registra lo que falta (posiciones, coleccionables, fotos, códigos dudosos) y dónde
buscarlo; se regenera con `proyecto/herramientas/pendientes.py`.

## Créditos y licencias

Proyecto de fans sin ánimo de lucro. No está afiliado a Rockstar Games ni a Take-Two
Interactive; *Grand Theft Auto*, *GTA VI* y los nombres del juego pertenecen a sus dueños.

- **Mapa base:** *Yanis GTA VI Community Map v18*, distribuido por [gtadb.org](https://gtadb.org)
  ([repositorio](https://github.com/rolux/gtadb.org)), CC BY 4.0. Reconstrucción comunitaria aproximada;
  aquí está recortada (sin leyenda ni capturas) y cortada en teselas propias.
- **Edificios y negocios:** datos de lugares de gtadb.org y colaboradores (CC BY 4.0), reclasificados.
- **Misiones, armas, cajas fuertes, escondites y edición Ultimate:** resumidos con texto propio a partir
  de guías públicas; cada ficha enlaza sus fuentes (RaidDex, Space4Games, ScreenRant, Dexerto,
  TheBestMods, GTABites, KeenGamer, PowerPyx, Codex, Output Lag, games.gg y otras).
- **Coleccionables:** posiciones tomadas de las listas de [GTA6 GPS](https://gta6gps.com/map/game) (mapa
  comunitario con datos del mapa del juego); fichas en español escritas aquí, con listas y pistas de PowerPyx,
  gtadb.net, games.gg, GTA6 Bugs, GTASix, Tech4Gamers, U7BUY, RaidDex, Output Lag y GTA6 Heists.
- **Armas (fotos y estadísticas):** imágenes y valores de cada arma de [GTABase](https://www.gtabase.com/gta-6/weapons/)
  (en `img/armas/`, con `img/armas/CREDITOS.md`), valores leídos del juego por
  [Space4Games](https://space4games.com/en/games-en/gta-6-unique-weapons-locations-stats/) y datos de los modelos base de
  [playday.one](https://playday.one/2026/11/18/all-weapons-in-gta-6/). Derechos de las imágenes: GTABase y Rockstar Games.
- **Fotos de coleccionables:** capturas de PowerPyx (saltos, flamencos, meditación, intercambios y pósters),
  GTA6 Heists, Ici Leonida, Tech4Gamers y GTABase, en `img/coleccionables/` con `img/coleccionables/CREDITOS.md`.
  Derechos de las imágenes: sus autores y Rockstar Games.
- **Fotos de vehículos:** capturas del juego publicadas por [GTA6 GPS](https://gta6gps.com/vehicles),
  [Push Square](https://www.pushsquare.com/guides/gta-6-wymans-classic-car-locations) (restos de Wyman) y
  [GTABase](https://www.gtabase.com/vehicles/gta-6/), reproducidas en `img/vehiculos/` con su crédito; cada foto enlaza a
  su página y `img/vehiculos/CREDITOS.md` dice de dónde sale cada una. Los derechos de las imágenes son de sus autores y
  de Rockstar Games; si alguien pide retirarlas, se quitan.
- **Planos de interiores e iconos:** dibujos propios, aproximados.
- **Leaflet 1.9.4:** BSD 2-Clause (ver `vendor/LEAFLET-LICENSE.txt`).

## Reconstruir

Las fuentes del proyecto están en `proyecto/`. Los datos de gtadb y las teselas salen de su repositorio
(`map/data/6/landmarks.json`, `maps/tiles/6/yanis,18/5`).

```sh
python3 -I proyecto/herramientas/build_places.py landmarks.json data/lugares.json
python3 -I proyecto/herramientas/build_collectibles.py landmarks.json proyecto/fuentes-datos
python3 -I proyecto/herramientas/resolve.py landmarks.json proyecto/fuentes-datos data
python3 -I proyecto/herramientas/build_weapon_stats.py .    # estadísticas, tipos y fotos de armas
python3 -I proyecto/herramientas/build_collectible_photos.py .   # fotos de coleccionables
python3 -I proyecto/herramientas/build_vehicle_photos.py .   # fotos de vehículos (descarga las que falten)
python3 -I proyecto/herramientas/build_tiles.py "maps/tiles/6/yanis,18/5" tiles1024
python3 -I proyecto/herramientas/merge_tiles.py tiles1024 tiles
```

`proyecto/herramientas/build_site.py` genera la web completa a partir de la versión de claude.ai
(`proyecto/index.fragment.html`).

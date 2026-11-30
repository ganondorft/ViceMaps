# Mapa interactivo de GTA 6 — plan (29-11-2026)

Investigación de base: carpeta `investigacion/` (cajas fuertes, Ultimate, misiones, armas, mapas y categorías).

## Objetivo
Una página web en español con:
- Mapa de Leonida con capas activables: misiones, armas únicas, cajas fuertes/códigos, lugares de interés,
  tiendas, escondites de bandas, pisos francos/garajes.
- Interruptor global "Contenido Ultimate" (y "Bonus de reserva") que muestra u oculta todo lo exclusivo.
- Tabla de códigos: código, dónde está la pista en el juego, contenido, fiabilidad (≥2 fuentes / 1 fuente / en
  conflicto) y, si no hay código publicado, dónde estaría la pista según las guías.
- Listas filtrables (misiones por capítulo/personaje, armas por tipo/forma de obtención) y búsqueda global.
- Fuentes enlazadas en cada ficha.

## Decisiones técnicas
- Página estática: HTML + CSS + JS sin compilación. Leaflet 1.9.4 (cdnjs) en modo `CRS.Simple`
  (plano, coordenadas propias 0-1000) + Leaflet.markercluster para agrupar pines.
- Mapa base ORIGINAL dibujado por nosotros (polígonos vectoriales: costa, regiones, lagos, cayos, rótulos), con la
  disposición real de Leonida (inspirada en Florida). No se usan imágenes del mapa de Rockstar ni de otras webs.
  Opción extra: el usuario puede cargar SU propia captura del mapa del juego como fondo y calibrarla con 2 puntos
  (se queda en su navegador).
- Posiciones: gazetteer propio (`data/lugares.json`, ~150 lugares con coordenadas aproximadas). Cada elemento apunta
  a un lugar y puede llevar un ajuste fino. Precisión de nivel "lugar", marcada como aproximada.
  Modo edición: arrastrar marcadores, exportar JSON con las correcciones y reincorporarlas a los datos.
- Datos en JSON separados por tipo; textos propios en español (sin copiar párrafos de las guías), nombres del juego
  en inglés como aparecen.
- Progreso (marcar como hecho), filtros recordados: en el navegador de cada persona.
- Publicación: Artifact privado de claude.ai (enlace compartible cuando quieras). Alternativa: GitHub Pages en un repo
  que crees tú.
- Tema claro/oscuro, móvil primero (panel inferior deslizable en móvil, lateral en escritorio).

## Modelo de datos (borrador)
```json
{
  "id": "safe-kingpin-bowling",
  "tipo": "caja_fuerte",            // mision | arma | caja_fuerte | puerta | poi | tienda | escondite | ultimate
  "nombre": "Kingpin Bowling — oficina",
  "region": "port-gellhorn",
  "lugar": "kingpin-bowling",       // id en lugares.json
  "ajuste": [0, 0],                 // desplazamiento opcional
  "edicion": "base",                // base | ultimate | reserva
  "capitulo": 2,
  "personaje": null,                // jason | lucia | ambos
  "codigo": "0300",
  "pista": "Mapa de pared en el piso de arriba de Brooks Boatworks",
  "contenido": "Gutterball Moreland 850",
  "aleatorio": false,
  "perdible": false,
  "fiabilidad": "confirmado",       // confirmado (≥2 fuentes) | una_fuente | conflicto
  "conflicto": null,
  "fuentes": ["raiddex", "space4games", "thebestmods", "dexerto"],
  "relacionados": ["weapon-gutterball-moreland-850"]
}
```

## Partes de la ejecución
0. Investigación ✅ — notas en `investigacion/`.
1. Esqueleto y mapa base — estructura de archivos, mapa vectorial original de Leonida, gazetteer de lugares,
   Leaflet, tema, móvil. Primera publicación.
2. Cajas fuertes y códigos — 33 cajas con código, 11 puertas/garajes, cajas sin código con "dónde estaría la pista",
   reglas de los atracos aleatorios. Capa + tabla + conflictos.
3. Armas únicas — ~109 variantes (recogida, escondite, compra, misión, perdible), tiendas de armas.
4. Edición Ultimate y bonus de reserva — 19 elementos, interruptor global e insignias en todas las capas.
5. Misiones — 91 de historia + opcionales + cadenas secundarias + 2 Ultimate; capítulo, personaje, contacto, golpes,
   perdibles; modo anti-spoilers.
6. Lugares de interés — escondites de bandas, pisos francos y garajes, tiendas, actividades, monumentos.
7. Extras — progreso, búsqueda global, editor de posiciones, fondo propio calibrable, página de fuentes y aviso legal.
8. Verificación y publicación final — revisión cruzada, capturas en móvil/escritorio, enlace definitivo.

## Límites conocidos
- Posiciones aproximadas (no hay coordenadas públicas fiables con licencia que permita usarlas).
- Muchas armas y algunos códigos tienen una sola fuente; se marcan como tal.
- Coleccionables masivos (480 cartas, 125 flamencos, 130 saltos…) sin posiciones: en principio solo como lista de
  control con recuentos.
- Misiones: las guías casi no dan su punto de inicio; se colocan en la zona del contacto/capítulo.

## Estado (29-11-2026, primera publicación)
- Cambio respecto al plan inicial: el mapa base es el Yanis GTA VI Community Map v18 (reconstrucción comunitaria,
  CC BY 4.0, vía gtadb.org) en teselas propias de 2048 px, sin la leyenda (que traía capturas de los tráilers).
  No se usa el mapa oficial de Rockstar (gtadb también lo tiene como «day»).
- Lugares: 1.853 edificios y negocios de gtadb (CC BY 4.0) en 16 categorías; 285 con interior.
- Hecho: partes 1 a 5 y el visor de interiores de la parte 6 (18 esquemas propios + capturas propias por edificio).
- Pendiente: más esquemas de interiores, anclas de Bonanza y Frogswater, progreso sincronizado entre dispositivos,
  coleccionables (lista de control), revisión cruzada final.
- Reconstruir: `python3 -I herramientas/build_places.py landmarks.json data/lugares.json`,
  `python3 -I herramientas/resolve.py landmarks.json fuentes-datos data`, teselas con build_tiles.py + merge_tiles.py.

## Estado (29-11-2026, segunda publicación)
- Corregido: al ocultar una capa, el panel se desplazaba y el pie subía (casillas ocultas posicionadas fuera de su fila).
- Escondites de bandas: los 39, con banda, código, botín y distribución; pestaña «Bandas» y capa propia. Sus cajas y
  armas se colocan junto a ellos («junto» en fuentes-datos).
- Interiores: 33 esquemas propios (15 nuevos de escondites); un plano se abre desde el escondite, su caja o su arma.
- Edificios con iconos en el mapa (canvas) y en el panel en lugar de puntos de color.
- Progreso: contadores de coleccionables y del 100 %, resumen de lo marcado; se sincroniza con la cuenta de claude.ai
  (capacidad db, documento privado data/users/<id>/progreso) y las capturas de interiores van al almacén de la página
  (capacidad assets). Sin conexión, todo queda en el navegador.
- Diseño adaptable: hoja inferior en móvil y tablet vertical; panel lateral en tablet horizontal y PC; objetivos táctiles
  más grandes en pantallas táctiles.
- Pendiente: coleccionables con posición (no hay fuente abierta), Vespucci Island sin localizar, revisión de posiciones
  aproximadas en el juego.

## Estado (29-11-2026, vehículos)
- Web pública: repositorio ganondorft/ViceMaps (GitHub Pages) generado con herramientas/build_site.py.
- Vehículos especiales: 74 con sitio (20 de escondites, 15 restos y premio del encargo de Wyman, coches raros, lista
  de Randy y encargos de Moses) + 189 destacados por zona (capa desactivada por defecto). Filtros por tipo en «Lista».

## Estado (29-11-2026, capítulos y secretos)
- Selector de capítulo en Misiones: filtra la lista, las misiones del mapa y la pestaña Lista.
- Capa «Secretos y easter eggs» (67) y 6 códigos nuevos (54 en total en Códigos). Filtro «Secretos» en Lista.

## Estado (29-11-2026, coleccionables)
- 16 capas de coleccionables (808 elementos), sección propia en Capas, filtro «Coleccionables» en Lista y contador
  «en el mapa» en Progreso. 700 con punto exacto (GTA6 GPS); saltos, submarinos y Kenton aproximados.
- Reconstruir: `python3 -I herramientas/build_collectibles.py landmarks.json fuentes-datos` y luego resolve.py.
- Notas: `investigacion/09-coleccionables.md`.

## Estado (29-11-2026, fotos de vehículos)
- 261 de 263 vehículos con foto (169 de la variante exacta o del resto en su sitio, 92 del mismo modelo).
  GTA6 GPS (catálogo de destacados), Push Square (los 15 restos de Wyman en su sitio, el Deviant y el desguace) y
  GTABase (Gauntlet Hellfire, P-996 Lazer, Schutzen). Descargadas en `img/vehiculos/` con crédito
  (`img/vehiculos/CREDITOS.md`); `herramientas/build_vehicle_photos.py` hace el emparejamiento y la descarga.
- Sin foto: los dos superdeportivos sin modelo identificado (Crimson Palms y el del contenedor de Port Vice City).
- Solo se publica la versión de GitHub (ViceMaps).

## Estado (29-11-2026, armas: fotos, estadísticas y tipos)
- 103 de 104 armas con foto (GTABase, en `img/armas/`); falta el par de revólveres Morgan.
- 97 con valores propios: Space4Games (15, leídos de capturas del juego) y GTABase (resto); el Morgan usa su modelo
  base (playday.one); cuchillos y bates sin estadísticas. Gutterball y Scrapper: las dos fuentes difieren (se avisa).
- Tipos: Pistolas 33, Subfusiles 16, Escopetas 17, Fusiles de asalto 16, Francotirador y tácticos 14,
  Ametralladoras 2, Cuerpo a cuerpo 6. En Lista > Armas la lista sale agrupada y los botones de tipo filtran
  la lista y el mapa (se recuerda en el dispositivo).
- `herramientas/build_weapon_stats.py` hace todo (datos en `fuentes-datos/armas-estadisticas.json` y `gtabase-armas.json`).

## Estado (29-11-2026, fotos de coleccionables)
- 765 de 808 coleccionables con foto. 164 de su propio sitio: 129 saltos, 8 flamencos, 9 sitios de meditación,
  6 intercambios y 5 pósters (PowerPyx, asignados por el orden real de cada guía y revisados a ojo) y 7 cartas
  (GTA6 Heists). El resto lleva una foto de ejemplo de su tipo, marcada en la ficha; en la Lista solo se ven
  miniaturas de las fotos propias.
- Sin foto: cajas amarillas (38), vallas de Peewees (4) y el salto Water Frog River.
- `herramientas/build_collectible_photos.py` descarga y asigna (`img/coleccionables/`, `data/fotos-coleccionables.json`).

## Estado (30-11-2026, revisión de pendientes)
- Registro de lo que falta en `PENDIENTES.md` (se regenera con `herramientas/pendientes.py PROYECTO "fecha" "nota"`).
- Posiciones exactas de GTA6 GPS para 273 elementos ya existentes (`fuentes-datos/posiciones-exactas.json`, aplicado por
  resolve.py salvo si hay edificio de gtadb): armas, cajas, escondites, secretos, misiones, vehículos y saltos.
- Nuevos: 8 armas únicas (con foto y estadísticas de GTABase) y 19 cajas fuertes; foto y estadísticas del revólver Morgan.
- Las listas de coleccionables de GTA6 GPS no habían cambiado respecto al 29-11.

## Estado (30-11-2026, secretos de varias partes)
- Rutas paso a paso para 12 secretos de varias partes (`fuentes-datos/rutas.json` → `herramientas/build_rutas.py` →
  `data/rutas.json`, después de resolve.py): OVNI y rescate alienígena (unidos en una sola ficha), portal a la Vice City
  de 2002 (torre de radio, las 12 subestaciones en orden con sus letras y botones, Reactor 2), The Final Flush, Thrax de
  Andrew Node, asesino de Port Gellhorn, Karen, metaleros y Satán, cangrejo gigante, Red Hulk, Skunk Ape, búnkeres del
  presidente con el lavado de cerebro y cementerio de mascotas.
- En la ficha: pasos numerados por partes, grupos «en este orden» o «en cualquier orden», decisiones, requisitos y lo
  que se consigue; cada paso tiene su casilla (se guarda como `ruta/n` en las marcas) y la ruta completa marca el
  secreto. «Ver la ruta en el mapa» dibuja puntos numerados con una línea y flechas, atenúa el resto y abre una barra
  para ir paso a paso. Filtro «Varias partes» en Buscar, fila en Progreso y enlace directo `#ruta-<id>`.
- Correcciones de la investigación: laboratorio alienígena y su teclado en la base de GTA6 GPS (el código cambia en cada
  partida; se quitó el duplicado «Búnker de South Point»), puesto del cangrejo, portal en el Reactor 2, escotilla y
  lavado de cerebro en el sitio negro de Big Pine (no en el búnker del presidente), casa de los metaleros, The Final
  Flush empieza en Corsair Key; nuevo código del garaje de los No Flushers (8554013).

## Estado (30-11-2026, rutas: resumen sin spoilers y 14 rutas más)
- Cada ruta tiene un resumen de la guía sin spoilers de la trama (`guia`) y la ficha abre en vista «Resumen» (ese texto y
  la lista de pasos para marcar); «Paso a paso» muestra todas las instrucciones. Lo que revela la historia va aparte
  (`sp`) y se ve con «Spoiler · mostrar» o con «Mostrar spoilers»; las dos elecciones se recuerdan en el dispositivo.
- 14 rutas nuevas (26 en total): emisoras de radio secretas, cacería de Hyde Island, casa de Mandy (secreto nuevo),
  Marbelle Hotel, torres del «Gliding Man», antena de Manifest Canyon y garaje de Nancy, Tenebrae Lux, apartamento de
  Dexter, barco fantasma, loro de Three Sheets, murales 1010, portátil de Bayside y Growler, Backrooms y pentagrama.
- Posiciones nuevas: los pasos del asesino de Port Gellhorn usan los puntos de GTA6 GPS de los turistas; garaje del
  Cheetah 1010, perro de la moto de agua y garaje de Nancy (antes «Caseta de la antena», que solo muestra el código).

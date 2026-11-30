# Pendientes del Atlas de Leonida

Registro de lo que falta por completar o comprobar, para revisarlo en búsquedas posteriores.
Las cifras salen de los datos (`herramientas/pendientes.py`); las pistas de búsqueda están en ese script.

**Última revisión:** 30-11-2026 — resumen sin spoilers en las rutas y 14 rutas nuevas (26 en total)

## 1. Posiciones

| Capa | Total | Sin posición | Aproximadas o por zona | Exactas |
|---|---|---|---|---|
| Misiones | 119 | 71 | 12 | 36 |
| Armas únicas | 112 | 3 | 16 | 93 |
| Cajas fuertes y puertas | 73 | 0 | 25 | 48 |
| Escondites de bandas | 39 | 0 | 19 | 20 |
| Secretos y easter eggs | 68 | 0 | 25 | 43 |
| Vehículos especiales | 74 | 0 | 18 | 56 |
| Vehículos destacados por zona | 189 | 7 | 106 | 76 |
| Ultimate y bonus de reserva | 20 | 7 | 3 | 10 |
| Saltos acrobáticos | 130 | 0 | 122 | 8 |
| Descubrimientos submarinos | 35 | 0 | 32 | 3 |
| Tesoros de Kenton | 12 | 0 | 6 | 6 |
| Intercambios de libros | 7 | 0 | 7 | 0 |
| Pósters de playlist | 7 | 0 | 7 | 0 |

- Sin sitio por su naturaleza (armas propias y extras de edición; no hace falta buscarlos): Duval Signature ES9 (Girardi ES9 de Jason); Klose K17 personalizada de Lucia; Revólveres Hawk & Little Morgan; '95 Grotti Cheetah; Vice City Style; Goodtime Gear; Declasse Mamba GT (sin confirmar); Vintage Vice City Pack; '55 Vapid Stanier; Patrón de arma «Tropical».
- Sin posición en Misiones: 71 (sobre todo de los capítulos 3 a 5, en Vice City).
- Sin posición en Vehículos destacados por zona: Donk Caddy; Lowrider Boomazoom; Lowrider Caddy; Celebration Caddy; Glamor Caddy; Punk Putter Caddy; Booty Bang Cavalcade.

**Dónde buscar:** listas de GTA6 GPS (https://gta6gps.com/map/game/: main-missions, optional-missions,
side-missions, safes, gang-operations, easter-eggs, weapon-variants) y sus páginas `/map/places/<nombre>`, que dan
«Map position X, Y». Las posiciones nuevas se añaden a `fuentes-datos/posiciones-exactas.json`. Para los saltos,
GTA6 GPS solo publica coordenadas de unos pocos: probar más adelante.

## 2. Coleccionables incompletos

| Coleccionable | En el mapa | Total del juego |
|---|---|---|
| Cocaine Flamingos | 69 | 125 |
| Cartas coleccionables | 327 | 480 |
| Revistas, libros y cómics | 35 (incluye libros sueltos; 34 lecturas en total) | 27 |
| Estilos | 35 | 79 |
| Saltos acrobáticos | 130 | 130 |
| Meditación (sesiones) | 11 (10 sitios; 8 valen por dos sesiones) | 18 |
| Descubrimientos submarinos | 35 (incluye 2 puntos sin nombre) | 33 |
| Animales únicos de Bret | 10 | 15 |
| Arte callejero de Ahol | 29 | 112 |
| Vuelos bajo puentes | 0 (GTA6 GPS los describe sin posición) | 202 |
| Vuelos entre edificios | 0 (GTA6 GPS los describe sin posición) | 40 |
| Saltos BASE | 0 (GTA6 GPS los describe sin posición) | 25 |
| Esculturas WAiNK | 0 (descritas, sin posición) | 23 |
| Murales 1010 | 0 (descritos, sin posición) | 5 |

**Dónde buscar:** volver a descargar las listas de GTA6 GPS (crecen con el tiempo) y comparar con
`fuentes-datos/gta6gps-posiciones.json`; gtadb.net (flamencos), Tech4Gamers/GTA6 Heists/Game-Checklists (cartas),
PowerPyx (base de datos de coleccionables). Rehacer con `build_collectibles.py` y `resolve.py`.

## 3. Fotos

- **Sin foto:** Vehículos especiales 2; Cajas amarillas 38; Vallas de Peewees 4; Saltos 1.
- **Con foto de ejemplo o del mismo modelo (mejorables):** Vehículos especiales 18; Vehículos destacados 74; Flamencos 61; Cartas 320; Meteoritos 51; Revistas 35; Estilos 35; Arte callejero 29; Submarinos 35; Tesoros de Kenton 12; Animales 10; Turistas 8; Meditación 2; Intercambios 1; Pósters 2.

**Dónde buscar:** PowerPyx (capturas por sitio), GTA6 Heists, GTABase (`/gta-6/weapons/`, `/weapons/gta-6/`),
catálogo de GTA6 GPS (`/vehicles`). Rehacer con `build_vehicle_photos.py`, `build_weapon_stats.py` y
`build_collectible_photos.py`.

## 4. Códigos y datos dudosos

- **Cajas o puertas sin código fijo:** Drip Drops — caja de la trastienda; Carter Mining Boathouse; Caja de la misión Safe Word; Avery Pawn; Teclado del laboratorio alienígena (South Point Airfield); Garaje del camping de caravanas (Mariposa Bar); Caja junto a Grill Seekers Bar & Grill (Port Gellhorn); Almacén junto a Chihuahua Hotdogs (Key Lento); Cobertizo del parque junto a Acai Dreams (Vice Beach); Caja junto a Chacey's (Southside); Almacén del robo del Karin Futo — oficina; Caja junto al Pay 'n' Spray (Port Gellhorn); Caja enterrada bajo la lápida «SSM»; Casa junto a Manatee's Rest (Key Lento); Dormitorio del segundo piso junto al Castenburg Hotel; Vespucci Mansion — armería 1; Vespucci Mansion — armería 2; Garaje de una villa del sur de Capri; Oficina de Mitchell Auto Center (Kelly County).
- **Cajas:** 9 con guías en conflicto (Sunrise RV Park — caseta del muelle; Farm Fix Meth Lab; Saber Shipping Facility; Watson Bay Safehouse; Palmer Fishing Warehouse; The Thirsty Wolf — escondite de The Final Chapter; Marbelle Hotel; Pecio de Belpoint; Código de la misión First Impressions); 37 con una sola fuente.
- **Armas:** 8 con guías en conflicto (Backdoor Hobo; Kingfishers W-22; Gutterball Moreland 850; Brontasaurus Bat; Kingfishers Akulus; Nipper .38 «Mahi»; KVGA-12 «Final Chapter»; Dazzler DQ-9); 76 con una sola fuente.
- **Vehículos:** 17 con guías en conflicto (Progen Emerus «Royal Ruby»; Desguace de Wyman (recogida de los clásicos); '67 Transgressor — resto 1 de 3; '64 Mamba GT — resto 3 de 4; '64 Mamba GT — resto 4 de 4; Reynolds Kit Car — resto 1 de 5; Reynolds Kit Car — resto 3 de 5; Deviant (premio de la colección de Wyman); Truffade Thrax en el remolque de Boone Speedway; Superdeportivo dorado de Crimson Palms…); 42 con una sola fuente.
- **Secretos:** 9 con guías en conflicto (OVNI y rescate alienígena; Cangrejo gigante del puesto de investigación; Skunk Ape y la cacería de Kirk; Ascensor de Pennywise; Portal a la Vice City de 2002; Sombrero de Arthur Morgan; Bloque y gorras de los fontaneros; La Llorona; Barco fantasma y cuchillo maldito); 41 con una sola fuente.
- **Escondites:** 6 con guías en conflicto (Fishing Shacks; Manatee Motel; La Cascara Motel; Palmer Fishing Warehouse; Watson Bay Safehouse; Farm Fix Meth Lab); 20 con una sola fuente.

**Dónde buscar:** comparar con GTA6 GPS (lista `safes`, que da códigos), RaidDex y Space4Games; si dos fuentes
nuevas coinciden, cambiar la fiabilidad a «confirmado».

## 5. Estadísticas de armas

- Sin estadísticas: Bae-Luxe's Bat; Brontasaurus Bat; Soldier's Combat Knife; Shark Knife; Explorer's Knife; Tallaloko Knife; Donnie's Knife (armas cuerpo a cuerpo: el juego no muestra estas barras).

## 6. Rutas de secretos de varias partes

26 rutas con sus pasos en orden (`fuentes-datos/rutas.json`, `herramientas/build_rutas.py`).

- **The Final Flush (QR del aseo de Corsair Key)** — aproximados: Póster «Stop! Don't Flush»; Epílogo: búnker de Frampton Islands.
- **Thrax de Andrew Node (pintadas de los No Flushers)** — sin punto: Las 10 pintadas de váter azules: Junto a Podium Sports (este) (Ocean Beach); Las 10 pintadas de váter azules: Venus Fitness (Vice Beach); Las 10 pintadas de váter azules: Gran parque de Vice Beach (Vice Beach); Las 10 pintadas de váter azules: Junto a Podium Sports (oeste) (Ocean Beach); Las 10 pintadas de váter azules: Marshal's Jewelry (Vice Beach); Las 10 pintadas de váter azules: Cruce de Oldby Island (Vice Beach) · aproximados: Las 10 pintadas de váter azules: Punta sur de Ocean Beach; Las 10 pintadas de váter azules: Puente a Waxman Island; Las 10 pintadas de váter azules: Bar Banana Hole; Las 10 pintadas de váter azules: Banco Shorefront.
- **Karen de Lake Bonner** — sin punto: Las cuatro víctimas (Lake Bonner).
- **Los metaleros y el círculo del infierno** — sin punto: La hoguera (Bosque del norte de Kelly County).
- **Kyle, el «Red Hulk»** — sin punto: Recoge los químicos (Leonard County).
- **Skunk Ape y la cacería de Kirk** — sin punto: Search for Tree Effigies (Pelican Valley).
- **Búnkeres del presidente y lavado de cerebro** — sin punto: Veterano en el memorial (Catalan Blvd, Downtown Vice City); Piso de Jose (NW 4th Avenue, Little Cuba) · aproximados: Escotilla de Big Pine (085355); Bucle de la oficina.
- **Cementerio de mascotas y gato fantasma** — sin punto: Las tumbas (Bosque al sur de Grayson, junto a la SR-73).
- **Emisoras de radio secretas** — sin punto: Los cuatro carteles: Aunt Zola's Soul Food (La Perle) · aproximados: Los cuatro carteles: Twa Ponya Tattoo.
- **Torres de vigilancia y el «Gliding Man»** — sin punto: Torre de Switchback (Sureste de Mount Kalaga); Torre de Kalaga (Centro del parque); Torre quemada de Moreau (Bosque quemado de Moreau, al norte del parque).
- **Apartamento de Dexter Morgan** — sin punto: El garaje de Surfside Drive (Surfside Drive).
- **El loro que habla y el dinero escondido** — aproximados: Licorería Three Sheets.
- **Murales 1010 y el Cheetah escondido** — sin punto: Los cinco murales: Loophole Architecture (Rockridge); Los cinco murales: Extraction Service (Downtown); Los cinco murales: You Signed the Terms & Conditions (Crosstown) · aproximados: Los cinco murales: Privatized Pains Socialized Gains.
- **El portátil del piso de Bayside y el Growler** — sin punto: Las tres pistas del piso (Bayside, apartamento 201).
- **Los Backrooms del lago Tallaloko** — aproximados: El contenedor de la excavación.

**Dónde buscar:** páginas `/map/places/` de GTA6 GPS (crecen con el tiempo; el portal ya tiene sus 12 subestaciones),
las guías dedicadas de GTAScoop (`/guides/gta-6-...`) y vídeos de las guías para situar pintadas, cuerpos y efigies.
Las posiciones nuevas se escriben en el paso (`pos`) y se rehace con `build_rutas.py`.

## 7. Otros

- Vespucci Island: ancla aproximada (x 520, y 1330), deducida de una carta.
- Interiores: planos esquemáticos propios, no del juego.
- Misiones sin lugar: se agrupan por zona del capítulo; faltan sus puntos de inicio.
- La versión de claude.ai dejó de actualizarse en la versión de los coleccionables; solo se publica GitHub.


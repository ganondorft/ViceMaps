# Coleccionables en el mapa (29-11-2026)

## Qué hay y de dónde sale

| Capa | En el mapa | Total del juego | Posición |
|---|---|---|---|
| Cocaine Flamingos | 69 | 125 (100 para el 100 %) | GTA6 GPS (punto) |
| Cartas coleccionables | 327 | 480 en 18 colecciones | GTA6 GPS (punto) |
| Meteoritos | 51 | ? | GTA6 GPS (punto) |
| Revistas, libros y cómics | 35 | 27 + libros | GTA6 GPS (punto) |
| Estilos (relojes, peinados, tatuajes) | 35 | 79 | GTA6 GPS (punto) |
| Cajas amarillas de botín | 38 | ? | GTA6 GPS (punto) |
| Arte callejero de Ahol (+ garaje 1010) | 29 | 112 | GTA6 GPS (punto) |
| Meditación | 11 puntos | 10 sitios / 18 sesiones | GTA6 GPS (punto), nombres de PowerPyx y GTASix |
| Animales únicos (Bret) | 10 | 15 | GTA6 GPS (punto) |
| Turistas desaparecidos | 8 | historia | GTA6 GPS (punto) |
| Vallas de Peewees | 4 | 4 | GTA6 GPS (punto) |
| Intercambio de libros | 7 | 7 | aproximada (calle según GTA6 GPS / zona según PowerPyx) |
| Pósters de playlist | 7 | 5 según PowerPyx | aproximada (edificio de gtadb) |
| Descubrimientos submarinos | 35 | 33 | aproximada (descripciones de U7BUY, Tech4Gamers, GTA6 Bugs); 3 puntos de GTA6 GPS |
| Tesoros de Kenton | 12 | 7 conjuntos + Ocio | Noche y Ética Laxa en punto; resto aproximado; 4 sitios sin nombre de GTA6 GPS |
| Saltos acrobáticos | 130 | 130 | 6 en punto; resto por edificio de gtadb o zona |

## Método
- GTA6 GPS publica listas por categoría con la posición de cada elemento (vista previa de tesela + punto, o «X · Y»).
  La conversión es exacta: x = píxel(z7) − 16384, y = 16384 − píxel(z7); es el mismo sistema de metros que gtadb.
  Se guardan solo nombres y posiciones (`fuentes-datos/gta6gps-posiciones.json`); las descripciones son nuestras
  (`fuentes-datos/notas-coleccionables.json`).
- `herramientas/build_collectibles.py` genera `fuentes-datos/col-*.json`; `resolve.py` los coloca (precisión «punto»).
- Cartas: nombre y variante de GTA6 GPS; la colección se deduce del nombre con las listas de Tech4Gamers,
  GTA6 Heists y Game-Checklists. 156 cartas solo tienen «cerca de …».
- Vespucci Island queda localizada gracias a una carta (costa noroeste en x 427, y 1417); ancla aproximada x 520, y 1330.

## Conflictos anotados
- Pósters: PowerPyx cuenta 5 (4 de The Sniper of La Perle y 1 de The Vault); GTA6 GPS marca 3 en The Vault.
- Kenton: GTA6 GPS llama «Nuestra Señora de la Misericordia» al sitio que las guías llaman Ética Laxa.
- Ocio: cuatro guías lo ponen al este-noreste de Key Lento; U7BUY, cerca de Corsair Key.
- Precio de los doblones: 200 $ (Output Lag) o 400 $ (GTA6 Bugs).
- Belpoint Strait: RaidDex lo pone al sur de Belpoint; otras guías ponen su brazalete junto a BURG 2.

## Sin posición (no están en el mapa)
- Esculturas WAiNK (23), vuelos bajo puentes (202) y entre edificios (40), saltos BASE (25), murales 1010 (5):
  GTA6 GPS los describe pero no publica su posición en las listas.

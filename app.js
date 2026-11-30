/* Atlas de Leonida — personal GTA VI map.
   World coordinates are gtadb metres (x east, y north). The base map is cut into
   1024 px tiles where zoom 0 shows the whole 32 768 m frame in 1024 px, so one
   CRS.Simple unit is 32 m. */
(function () {
  "use strict";

  const WORLD = 16384;
  const UNIT = 32;
  const toLatLng = (x, y) => L.latLng(-(WORLD - y) / UNIT, (x + WORLD) / UNIT);
  const fromLatLng = (ll) => ({ x: ll.lng * UNIT - WORLD, y: WORLD + ll.lat * UNIT });

  // Buildings and businesses (gtadb places).
  const CATS = {
    gasolinera: { label: "Gasolineras", color: "#f59e0b" },
    pintura: { label: "Pay 'n' Spray y talleres", color: "#8b5cf6" },
    armeria: { label: "Armerías", color: "#dc2626" },
    pisofranco: { label: "Pisos francos y peristas", color: "#059669" },
    ropa: { label: "Ropa y calzado", color: "#db2777" },
    estetica: { label: "Peluquerías y tatuajes", color: "#c026d3" },
    noche: { label: "Clubes nocturnos", color: "#6d28d9" },
    comida: { label: "Comida y bares", color: "#ea580c" },
    tienda: { label: "Tiendas", color: "#2563eb" },
    hotel: { label: "Hoteles y moteles", color: "#0d9488" },
    ocio: { label: "Ocio y deporte", color: "#4d7c0f" },
    interes: { label: "Monumentos y curiosidades", color: "#b45309" },
    servicios: { label: "Servicios públicos", color: "#475569" },
    contacto: { label: "Contactos de misiones", color: "#d93d72" },
    transporte: { label: "Transporte", color: "#0891b2", off: true },
    otros: { label: "Otros edificios con nombre", color: "#64748b", off: true },
  };
  // Game content layers (our own research data).
  const GLYPH = {
    safe: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="11.5" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8.3v1.4M6.5 19v1.5M17.5 19v1.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    door: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 20.5V4.5h9v16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><rect x="16.5" y="9" width="4" height="6" rx="1" fill="currentColor"/><circle cx="12.5" cy="12.5" r="1.2" fill="currentColor"/></svg>',
  };
  GLYPH.gun = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.5h16.5l1 2.5H14l-1.2 1.2v1.3h-2.6l-1.6 5H5.2l1.9-6.3L3 11.2z" fill="currentColor"/></svg>';
  GLYPH.star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z" fill="currentColor"/></svg>';
  const TYPES = {
    caja: { label: "Cajas fuertes", one: "Caja fuerte", color: "#d93d72", glyph: "safe", file: "data/cajas.json" },
    puerta: { label: "Puertas y garajes con código", one: "Puerta o garaje con código", color: "#0f8c8c", glyph: "door", file: null },
    arma: { label: "Armas únicas", one: "Arma única", color: "#b91c1c", glyph: "gun", file: "data/armas.json" },
    ultimate: { label: "Ultimate y bonus de reserva", one: "Contenido de edición", color: "#c08a00", glyph: "star", file: "data/ultimate.json" },
    vehiculo: { label: "Vehículos especiales", one: "Vehículo especial", color: "#0369a1", glyph: "car", file: "data/vehiculos.json" },
    vehzona: { label: "Destacados por zona (sin sitio exacto)", one: "Vehículo destacado", color: "#0891b2", glyph: "car", file: "data/vehiculos-zona.json", off: true },
    flamenco: { label: "Cocaine Flamingos", one: "Cocaine Flamingo", color: "#e11d74", glyph: "flamingo", file: "data/col-flamencos.json", grupo: "col" },
    meditacion: { label: "Meditación", one: "Punto de meditación", color: "#0d9488", glyph: "lotus", file: "data/col-meditacion.json", grupo: "col" },
    intercambio: { label: "Intercambio de libros", one: "Intercambio de libros", color: "#92400e", glyph: "book", file: "data/col-intercambio.json", grupo: "col" },
    poster: { label: "Pósters de playlist", one: "Póster de playlist", color: "#9333ea", glyph: "note", file: "data/col-posters.json", grupo: "col" },
    revista: { label: "Revistas, libros y cómics", one: "Revista o libro", color: "#b45309", glyph: "mag", file: "data/col-revistas.json", grupo: "col" },
    submarino: { label: "Descubrimientos submarinos", one: "Descubrimiento submarino", color: "#0e7490", glyph: "anchor", file: "data/col-submarinos.json", grupo: "col" },
    tesoro: { label: "Tesoros de Kenton", one: "Pecio con tesoro", color: "#a16207", glyph: "chest", file: "data/col-tesoros.json", grupo: "col" },
    salto: { label: "Saltos acrobáticos", one: "Salto acrobático", color: "#ea580c", glyph: "ramp", file: "data/col-saltos.json", grupo: "col", off: true },
    carta: { label: "Cartas coleccionables", one: "Carta coleccionable", color: "#1d4ed8", glyph: "card", file: "data/col-cartas.json", grupo: "col", off: true },
    meteorito: { label: "Meteoritos", one: "Meteorito", color: "#6d28d9", glyph: "rock", file: "data/col-meteoritos.json", grupo: "col", off: true },
    arte: { label: "Arte callejero de Ahol", one: "Arte callejero", color: "#db2777", glyph: "spray", file: "data/col-arte.json", grupo: "col", off: true },
    botin: { label: "Cajas amarillas de botín", one: "Caja amarilla", color: "#ca8a04", glyph: "box", file: "data/col-botin.json", grupo: "col", off: true },
    estilo: { label: "Estilos (relojes, peinados, tatuajes)", one: "Desbloqueo de estilo", color: "#be185d", glyph: "watch", file: "data/col-estilos.json", grupo: "col", off: true },
    animal: { label: "Animales únicos (caza de Bret)", one: "Animal único", color: "#4d7c0f", glyph: "paw", file: "data/col-animales.json", grupo: "col" },
    turista: { label: "Turistas desaparecidos", one: "Turistas desaparecidos", color: "#475569", glyph: "search", file: "data/col-turistas.json", grupo: "col" },
    peewees: { label: "Vallas de Peewees", one: "Valla de Peewees", color: "#dc2626", glyph: "board", file: "data/col-peewees.json", grupo: "col" },
    secreto: { label: "Secretos y easter eggs", one: "Secreto", color: "#7c3aed", glyph: "egg", file: "data/secretos.json" },
    escondite: { label: "Escondites de bandas", one: "Escondite de banda", color: "#9a3412", glyph: "skull", file: "data/escondites.json" },
    mision: { label: "Misiones (con lugar conocido)", one: "Misión", color: "#4338ca", glyph: "flag", file: "data/misiones.json" },
  };
  GLYPH.skull = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M12 3.5c-4.4 0-7.5 3-7.5 7 0 2.3 1 4 2.5 5V19h2.2v-2h1.6v2h2.4v-2h1.6v2H17v-3.5c1.5-1 2.5-2.7 2.5-5 0-4-3.1-7-7.5-7zM7.6 11a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0-3.8 0zM12.6 11a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0-3.8 0z"/></svg>';
  GLYPH.car = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M5 11l1.6-4.2A2 2 0 0 1 8.5 5.5h7a2 2 0 0 1 1.9 1.3L19 11h.5a1.5 1.5 0 0 1 1.5 1.5V16h-2v1.5a1.5 1.5 0 0 1-3 0V16H8v1.5a1.5 1.5 0 0 1-3 0V16H3v-3.5A1.5 1.5 0 0 1 4.5 11zm2.2 0h9.6l-1.1-3H8.3zM5.5 13.2a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0zM16.1 13.2a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0z"/></svg>';
  GLYPH.egg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M11 4c-3.3 0-6 5-6 9.2C5 17 7.7 20 11 20s6-3 6-6.8C17 9 14.3 4 11 4z"/><path fill="currentColor" d="M19 2.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/></svg>';
  GLYPH.flamingo = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9.5 3.5c1.9 0 3 1.4 2.6 3.1l-1.6 5.2c2.6-.9 5.6.1 7 2.4l1.5.1-1.2 1.1c-1.2 2-3.6 3.1-6.1 2.6L11 21h-1.5l.6-3.4c-1.6-.8-2.7-2.3-2.8-4.1L9.6 6.6c.2-.8-.4-1.5-1.2-1.3l-1.4.4.6-1.3c.5-.6 1.2-.9 1.9-.9z"/></svg>';
  GLYPH.lotus = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 4c1.8 2 2.6 4.3 2.4 6.8C13.6 12 12.8 13 12 13.8 11.2 13 10.4 12 9.6 10.8 9.4 8.3 10.2 6 12 4zM4 9.5c2.7-.2 5 .8 6.7 3 .5 1.2.8 2.4.8 3.5C8.4 16 5.6 14 4 9.5zm16 0c-1.6 4.5-4.4 6.5-7.5 6.5 0-1.1.3-2.3.8-3.5 1.7-2.2 4-3.2 6.7-3zM4 18.5h16V20H4z"/></svg>';
  GLYPH.book = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 4.5h5.5A2.5 2.5 0 0 1 12 5.3 2.5 2.5 0 0 1 13.5 4.5H19v14h-5.5a1.5 1.5 0 0 0-1.5 1.2 1.5 1.5 0 0 0-1.5-1.2H5zM6.8 6.3v10.4h3.7c.4 0 .7.1.6.2V6.9c0-.3-.3-.6-.6-.6zm10.4 0h-3.7c-.3 0-.6.3-.6.6v10c-.1-.1.2-.2.6-.2h3.7z"/></svg>';
  GLYPH.note = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.5 3.5v11.8a3 3 0 1 1-2-2.8V8.2l-7 1.6v7.5a3 3 0 1 1-2-2.8V5.8z"/></svg>';
  GLYPH.mag = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M6 3.5h9.5L19 7v13.5H6zM8 7.5v2h7v-2zm0 4v1.6h9v-1.6zm0 3.4v1.6h9v-1.6zm0 3.4v1.2h6v-1.2z"/></svg>';
  GLYPH.anchor = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" d="M12 7.5V20M8 11h8M5 14.5c.5 3.2 3.3 5.5 7 5.5s6.5-2.3 7-5.5"/><circle cx="12" cy="5.5" r="2" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  GLYPH.chest = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M4 9.5C4 6.5 6.5 4.5 9 4.5h6c2.5 0 5 2 5 5v1H4zM4 12h16v7.5H4zm6.5 1.2v3h3v-3z"/></svg>';
  GLYPH.ramp = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 19.5 15 12v7.5z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 8.5c2-3 5-4 8-3.5M17.5 3.5l2.5 1.5-1.3 2.6"/></svg>';
  GLYPH.card = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M7 3.5h10a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5zm5 4.2-2.8 4.3L12 16.3l2.8-4.3z"/></svg>';
  GLYPH.rock = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 7.5 13.5 6l4.5 3 1.5 5-3 4.5-6 1-4.5-3-1-4.5z"/><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M3 3.5 7 7.5M7.5 2.5l2 3.5M2.5 7.5l3.5 1.5"/></svg>';
  GLYPH.spray = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M8.5 8h6a1.5 1.5 0 0 1 1.5 1.5V20a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V9.5A1.5 1.5 0 0 1 8.5 8zM10 4h3v3h-3z"/><path fill="currentColor" d="M15.5 3.5h1.5V5h-1.5zM18.5 2.5H20V4h-1.5zM18.5 5.5H20V7h-1.5z"/></svg>';
  GLYPH.box = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M4 8h16v11.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM3 4.5h18V7H3zM9.5 10.5v1.8h5v-1.8z"/></svg>';
  GLYPH.watch = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 2.5h6l.6 3.6A7 7 0 0 1 15.6 17.9L15 21.5H9l-.6-3.6A7 7 0 0 1 8.4 6.1z"/><circle cx="12" cy="12" r="4.3" style="fill:var(--c,#fff)"/><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" d="M12 9.6V12l1.7 1.2"/></svg>';
  GLYPH.paw = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 12.5c2.8 0 5.5 3 5.5 5.3 0 1.6-1.4 2.2-2.7 2.2-1.1 0-1.9-.6-2.8-.6s-1.7.6-2.8.6c-1.3 0-2.7-.6-2.7-2.2 0-2.3 2.7-5.3 5.5-5.3z"/><ellipse cx="6" cy="10.5" rx="1.9" ry="2.4"/><ellipse cx="9.4" cy="6.5" rx="1.9" ry="2.5"/><ellipse cx="14.6" cy="6.5" rx="1.9" ry="2.5"/><ellipse cx="18" cy="10.5" rx="1.9" ry="2.4"/></svg>';
  GLYPH.search = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="5.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path stroke="currentColor" stroke-width="2.8" stroke-linecap="round" d="m15 15 5 5"/></svg>';
  GLYPH.board = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M3 4h18v10H3zM5 6v6h14V6z"/><path fill="currentColor" d="M6.5 14h2v7h-2zM15.5 14h2v7h-2zM7 7.5h6v3H7z"/></svg>';
  GLYPH.flag = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M7 4.5h11l-2.5 4 2.5 4H7z" fill="currentColor"/></svg>';
  // Building icons: 24×24 glyphs, white on the category colour (canvas on the map, SVG in the panel).
  const ICON = {
    gasolinera: { f: "M5 3.5h8.5v17H5zM6.8 5.5v4h4.9v-4z", s: "M13.5 8.5h2a1.5 1.5 0 0 1 1.5 1.5v6.5a1.5 1.5 0 0 0 3 0V8l-2.5-2.5" },
    pintura: { f: "M8 8.5h7v12H8zM9.5 5.5h4v3h-4z", s: "M16.8 4.6 19.2 3.3M16.8 7h2.8M16.8 9.4l2.4 1.3" },
    armeria: { f: "M3 8.5h16.5l1 2.5H14l-1.2 1.2v1.3h-2.6l-1.6 5H5.2l1.9-6.3L3 11.2z" },
    pisofranco: { f: "M12 3.5 3.5 11H6v9h4.5v-5.5h3V20H18v-9h2.5z" },
    ropa: { f: "M8.5 4 4 6.5l1.8 4 2.2-1V20h8V9.5l2.2 1 1.8-4L15.5 4c-.6 1.6-1.9 2.5-3.5 2.5S9.1 5.6 8.5 4z" },
    estetica: { s: "M4.5 7a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M4.5 17a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M9.2 8.6 20 18M9.2 15.4 20 6" },
    noche: { f: "M4 4.5h16l-7 8v6h3.5v2h-9v-2H11v-6z" },
    comida: { s: "M7 3.5v6.5a2 2 0 0 0 2 2v8.5M9 3.5v6M11 3.5v6.5a2 2 0 0 1-2 2M16.5 20.5v-17c-2 1.5-3 4-3 7h3" },
    tienda: { f: "M5 8.5h14l-1 12H6z", s: "M9 10.5V7a3 3 0 0 1 6 0v3.5" },
    hotel: { f: "M3 19V6h2v7h14.5c.8 0 1.5.7 1.5 1.5V19h-2v-2H5v2zM7.2 10a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0-3.8 0zM12.5 8.5h6a2 2 0 0 1 2 2V12h-8z" },
    ocio: { s: "M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0M5.5 7.5c2.5 1.4 3.6 2.9 3.6 4.5s-1.1 3.1-3.6 4.5M18.5 7.5c-2.5 1.4-3.6 2.9-3.6 4.5s1.1 3.1 3.6 4.5" },
    interes: { f: "M12 3 18.5 7h-13zM6.5 8.5h11V10h-11zM7.5 11h2v6.5h-2zM11 11h2v6.5h-2zM14.5 11h2v6.5h-2zM5 18.5h14V21H5z" },
    servicios: { f: "M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6zM11 7.5v3H8v2.2h3v3h2.2v-3h3v-2.2h-3v-3z" },
    contacto: { f: "M8.5 7.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0zM5 20.5c0-3.8 3.1-6.5 7-6.5s7 2.7 7 6.5z" },
    transporte: { f: "M6 3.5h12c.8 0 1.5.7 1.5 1.5v12.5h-15V5c0-.8.7-1.5 1.5-1.5zM6.5 6v5h11V6zM6 18h3.5v2.5H6zM14.5 18H18v2.5h-3.5z" },
    otros: { f: "M5.5 3.5h9v17h-9zM7.5 6v2h2V6zM11 6v2h1.8V6zM7.5 10v2h2v-2zM11 10v2h1.8v-2zM7.5 14v2h2v-2zM11 14v2h1.8v-2zM15.5 9h3v11.5h-3z" },
  };
  const iconSVG = (k) => {
    const g = ICON[k] || ICON.otros;
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${g.f ? `<path d="${g.f}" fill="currentColor" fill-rule="evenodd"/>` : ""}${g.s ? `<path d="${g.s}" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>` : ""}</svg>`;
  };
  const catBadge = (k, cls) => `<span class="${cls || "cat-ic"}" style="--c:${(CATS[k] || CATS.otros).color}">${iconSVG(k)}</span>`;
  const GANGS = {
    "Kolt & Associates": "Port Gellhorn (Kelly County).",
    "San4San": "La Perle, al norte de Vice City.",
    "Final Chapter": "Club de moteros de Ambrosia, Belville y Lake Leonida.",
    "Kingfishers": "Pantanos de Grassrivers y Mariana County.",
    "Guardia Brothers": "Little Cuba y Balsero (Vice City).",
    "M7": "Hamlet y un cultivo en el extremo norte.",
    "La Polilla Negra": "Cártel colombiano: Watson Bay y Bobcat Key.",
    "PTT Youngin$": "Southside (Vice City). La Ultimate añade la Illegal Goods Store.",
    "Otros criminales": "Repartidos por todo Leonida.",
  };
  const CHAPTERS = { 1: "Just Like Paradise", 2: "Paradise Lost", 3: "Tits Ass Drug Money", 4: "Vice City, Baby", 5: "Top of the World, Ma" };
  const MCAT = { historia: "Historia", opcional: "Opcional", secundaria: "Contactos y desconocidos" };
  const OBT = {
    recogida: "Recogida en el mundo", escondite: "Botín de escondite de banda", compra: "Compra en tienda",
    mision: "Misión", caja: "Dentro de una caja fuerte", encuentro: "Encuentro o evento", ultimate: "Edición Ultimate",
    robo: "Aparcado: se puede robar", regalo: "Regalo o recompensa", encargo: "Encargo de un contacto", restos: "Restos para restaurar (Wyman)",
  };
  const EDITION = { ultimate: "Edición Ultimate", reserva: "Bonus de reserva" };
  const REGIONS = {
    "vice-city": "Vice City",
    "leonida-keys": "Leonida Keys",
    "grassrivers": "Grassrivers",
    "port-gellhorn": "Port Gellhorn",
    "ambrosia": "Ambrosia",
    "mount-kalaga": "Mount Kalaga",
  };
  const FLAGS = {
    unconfirmed: "Sin confirmar en el juego",
    demolished: "Marcado como demolido en gtadb",
    closed: "Cerrado",
    construction: "En obras",
    "may-not-exist": "Puede no existir",
  };
  const TRUST = {
    confirmado: ["Confirmado por 2 o más guías", "ok"],
    una_fuente: ["Una sola guía", "one"],
    conflicto: ["Las guías no coinciden", "warn"],
  };
  const PREC = {
    edificio: "Edificio exacto según gtadb",
    zona: "Centro de la zona (aproximado)",
    aprox: "Ubicación aproximada",
    punto: "Punto exacto del mapa comunitario GTA6 GPS",
  };
  const PAGE = 150;
  const fmt = (n) => n.toLocaleString("es");
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  // ---------- per-viewer preferences (convenience only) ----------
  const store = {
    get() { try { return JSON.parse(localStorage.getItem("atlas.v1") || "{}"); } catch (e) { return {}; } },
    set(v) { try { localStorage.setItem("atlas.v1", JSON.stringify(v)); } catch (e) { /* storage blocked */ } },
  };
  const prefs = store.get();
  // Inside claude.ai the page has window.claude (account sync); on its own website it keeps
  // everything on the device and can be installed as an app.
  const inClaude = !!(window.claude && typeof window.claude.use === "function");
  const allKeys = [...Object.keys(TYPES), ...Object.keys(CATS)];
  const offByDefault = (k) => (CATS[k] && CATS[k].off) || (TYPES[k] && TYPES[k].off);
  const enabled = new Set(prefs.on || allKeys.filter((k) => !offByDefault(k)));
  allKeys.forEach((k) => { if (prefs.on && !prefs.known?.includes(k) && !offByDefault(k)) enabled.add(k); });
  const editions = Object.assign({ ultimate: true, reserva: true }, prefs.ed || {});
  const done = new Set(prefs.done || []);
  // Routes open as a spoiler-free summary unless the viewer chose the full steps; story spoilers stay hidden until asked for.
  let routeDetail = prefs.rd === "full" ? "full" : "brief";
  let routeSpoil = !!prefs.rs;
  let spoilerCap = prefs.cap || 0;   // 0 = show every mission name
  let counters = Object.assign({}, prefs.cnt || {});
  let cloudShots = {};   // interior key -> [asset ids], kept in the viewer's claude.ai data
  const saveLocal = () => store.set({ on: [...enabled], known: allKeys, ed: editions, done: [...done], cap: spoilerCap,
    cnt: counters, chap: missionChap, wcls: weaponCls, sheet: $("panel").dataset.sheet, rd: routeDetail, rs: routeSpoil });
  const save = () => { saveLocal(); scheduleCloudSave(); };
  const hiddenName = (it) => it.tipo === "mision" && spoilerCap && it.capitulo && it.capitulo > spoilerCap;
  const itemName = (it) => hiddenName(it) ? `Misión del capítulo ${it.capitulo} (oculta)` : it.nombre;
  const editionOK = (it) => !it.edicion || editions[it.edicion] !== false;
  let missionChap = Number(prefs.chap) || 0;   // 0 = every chapter
  let weaponCls = prefs.wcls || "";             // "" = every weapon type
  let weaponStats = null;                        // data/armas-stats.json
  const weaponClass = (it) => (weaponStats && weaponStats.armas[it.id] && weaponStats.armas[it.id].c) || "Otras";
  const itemVisible = (it) => editionOK(it) && (it.tipo !== "mision" || !missionChap || it.capitulo === missionChap) &&
    (it.tipo !== "arma" || !weaponCls || weaponClass(it) === weaponCls);

  // ---------- map ----------
  const map = L.map("map", {
    crs: L.CRS.Simple, minZoom: -2, maxZoom: 8, zoomSnap: 0.25, zoomDelta: 0.5,
    wheelPxPerZoomLevel: 90, zoomControl: false, preferCanvas: true,
  });
  L.control.zoom({ position: "topright", zoomInTitle: "Acercar", zoomOutTitle: "Alejar" }).addTo(map);
  map.attributionControl.setPrefix(false);
  map.attributionControl.addAttribution(
    'Mapa: <a href="https://gtadb.org" target="_blank" rel="noopener">Yanis v18 · gtadb.org</a> (CC BY 4.0)');
  const SHEET_MQ = "(max-width: 760px), (max-width: 1100px) and (orientation: portrait)";
  const wide = () => !window.matchMedia(SHEET_MQ).matches;
  const landBounds = L.latLngBounds(toLatLng(-10600, -9200), toLatLng(3900, 9600));
  map.setMaxBounds(landBounds.pad(0.35));
  map.fitBounds(landBounds, { paddingTopLeft: wide() ? [400, 0] : [0, 0],
    paddingBottomRight: wide() ? [0, 0] : [0, Math.round(window.innerHeight * 0.42)] });

  const renderer = L.canvas({ padding: 0.4, tolerance: 7 });
  window.atlasMap = map; window.atlasLL = toLatLng;
  let selectedRing = null;
  const radiusFor = (z) => (z < 1 ? 3.5 : z < 3 ? 5 : z < 4.5 ? 9 : 11.5);
  // A canvas marker that draws the building icon inside its circle, plus a dark corner badge
  // when the building can be entered. Canvas keeps 1,800+ markers smooth on phones.
  const ICON_PATHS = {};
  const iconPaths = (k) => {
    if (!ICON_PATHS[k]) { const g = ICON[k] || ICON.otros; ICON_PATHS[k] = { f: g.f && new Path2D(g.f), s: g.s && new Path2D(g.s) }; }
    return ICON_PATHS[k];
  };
  const IconDot = L.CircleMarker.extend({
    _updateBounds() {
      const r = this._radius + 5 + this._clickTolerance();
      this._pxBounds = new L.Bounds(this._point.subtract([r, r]), this._point.add([r, r]));
    },
    _updatePath() {
      const rd = this._renderer;
      if (!rd._drawing || this._empty()) return;
      const ctx = rd._ctx, p = this._point, rad = this._radius, o = this.options;
      ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.fillStyle = o.fillColor; ctx.globalAlpha = 1; ctx.fill();
      ctx.lineWidth = rad > 6 ? 2 : 1.4; ctx.strokeStyle = "#ffffff"; ctx.stroke();
      if (rad >= 7) {
        const g = iconPaths(o.icon), k = (rad * 1.3) / 24;
        ctx.save(); ctx.translate(p.x - 12 * k, p.y - 12 * k); ctx.scale(k, k);
        ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.3; ctx.lineCap = "round"; ctx.lineJoin = "round";
        if (g.f) ctx.fill(g.f, "evenodd");
        if (g.s) ctx.stroke(g.s);
        ctx.restore();
        if (o.enterable) {
          const bx = p.x + rad * 0.74, by = p.y - rad * 0.74;
          ctx.beginPath(); ctx.arc(bx, by, 3.8, 0, Math.PI * 2);
          ctx.fillStyle = "#132235"; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = "#ffffff"; ctx.stroke();
        }
      } else if (o.enterable) {
        ctx.beginPath(); ctx.arc(p.x, p.y, rad + 1.6, 0, Math.PI * 2); ctx.lineWidth = 1.2; ctx.strokeStyle = "#132235"; ctx.stroke();
      }
    },
  });
  const syncZoomClass = () => { const z = map.getZoom(); $("map").classList.toggle("z-hi", z >= 3); $("map").classList.toggle("z-lo", z < 1.5); };
  syncZoomClass();

  fetch("tiles/index.json").then((r) => r.json()).then((idx) => {
    const have = new Set();
    Object.entries(idx.tiles).forEach(([z, list]) => list.forEach(([x, y]) => have.add(z + "/" + x + "/" + y)));
    const Base = L.TileLayer.extend({
      createTile(coords, done) {
        if (!have.has(coords.z + "/" + coords.x + "/" + coords.y)) {
          const d = document.createElement("div");
          setTimeout(() => done(null, d), 0);
          return d;
        }
        return L.TileLayer.prototype.createTile.call(this, coords, done);
      },
    });
    new Base("tiles/{z}/{x}_{y}.webp", {
      tileSize: idx.tileSize, minNativeZoom: 0, maxNativeZoom: idx.maxNativeZoom,
      minZoom: -2, maxZoom: 8, noWrap: true, keepBuffer: 1, updateWhenZooming: false,
    }).addTo(map);
  }).catch(() => { $("stats").textContent = "No se pudo cargar el mapa base."; });

  // ---------- data ----------
  let places = [];
  let items = [];
  const itemsById = {};
  let sources = {};
  // Multi-part secrets (data/rutas.json): steps in order, each with its own "done" mark.
  let routes = [];
  const routeByAnchor = {};    // item id -> route shown in that item's card
  const routeOfItem = {};      // item folded into a route -> that route
  let routeView = null;        // the route drawn on the map: { route, layer, pins, stops, idx }
  const groups = {};
  allKeys.forEach((k) => { groups[k] = L.layerGroup(); });

  function placeTitle(p) {
    return p.n || (CATS[p.c].label.replace(/s y .*$|s$/, "") + (p.z ? " · " + p.z : ""));
  }
  function placeWhere(p) {
    const bits = [];
    if (p.z) bits.push(p.z);
    if (p.loc && p.loc !== p.z) bits.push(p.loc);
    const reg = REGIONS[p.r];
    if (reg && !bits.includes(reg)) bits.push(reg);
    return bits.join(", ");
  }
  function itemWhere(it) {
    const reg = REGIONS[it.r];
    return [it.zona, reg && reg !== it.zona ? reg : null].filter(Boolean).join(", ");
  }
  function nearestRegion(x, y) {
    let best = null, d = Infinity;
    for (const p of places) {
      if (p.rGuess) continue;
      const dd = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
      if (dd < d) { d = dd; best = p.r; }
    }
    return best;
  }

  function itemIcon(it) {
    const t = TYPES[it.tipo];
    const code = it.codigo ? `<span class="pin-label">${esc(it.codigo)}</span>` : "";
    const hollow = (it.tipo === "caja" || it.tipo === "puerta") && !it.codigo;
    const small = t.grupo === "col";
    const cls = ["pin", small ? "pin-col" : "", hollow ? "pin-nocode" : "", it.fiabilidad === "conflicto" ? "pin-warn" : "",
      it.edicion && it.tipo !== "ultimate" ? "pin-ue" : ""].join(" ");
    return L.divIcon({
      className: "pin-wrap",
      html: `<div class="${cls}" style="--c:${t.color}">${GLYPH[t.glyph]}</div>${code}`,
      iconSize: small ? [22, 22] : [28, 28], iconAnchor: small ? [11, 11] : [14, 14],
    });
  }
  function itemMeta(it) {
    const t = TYPES[it.tipo];
    if (it.tipo === "mision") {
      return [MCAT[it.cat] || "Misión", it.capitulo ? "Cap. " + it.capitulo : "", it.contacto, itemWhere(it) || (it.zonaCap ? "zona del capítulo: " + it.zonaCap : "")]
        .filter(Boolean).join(" · ");
    }
    const bits = [it.sub || t.one];
    if (it.codigo) bits.push(it.codigo);
    if (it.base && (it.tipo === "arma" || it.tipo === "vehiculo" || it.tipo === "vehzona")) bits.push(it.base);
    if (it.registro) bits.push("registro " + fmt(it.registro) + " $");
    if (it.precio) bits.push(fmt(it.precio) + " $");
    if (it.edicion) bits.push(EDITION[it.edicion]);
    const route = routeByAnchor[it.id];
    if (route) {
      const [n, total] = routeProgress(route);
      bits.push(route.pasos.length + " pasos" + (n ? ` (${n}/${total} hechos)` : ""));
    }
    const where = itemWhere(it);
    bits.push(where || "sin ubicación fija");
    return bits.join(" · ");
  }
  function applyEditions() {
    items.forEach((it) => {
      if (!it.marker) return;
      const g = groups[it.tipo];
      if (itemVisible(it)) g.addLayer(it.marker); else g.removeLayer(it.marker);
    });
  }

  Promise.all([
    fetch("data/lugares.json").then((r) => r.json()),
    fetch("data/fuentes.json").then((r) => r.json()).catch(() => ({})),
    Promise.all(["data/fotos-vehiculos.json", "data/fotos-armas.json", "data/fotos-coleccionables.json"].map((u) => fetch(u).then((r) => r.json()).catch(() => ({}))))
      .then((maps) => Object.assign({}, ...maps)),
    fetch("data/armas-stats.json").then((r) => r.json()).catch(() => null),
    fetch("data/rutas.json").then((r) => r.json()).catch(() => ({ rutas: [], fuentes: {} })),
    ...Object.values(TYPES).filter((t) => t.file).map((t) => fetch(t.file).then((r) => r.json()).catch(() => [])),
  ]).then(([rows, src, photos, wstats, rdata, ...lists]) => {
    weaponStats = wstats;
    places = rows;
    sources = Object.assign({}, src, rdata.fuentes || {});
    routes = rdata.rutas || [];
    routes.forEach((r) => {
      routeByAnchor[r.ancla] = r;
      routeOfItem[r.ancla] = r;
      (r.incluye || []).forEach((id) => { routeOfItem[id] = r; });
      r.pasos.forEach((s) => (s.pasos || []).forEach((x) => { x.parent = s; }));
    });
    const z = map.getZoom();
    rows.forEach((p) => {
      const cat = CATS[p.c] || CATS.otros;
      const m = new IconDot(toLatLng(p.x, p.y), {
        renderer, radius: radiusFor(z), fillColor: cat.color, icon: p.c, enterable: !!p.e,
      });
      m.bindTooltip(placeTitle(p), { className: "pin-tip", direction: "top", offset: [0, -6] });
      m.on("click", () => selectPlace(p, false));
      p.marker = m;
      groups[p.c].addLayer(m);
    });
    lists.flat().forEach((it) => {
      if (!TYPES[it.tipo]) return;
      if (it.tipo === "escondite") {
        it.fuentes = it.fuentes || ["codexhq", "outputlag", "powerpyx-bandas", "gamesgg-bandas", "timesaver"];
        it.fiabilidad = it.fiabilidad || "una_fuente";
        it.sub = "Escondite · " + it.banda;
      }
      if (it.tipo === "mision") {
        it.fuentes = it.fuentes || ["gtabites", "keengamer", "powerpyx"];
        it.fiabilidad = it.fiabilidad || "confirmado";
        if (!it.zona && it.capitulo) it.zonaCap = it.capitulo === 1 ? "Key Lento" : it.capitulo === 2 ? "Port Gellhorn" : "Vice City";
      }
      if (photos[it.id]) it.foto = photos[it.id];
      itemsById[it.id] = it;
      // A part folded into another item's route only shows up as a step of that route.
      if (routeOfItem[it.id] && routeOfItem[it.id].ancla !== it.id) return;
      items.push(it);
      if (it.x == null) return;
      it.r = nearestRegion(it.x, it.y);
      const m = L.marker(toLatLng(it.x, it.y), { icon: itemIcon(it), riseOnHover: true, keyboard: true });
      m.bindTooltip(() => itemName(it), { className: "pin-tip", direction: "top", offset: [0, -14] });
      m.on("click", () => selectItem(it, false));
      it.marker = m;
      groups[it.tipo].addLayer(m);
    });
    applyEditions();
    allKeys.forEach((k) => { if (enabled.has(k)) groups[k].addTo(map); });
    buildEditions();
    fetch("data/interiores.json").then((r) => r.json()).then(buildInteriors).catch(() => {});
    buildLayers();
    buildRegions();
    renderList();
    renderCodes();
    renderMissions();
    renderProgress();
    renderHideouts();
    setSync("local");
    initSync();
    const enter = rows.filter((p) => p.e).length;
    $("stats").textContent = fmt(rows.length) + " lugares · " + fmt(items.length) + " del juego · " + fmt(enter) + " con interior";
    openFromHash();
  }).catch(() => { $("stats").textContent = "No se pudieron cargar los datos."; });

  map.on("zoomend", () => {
    const r = radiusFor(map.getZoom());
    places.forEach((p) => p.marker && p.marker.setRadius(r));
    syncZoomClass();
  });

  // ---------- layer list ----------
  // Layers grouped by what people go looking for; collectibles and businesses keep their own groups.
  const LAYER_GROUPS = {
    historia: { box: "lay-historia", keys: ["mision", "escondite", "secreto"] },
    botin: { box: "lay-botin", keys: ["caja", "puerta", "arma", "ultimate"] },
    vehiculos: { box: "lay-vehiculos", keys: ["vehiculo", "vehzona"] },
    col: { box: "colLayers", keys: [] },
    lugares: { box: "layers", keys: [] },
  };
  const groupOf = (k) => (TYPES[k] && TYPES[k].grupo === "col") ? "col"
    : (Object.keys(LAYER_GROUPS).find((g) => LAYER_GROUPS[g].keys.includes(k)) || "historia");
  function layerRow(k, label, color, count, glyph) {
    const lab = document.createElement("label");
    lab.className = "layer";
    const mark = glyph ? `<span class="dot dot-glyph" style="--c:${color}">${GLYPH[glyph]}</span>` :
      `<span class="dot dot-glyph dot-round" style="--c:${color}">${iconSVG(k)}</span>`;
    lab.innerHTML = `<input type="checkbox" id="lyr-${k}" ${enabled.has(k) ? "checked" : ""}>${mark}
      <span class="lname">${esc(label)}</span><span class="lcount">${fmt(count)}</span>`;
    lab.querySelector("input").addEventListener("change", (e) => setLayer(k, e.target.checked));
    return lab;
  }
  function buildLayers() {
    const counts = {};
    places.forEach((p) => { counts[p.c] = (counts[p.c] || 0) + 1; });
    items.forEach((it) => { if (it.tipo !== "mision" || it.x != null) counts[it.tipo] = (counts[it.tipo] || 0) + 1; });
    Object.keys(LAYER_GROUPS).forEach((g) => { $(LAYER_GROUPS[g].box).innerHTML = ""; });
    Object.entries(TYPES).forEach(([k, t]) => {
      if (!counts[k]) return;
      const g = groupOf(k);
      $(LAYER_GROUPS[g].box).appendChild(layerRow(k, t.label, t.color, counts[k], t.glyph));
    });
    $("colSection").hidden = !$("colLayers").children.length;
    Object.entries(CATS).forEach(([k, c]) => { if (counts[k]) $("layers").appendChild(layerRow(k, c.label, c.color, counts[k])); });
    updateGroupCounts();
  }
  function setLayer(k, on) {
    if (on) { enabled.add(k); groups[k].addTo(map); } else { enabled.delete(k); map.removeLayer(groups[k]); }
    const cb = $("lyr-" + k); if (cb) cb.checked = on;
    save(); renderList(); updateGroupCounts();
  }
  // Each group shows how many of its layers are on ("3/4").
  function updateGroupCounts() {
    Object.entries(LAYER_GROUPS).forEach(([g, def]) => {
      const keys = [...$(def.box).querySelectorAll("input[id^='lyr-']")].map((i) => i.id.slice(4));
      const on = keys.filter((k) => enabled.has(k)).length;
      const el = $("gc-" + g);
      if (!el) return;
      el.textContent = on + "/" + keys.length;
      el.classList.toggle("on", on > 0);
      el.title = on + " de " + keys.length + " capas visibles";
    });
  }
  document.querySelectorAll("[data-all]").forEach((b) => b.addEventListener("click", () => {
    const box = $(LAYER_GROUPS[b.dataset.all].box);
    box.querySelectorAll("input[id^='lyr-']").forEach((i) => setLayer(i.id.slice(4), b.dataset.on === "1"));
  }));
  // Remember which groups are open on this device.
  (function () {
    let open = {};
    try { open = JSON.parse(localStorage.getItem("atlas.groups") || "{}") || {}; } catch (e) { open = {}; }
    document.querySelectorAll("details.grp").forEach((d) => {
      if (d.dataset.grp in open) d.open = !!open[d.dataset.grp];
      d.addEventListener("toggle", () => {
        open[d.dataset.grp] = d.open;
        try { localStorage.setItem("atlas.groups", JSON.stringify(open)); } catch (e) { /* private mode */ }
      });
    });
  })();
  $("allOn").addEventListener("click", () => Object.keys(CATS).forEach((k) => setLayer(k, true)));
  $("allOff").addEventListener("click", () => Object.keys(CATS).forEach((k) => setLayer(k, false)));

  function buildEditions() {
    const box = $("editions");
    box.innerHTML = "";
    const counts = { ultimate: 0, reserva: 0 };
    items.forEach((it) => { if (it.edicion) counts[it.edicion]++; });
    [["ultimate", "Tengo la edición Ultimate"], ["reserva", "Tengo los bonus de reserva"]].forEach(([k, label]) => {
      const row = document.createElement("label");
      row.className = "switch";
      row.innerHTML = `<input type="checkbox" role="switch" id="ed-${k}" ${editions[k] ? "checked" : ""}>
        <span class="track" aria-hidden="true"></span><span class="lname">${label}</span><span class="lcount">${fmt(counts[k])}</span>`;
      row.querySelector("input").addEventListener("change", (e) => {
        editions[k] = e.target.checked;
        save(); applyEditions(); renderList(); renderCodes();
        if (!$("detail").hidden && currentItem && !editionOK(currentItem)) closeDetail();
      });
      box.appendChild(row);
    });
  }

  // ---------- regions ----------
  let region = null;
  function regionBounds(r) {
    const pts = places.filter((p) => p.r === r && !p.rGuess);
    if (!pts.length) return null;
    const xs = pts.map((p) => p.x).sort((a, b) => a - b);
    const ys = pts.map((p) => p.y).sort((a, b) => a - b);
    const q = (arr, f) => arr[Math.min(arr.length - 1, Math.max(0, Math.round(f * (arr.length - 1))))];
    return L.latLngBounds(toLatLng(q(xs, 0.03), q(ys, 0.03)), toLatLng(q(xs, 0.97), q(ys, 0.97)));
  }
  function buildRegions() {
    const box = $("regions");
    box.innerHTML = "";
    [[null, "Todo Leonida"], ...Object.entries(REGIONS)].forEach(([k, label]) => {
      const b = document.createElement("button");
      b.className = "chip"; b.textContent = label; b.setAttribute("aria-pressed", String(region === k));
      b.addEventListener("click", () => {
        region = k;
        box.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
        const bounds = k ? regionBounds(k) : landBounds;
        if (bounds) map.flyToBounds(bounds, { duration: 0.6, paddingTopLeft: wide() ? [400, 24] : [24, 24], paddingBottomRight: [24, 24] });
        renderList(); renderCodes(); renderHideouts();
      });
      box.appendChild(b);
    });
  }

  // ---------- list + search ----------
  let shown = PAGE;
  const query = () => norm($("q").value.trim());
  function placeMatches() {
    const q = query();
    if (listType !== "todo" && listType !== "lugares") return [];
    return places.filter((p) => {
      if (!enabled.has(p.c)) return false;
      if (region && p.r !== region) return false;
      if (!q) return true;
      return norm([p.n, p.z, p.loc, CATS[p.c].label, p.real, (p.contacto || []).join(" ")].join(" ")).includes(q);
    }).sort((a, b) => (a.n ? 0 : 1) - (b.n ? 0 : 1) || placeTitle(a).localeCompare(placeTitle(b), "es"));
  }
  function itemText(it) {
    return norm([it.nombre, it.zona, it.codigo, it.pista, it.contenido, it.acceso, it.base, it.como, it.sub, it.nota, it.cerca,
      TYPES[it.tipo].one, it.edicion ? EDITION[it.edicion] : ""].join(" "));
  }
  let listType = "todo";
  const LIST_TYPES = [["todo", "Todo lo visible"], ["col", "Coleccionables"], ["secreto", "Secretos"], ["rutas", "Varias partes"], ["vehiculo", "Vehículos"], ["arma", "Armas"], ["escondite", "Escondites"],
    ["caja", "Cajas y puertas"], ["mision", "Misiones"], ["ultimate", "Ultimate"], ["lugares", "Lugares"]];
  function buildListFilters() {
    const box = $("listFilters");
    LIST_TYPES.forEach(([k, label]) => {
      const b = document.createElement("button");
      b.className = "chip"; b.textContent = label; b.setAttribute("aria-pressed", String(k === listType));
      b.addEventListener("click", () => {
        listType = k; shown = PAGE;
        box.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
        renderList();
      });
      box.appendChild(b);
    });
  }
  function itemMatches() {
    const q = query();
    if (listType === "lugares") return [];
    const typeOK = (it) => listType === "todo" ? enabled.has(it.tipo)
      : listType === "caja" ? (it.tipo === "caja" || it.tipo === "puerta")
      : listType === "vehiculo" ? (it.tipo === "vehiculo" || it.tipo === "vehzona")
      : listType === "rutas" ? !!routeByAnchor[it.id]
      : listType === "col" ? (TYPES[it.tipo] && TYPES[it.tipo].grupo === "col") : it.tipo === listType;
    return items.filter((it) => typeOK(it) && itemVisible(it) && (!region || it.r === region) && (!q || itemText(it).includes(q)))
      .sort((a, b) => Object.keys(TYPES).indexOf(a.tipo) - Object.keys(TYPES).indexOf(b.tipo) || a.nombre.localeCompare(b.nombre, "es"));
  }
  function resultButton(mark, title, meta, onClick, thumb) {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.innerHTML = `${mark}<span><span class="rname"></span><span class="rmeta"></span></span>` +
      (thumb ? `<img class="rthumb" src="${esc(thumb)}" alt="" loading="lazy" decoding="async">` : "");
    const im = b.querySelector(".rthumb");
    if (im) im.addEventListener("error", () => im.remove());
    b.querySelector(".rname").textContent = title;
    b.querySelector(".rmeta").textContent = meta;
    b.addEventListener("click", onClick);
    li.appendChild(b);
    return li;
  }
  // Weapon types, in the order the in-game shop lists them.
  const WCLASSES = [["Pistolas", "Pistolas"], ["Subfusiles", "Subfusiles"], ["Escopetas", "Escopetas"],
    ["Fusiles de asalto", "Fusiles de asalto"], ["Fusiles tácticos y de francotirador", "Francotirador y tácticos"],
    ["Ametralladoras ligeras", "Ametralladoras"], ["Cuerpo a cuerpo", "Cuerpo a cuerpo"], ["Otras", "Otras"]];
  function renderWeaponFilters() {
    const box = $("weaponFilters");
    box.hidden = listType !== "arma";
    if (box.hidden) return;
    const arms = items.filter((it) => it.tipo === "arma" && editionOK(it));
    const count = (k) => arms.filter((it) => weaponClass(it) === k).length;
    box.innerHTML = "";
    [["", "Todas", arms.length], ...WCLASSES.map(([k, label]) => [k, label, count(k)]).filter((c) => c[2])].forEach(([k, label, n]) => {
      const b = document.createElement("button");
      b.className = "chip"; b.setAttribute("aria-pressed", String(k === weaponCls));
      b.innerHTML = `${esc(label)} <span class="ccount">${n}</span>`;
      b.addEventListener("click", () => {
        weaponCls = k;
        save(); applyEditions(); renderWeaponFilters(); renderList();
        if (k && !enabled.has("arma")) setLayer("arma", true);
      });
      box.appendChild(b);
    });
  }
  function renderList() {
    const ul = $("results");
    ul.innerHTML = "";
    renderWeaponFilters();
    let its = itemMatches();
    const pls = placeMatches();
    const grouped = listType === "arma";
    if (grouped) {
      const order = (it) => WCLASSES.findIndex(([k]) => k === weaponClass(it));
      its = its.slice().sort((a, b) => order(a) - order(b) || a.nombre.localeCompare(b.nombre, "es"));
    }
    let lastCls = null;
    its.forEach((it) => {
      if (grouped && weaponClass(it) !== lastCls) {
        lastCls = weaponClass(it);
        const h = document.createElement("li");
        h.className = "rhead";
        h.textContent = (WCLASSES.find(([k]) => k === lastCls) || [lastCls, lastCls])[1];
        ul.appendChild(h);
      }
      ul.appendChild(resultButton(`<span class="rmark" style="--c:${TYPES[it.tipo].color}">${GLYPH[TYPES[it.tipo].glyph]}</span>`,
        itemName(it), itemMeta(it), () => selectItem(it, true), it.foto && it.foto.t !== "ejemplo" && it.foto.u));
    });
    pls.slice(0, shown).forEach((p) => ul.appendChild(resultButton(catBadge(p.c, "rmark round"), placeTitle(p),
      CATS[p.c].label + " · " + placeWhere(p) + (p.e ? " · con interior" : ""), () => selectPlace(p, true))));
    const total = its.length + pls.length;
    $("listInfo").textContent = fmt(total) + (total === 1 ? " resultado" : " resultados") +
      (region ? " en " + REGIONS[region] : "") + (listType === "todo" ? " con las capas activas." : ".") +
      (listType === "arma" && weaponCls ? " En el mapa solo se ven las armas de este tipo." : "") +
      (listType === "vehiculo" ? " Los destacados no aparecen en el tráfico: están siempre en el mismo sitio. Para quedártelos hay que registrarlos (y tener plaza en un garaje): sin localizador, en el garaje de Moses (capítulo 2; el primero gratis); con localizador normal, en un Pay 'n' Spray; con localizador avanzado, cuando lo permitan los trabajos de Randy. El clonador de llaves llega con la misión Clonin' Keys, Makin' Gs (capítulo 3). Si se destroza o vendes uno sin registrar, vuelve a aparecer en su sitio en 1 o 2 días de juego (los de regalo se pierden)." : "");
    $("more").hidden = pls.length <= shown;
  }
  $("more").addEventListener("click", () => { shown += PAGE; renderList(); });
  buildListFilters();
  $("q").addEventListener("input", () => {
    shown = PAGE;
    if (currentTab === "capas") showTab("lista");
    renderList(); renderCodes(); renderHideouts(); renderMissions();
  });

  // ---------- codes view ----------
  let codeFilter = "todas";
  const CODE_FILTERS = [
    ["todas", "Todas"], ["con", "Con código"], ["sin", "Sin código fijo"],
    ["conflicto", "En conflicto"], ["una_fuente", "Una sola guía"],
  ];
  function buildCodeFilters() {
    const box = $("codeFilters");
    CODE_FILTERS.forEach(([k, label]) => {
      const b = document.createElement("button");
      b.className = "chip"; b.textContent = label; b.setAttribute("aria-pressed", String(k === codeFilter));
      b.addEventListener("click", () => {
        codeFilter = k;
        box.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
        renderCodes();
      });
      box.appendChild(b);
    });
  }
  buildCodeFilters();
  function renderCodes() {
    const q = query();
    const list = items.filter((it) => (it.tipo === "caja" || it.tipo === "puerta") && editionOK(it) &&
      (!region || it.r === region) && (!q || itemText(it).includes(q)) &&
      (codeFilter === "todas" || (codeFilter === "con" && it.codigo) || (codeFilter === "sin" && !it.codigo) ||
        it.fiabilidad === codeFilter));
    const box = $("codes");
    box.innerHTML = "";
    const order = Object.keys(REGIONS);
    order.forEach((r) => {
      const inR = list.filter((it) => it.r === r).sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
      if (!inR.length) return;
      const h = document.createElement("h3");
      h.className = "code-region"; h.textContent = REGIONS[r] + " · " + inR.length;
      box.appendChild(h);
      inR.forEach((it) => {
        const b = document.createElement("button");
        b.className = "code-card";
        const trust = TRUST[it.fiabilidad] || TRUST.una_fuente;
        b.innerHTML = `<span class="code-digits ${it.codigo ? "" : "none"}">${esc(it.codigo || (it.aleatorio ? "aleatorio" : "sin código"))}</span>
          <span class="code-body"><span class="code-name">${esc(it.nombre)}</span>
          <span class="code-hint">${esc(it.pista || "")}</span>
          <span class="code-meta"><span class="trust trust-${trust[1]}">${esc(trust[0])}</span>${it.zona ? `<span>${esc(it.zona)}</span>` : ""}</span></span>`;
        b.addEventListener("click", () => selectItem(it, true));
        box.appendChild(b);
      });
    });
    $("codesInfo").textContent = fmt(list.length) + " de " + fmt(items.filter((it) => it.tipo === "caja" || it.tipo === "puerta").length) +
      " códigos. Los atracos a tiendas y bancos usan un código aleatorio en cada atraco: búscalo en notas, ordenadores o amenazando a un empleado.";
  }

  // ---------- missions view ----------
  let missionCat = "todas";
  function buildChapterFilters() {
    const box = $("chapterFilters");
    [[0, "Todos"], [1, "Cap. 1"], [2, "Cap. 2"], [3, "Cap. 3"], [4, "Cap. 4"], [5, "Cap. 5"]].forEach(([k, label]) => {
      const b = document.createElement("button");
      b.className = "chip"; b.textContent = label; b.setAttribute("aria-pressed", String(k === missionChap));
      if (k) b.title = CHAPTERS[k];
      b.addEventListener("click", () => {
        missionChap = k;
        box.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
        save(); applyEditions(); renderMissions(); renderList();
        if (!enabled.has("mision")) setLayer("mision", true);
        // Frame the chapter's missions that have a place on the map.
        const pts = items.filter((it) => it.tipo === "mision" && it.x != null && (!k || it.capitulo === k)).map((it) => toLatLng(it.x, it.y));
        if (k && pts.length) map.flyToBounds(L.latLngBounds(pts).pad(0.25), { duration: 0.6, maxZoom: 4.5,
          paddingTopLeft: wide() ? [400, 24] : [24, 24], paddingBottomRight: wide() ? [24, 24] : [24, Math.round(window.innerHeight * 0.5)] });
      });
      box.appendChild(b);
    });
  }
  function buildMissionControls() {
    buildChapterFilters();
    const box = $("missionFilters");
    [["todas", "Todas"], ["historia", "Historia"], ["opcional", "Opcionales"], ["secundaria", "Contactos"]].forEach(([k, label]) => {
      const b = document.createElement("button");
      b.className = "chip"; b.textContent = label; b.setAttribute("aria-pressed", String(k === missionCat));
      b.addEventListener("click", () => {
        missionCat = k;
        box.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
        renderMissions();
      });
      box.appendChild(b);
    });
    const sel = $("spoiler");
    sel.value = String(spoilerCap);
    sel.addEventListener("change", () => {
      spoilerCap = Number(sel.value); save(); renderMissions(); renderList();
      if (currentItem && currentItem.tipo === "mision") selectItem(currentItem, false);
    });
  }
  buildMissionControls();
  function toggleDone(id, on) {
    if (on) done.add(id); else done.delete(id);
    save();
    renderMissions();
    renderProgress();
    renderHideouts();
  }
  function renderMissions() {
    const q = query();
    const list = items.filter((it) => it.tipo === "mision" && (missionCat === "todas" || it.cat === missionCat) &&
      (!missionChap || it.capitulo === missionChap) &&
      (!q || (!hiddenName(it) && itemText(it).includes(q)) || norm(it.contacto).includes(q)));
    const box = $("missions");
    box.innerHTML = "";
    const groupsByCap = [1, 2, 3, 4, 5, 0];
    groupsByCap.forEach((cap) => {
      const inCap = list.filter((it) => (it.capitulo || 0) === cap)
        .sort((a, b) => (a.n || 999) - (b.n || 999) || Object.keys(MCAT).indexOf(a.cat) - Object.keys(MCAT).indexOf(b.cat));
      if (!inCap.length) return;
      const doneN = inCap.filter((it) => done.has(it.id)).length;
      const h = document.createElement("h3");
      h.className = "code-region";
      h.textContent = (cap ? `Capítulo ${cap} · ${CHAPTERS[cap]}` : "Sin capítulo fijo") + ` · ${doneN}/${inCap.length}`;
      box.appendChild(h);
      inCap.forEach((it) => {
        const row = document.createElement("div");
        row.className = "mrow" + (done.has(it.id) ? " is-done" : "");
        const tags = [];
        if (it.cat !== "historia") tags.push(MCAT[it.cat]);
        if (it.golpe) tags.push("Golpe");
        if (it.perdible) tags.push("Perdible");
        if (it.eleccion) tags.push("Elección");
        if (it.personaje) tags.push(it.personaje);
        row.innerHTML = `<input type="checkbox" id="done-${esc(it.id)}" aria-label="Hecha" ${done.has(it.id) ? "checked" : ""}>
          <button class="mbody"><span class="mnum">${it.n ? String(it.n).padStart(2, "0") : "·"}</span>
          <span><span class="rname"></span><span class="rmeta"></span>
          ${tags.length ? `<span class="mtags">${tags.map((t) => `<span class="mtag${t === "Perdible" ? " warn" : t === "Golpe" ? " heist" : ""}">${esc(t)}</span>`).join("")}</span>` : ""}</span>
          ${it.x != null ? `<span class="mpin" title="Tiene lugar en el mapa">${GLYPH.flag}</span>` : ""}</button>`;
        row.querySelector(".rname").textContent = itemName(it);
        row.querySelector(".rmeta").textContent = hiddenName(it) ? "Activa el capítulo para verla" :
          [it.contacto, itemWhere(it)].filter(Boolean).join(" · ");
        row.querySelector("input").addEventListener("change", (e) => toggleDone(it.id, e.target.checked));
        row.querySelector(".mbody").addEventListener("click", () => selectItem(it, true));
        box.appendChild(row);
      });
    });
    const story = items.filter((it) => it.tipo === "mision" && it.cat === "historia");
    $("missionsInfo").textContent = (missionChap ? `Capítulo ${missionChap} · ${CHAPTERS[missionChap]}: en el mapa solo se ven sus misiones. ` : "") +
      `${story.filter((it) => done.has(it.id)).length} de ${story.length} misiones de historia hechas. ` +
      "Orden según GTABites y KeenGamer; PowerPyx difiere en algunos puntos. Marca las que vayas haciendo: se guardan en este navegador.";
  }

  // ---------- gangs view ----------
  function renderHideouts() {
    const box = $("hideouts");
    if (!box) return;
    const q = query();
    const all = items.filter((it) => it.tipo === "escondite");
    const list = all.filter((it) => (!region || it.r === region) &&
      (!q || itemText(it).includes(q) || norm(it.banda).includes(q)));
    box.innerHTML = "";
    Object.keys(GANGS).forEach((g) => {
      const inG = list.filter((it) => it.banda === g).sort((x, y) => x.nombre.localeCompare(y.nombre, "es"));
      if (!inG.length) return;
      const doneN = inG.filter((it) => done.has(it.id)).length;
      const h = document.createElement("div");
      h.className = "gang-head";
      h.innerHTML = `<h3 class="code-region"></h3><p class="gang-turf"></p>`;
      h.querySelector("h3").textContent = `${g} · ${doneN}/${inG.length}`;
      h.querySelector("p").textContent = GANGS[g];
      box.appendChild(h);
      inG.forEach((it) => {
        const row = document.createElement("div");
        row.className = "mrow" + (done.has(it.id) ? " is-done" : "");
        row.innerHTML = `<input type="checkbox" aria-label="Hecho" ${done.has(it.id) ? "checked" : ""}>
          <button class="mbody hbody"><span class="rmark" style="--c:${TYPES.escondite.color}">${GLYPH.skull}</span>
          <span><span class="rname"></span><span class="rmeta"></span>
          <span class="mtags">${it.codigo ? `<span class="mtag code">${esc(it.codigo)}</span>` : ""}${it.reportado ? '<span class="mtag">Solo reportado</span>' : ""}${interiorByAnchor[it.id] ? '<span class="mtag">Plano</span>' : ""}</span></span></button>`;
        row.querySelector(".rname").textContent = it.nombre;
        row.querySelector(".rmeta").textContent = [itemWhere(it), it.botin].filter(Boolean).join(" · ");
        row.querySelector("input").addEventListener("change", (e) => toggleDone(it.id, e.target.checked));
        row.querySelector(".mbody").addEventListener("click", () => selectItem(it, true));
        box.appendChild(row);
      });
    });
    const n = all.filter((it) => done.has(it.id)).length;
    $("hideoutsInfo").textContent = `${n} de ${all.length} escondites hechos. 26 son de las ocho bandas y 13 de «otros criminales»; ` +
      "para el logro Pest Control hace falta una operación de cada grupo. En el juego: Mapa › Robos › Operaciones ilegales.";
  }

  // ---------- progress: collectibles and 100% checklist ----------
  let collectibles = [];
  fetch("data/coleccionables.json").then((r) => r.json()).then((l) => { collectibles = l; renderProgress(); }).catch(() => {});
  function bar(n, total, meta) {
    const pct = total ? Math.min(100, Math.round((n / total) * 100)) : 0;
    const m = meta && total ? `<span class="pmeta" style="left:${Math.min(100, (meta / total) * 100)}%" title="Necesario para el 100 %"></span>` : "";
    return `<span class="pbar"><span style="width:${pct}%"></span>${m}</span>`;
  }
  function renderProgress() {
    const sum = $("progressSummary");
    if (!sum) return;
    const rows = [
      ["Misiones de historia", items.filter((it) => it.tipo === "mision" && it.cat === "historia")],
      ["Misiones opcionales y de contactos", items.filter((it) => it.tipo === "mision" && it.cat !== "historia")],
      ["Escondites de bandas", items.filter((it) => it.tipo === "escondite")],
      ["Cajas fuertes y puertas", items.filter((it) => it.tipo === "caja" || it.tipo === "puerta")],
      ["Armas únicas", items.filter((it) => it.tipo === "arma" && editionOK(it))],
      ["Secretos y easter eggs", items.filter((it) => it.tipo === "secreto")],
      ["Vehículos especiales", items.filter((it) => it.tipo === "vehiculo" && it.obt !== "restos" && editionOK(it))],
      ["Restos de coches para Wyman (Ultimate)", items.filter((it) => it.tipo === "vehiculo" && it.obt === "restos" && it.id !== "veh-wyman-taller" && editionOK(it))],
    ];
    sum.innerHTML = rows.filter(([, l]) => l.length).map(([label, l]) => {
      const n = l.filter((it) => done.has(it.id)).length;
      return `<div class="prow"><span class="pname">${esc(label)}</span><span class="pnum">${fmt(n)} / ${fmt(l.length)}</span>${bar(n, l.length)}</div>`;
    }).join("");
    if (routes.length) {
      let n = 0, t = 0;
      routes.forEach((r) => { const [a, b] = routeProgress(r); n += a; t += b; });
      const full = routes.filter((r) => { const [a, b] = routeProgress(r); return a === b; }).length;
      sum.innerHTML += `<div class="prow"><span class="pname">Pasos de los secretos de varias partes<span class="pnote">${fmt(full)} de ${fmt(routes.length)} rutas completas</span></span><span class="pnum">${fmt(n)} / ${fmt(t)}</span>${bar(n, t)}</div>`;
    }
    const box = $("progress");
    box.innerHTML = "";
    // Collectibles that are on the map count from the "Hecho" marks.
    const onMap = Object.entries(TYPES).filter(([, t]) => t.grupo === "col").map(([k, t]) => [t.label + " (en el mapa)", items.filter((it) => it.tipo === k)]);
    sum.innerHTML += onMap.filter(([, l]) => l.length).map(([label, l]) => {
      const n = l.filter((it) => done.has(it.id)).length;
      return `<div class="prow"><span class="pname">${esc(label)}</span><span class="pnum">${fmt(n)} / ${fmt(l.length)}</span>${bar(n, l.length)}</div>`;
    }).join("");
    const groupsOrder = [...new Set(collectibles.map((c) => c.grupo))];
    groupsOrder.forEach((g) => {
      const h = document.createElement("h3");
      h.className = "code-region"; h.textContent = g;
      box.appendChild(h);
      collectibles.filter((c) => c.grupo === g).forEach((c) => {
        const n = Math.min(c.total, counters[c.id] || 0);
        const row = document.createElement("div");
        row.className = "prow pcount" + (c.meta && n >= c.meta ? " ok" : "");
        row.innerHTML = `<span class="pname">${esc(c.nombre)}${c.nota ? `<span class="pnote">${esc(c.nota)}</span>` : ""}</span>
          <span class="stepper"><button aria-label="Restar uno">−</button>
          <input type="number" inputmode="numeric" min="0" max="${c.total}" value="${n}" aria-label="${esc(c.nombre)}: cuántos llevas">
          <span class="ptot">/ ${fmt(c.total)}</span><button aria-label="Sumar uno">+</button></span>
          ${bar(n, c.total, c.meta)}
          ${c.meta ? `<span class="pgoal">Para el 100 %: ${fmt(c.meta)}</span>` : ""}`;
        const input = row.querySelector("input");
        const setN = (v) => {
          const val = Math.max(0, Math.min(c.total, Math.round(Number(v) || 0)));
          counters[c.id] = val; if (!val) delete counters[c.id];
          save(); renderProgress();
        };
        const [minus, plus] = row.querySelectorAll("button");
        minus.addEventListener("click", () => setN((counters[c.id] || 0) - 1));
        plus.addEventListener("click", () => setN((counters[c.id] || 0) + 1));
        input.addEventListener("change", () => setN(input.value));
        box.appendChild(row);
      });
    });
  }

  // ---------- sync with the viewer's claude.ai account (private per person) ----------
  // Missions done, collectible counters, editions, spoiler level and interior screenshots go to
  // data/users/<id>/progreso; browser storage stays as the fallback when the store is not available.
  const sync = { doc: null, assets: null, state: "local", lastSent: null, writing: false, again: false, timer: null, settled: false, dirty: false };
  const normState = (d) => ({
    done: [...(d.done || [])].sort(), counters: d.counters || {}, shots: d.shots || {},
    ed: { ultimate: !d.ed || d.ed.ultimate !== false, reserva: !d.ed || d.ed.reserva !== false }, cap: Number(d.cap) || 0,
  });
  const progressState = () => normState({ done: [...done], counters, shots: cloudShots, ed: editions, cap: spoilerCap });
  const SYNC_TEXT = {
    local: inClaude ? "Progreso guardado en este navegador" : "Progreso guardado en este dispositivo",
    cloud: "☁ Progreso sincronizado con tu cuenta",
    saving: "☁ Guardando…",
    offline: "☁ Sin conexión: guardado en este navegador",
  };
  function setSync(state) {
    sync.state = state;
    const el = $("syncState");
    if (el) { el.textContent = SYNC_TEXT[state]; el.dataset.state = state; }
    const n = $("progressSync");
    if (n) n.textContent = state === "local"
      ? (inClaude
        ? "Tu progreso se guarda solo en este navegador. Abierto en claude.ai con tu cuenta, se sincroniza entre dispositivos."
        : "Tu progreso se guarda en este dispositivo, sin cuentas. Instala la app y haz copias de seguridad para no perderlo; con una copia puedes pasarlo a otro dispositivo.")
      : "Tu progreso (misiones hechas, contadores, edición y capturas de interiores) se guarda en tu cuenta de claude.ai y se sincroniza entre el móvil y el ordenador.";
  }
  function scheduleCloudSave() {
    if (!sync.doc) return;
    if (JSON.stringify(progressState()) === sync.lastSent) return;
    sync.dirty = true;
    clearTimeout(sync.timer);
    sync.timer = setTimeout(flushCloud, 900);
  }
  async function flushCloud() {
    sync.timer = null;
    if (!sync.doc) return;
    if (sync.writing) { sync.again = true; return; }
    const body = progressState();
    const ser = JSON.stringify(body);
    if (ser === sync.lastSent) { sync.dirty = false; return; }
    sync.writing = true; setSync("saving");
    try {
      await sync.doc.set(Object.assign({ updatedAt: Date.now() }, body));
      sync.lastSent = ser; setSync("cloud");
    } catch (e) {
      setSync(e && (e.code === "revoked" || e.code === "invalid_argument" || e.code === "not_granted") ? "local" : "offline");
      if (sync.state === "local") sync.doc = null;
    }
    sync.writing = false;
    if (sync.again) { sync.again = false; flushCloud(); return; }
    sync.dirty = !!sync.timer;
  }
  function applyRemote(d, definitive) {
    if (sync.settled && sync.dirty) return;          // our pending write wins (last writer wins)
    if (d) {
      const r = normState(d);
      if (!sync.settled) {                             // first contact: merge, never drop local marks
        r.done.forEach((id) => done.add(id));
        Object.entries(r.counters).forEach(([k, v]) => { counters[k] = Math.max(counters[k] || 0, Number(v) || 0); });
        Object.entries(r.shots).forEach(([k, ids]) => { cloudShots[k] = [...new Set([...(cloudShots[k] || []), ...ids])]; });
      } else {                                         // later changes from another device replace ours
        done.clear(); r.done.forEach((id) => done.add(id));
        counters = Object.assign({}, r.counters);
        cloudShots = JSON.parse(JSON.stringify(r.shots));
        sync.lastSent = JSON.stringify(r);
      }
      editions.ultimate = r.ed.ultimate; editions.reserva = r.ed.reserva;
      spoilerCap = r.cap;
    }
    if (definitive && !sync.settled) { sync.settled = true; scheduleCloudSave(); }
    saveLocal();
    refreshAll();
  }
  function refreshAll() {
    applyEditions(); buildEditions();
    $("spoiler").value = String(spoilerCap);
    renderMissions(); renderList(); renderCodes(); renderProgress(); renderHideouts();
    const dd = $("doneDetail");
    if (dd && currentItem) dd.checked = done.has(currentItem.id);
    if (openInterior && $("shots")) renderShots(openInterior.id || openInterior.key, $("shots"));
  }
  async function initSync() {
    if (!window.claude || typeof window.claude.use !== "function") return;
    try {
      const [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
      if (!db || !user) return;
      const uid = await user.id();
      if (!uid) return;
      sync.assets = await window.claude.use("assets");
      sync.doc = db.doc("data/users/" + uid + "/progreso");
      const t = setTimeout(() => { if (sync.state !== "cloud") setSync("offline"); }, 10000);
      sync.doc.onSnapshot((snap) => {
        if (snap.metadata.hasPendingWrites) return;
        const definitive = !snap.metadata.fromCache;
        if (definitive) { clearTimeout(t); setSync("cloud"); }
        applyRemote(snap.exists ? snap.data() : null, definitive);
      }, () => { clearTimeout(t); sync.doc = null; setSync("local"); refreshAll(); });
    } catch (e) { /* stays in this browser */ }
  }

  // ---------- backup: export / import ----------
  // Marks, counters, edition and spoiler level as one JSON file (interior screenshots are not included).
  function exportText() {
    return JSON.stringify({ app: "atlas-de-leonida", version: 1, exportedAt: new Date().toISOString(), progress: progressState() }, null, 1);
  }
  async function exportBackup() {
    const name = "atlas-leonida-progreso-" + new Date().toISOString().slice(0, 10) + ".json";
    const text = exportText();
    const msg = $("backupMsg");
    if (inClaude) {
      const dl = await window.claude.use("downloads");
      if (dl) {
        try { await dl.save({ filename: name, data: text }); msg.textContent = "Copia guardada: " + name; return; }
        catch (e) { if (e && e.code === "declined") { msg.textContent = "Descarga cancelada."; return; } }
      }
      const ta = $("backupText");
      ta.hidden = false; ta.value = text; ta.focus(); ta.select();
      msg.textContent = "Este visor no permite descargar archivos: copia este texto y guárdalo en un archivo .json.";
      return;
    }
    const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    msg.textContent = "Copia descargada: " + name;
  }
  function importBackup(text) {
    const msg = $("backupMsg");
    let d = null;
    try { d = JSON.parse(text); } catch (e) { /* handled below */ }
    if (!d || d.app !== "atlas-de-leonida" || !d.progress) { msg.textContent = "Ese archivo no es una copia del Atlas de Leonida."; return; }
    const r = normState(d.progress);
    const before = done.size;
    r.done.forEach((id) => done.add(id));
    Object.entries(r.counters).forEach(([k, v]) => { counters[k] = Math.max(counters[k] || 0, Number(v) || 0); });
    editions.ultimate = r.ed.ultimate; editions.reserva = r.ed.reserva; spoilerCap = r.cap;
    save(); refreshAll();
    msg.textContent = `Copia importada: ${fmt(done.size - before)} marcas nuevas; los contadores se quedan con el valor más alto.`;
  }
  $("exportBtn").addEventListener("click", exportBackup);
  $("importFile").addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    f.text().then(importBackup).catch(() => { $("backupMsg").textContent = "No se pudo leer el archivo."; });
    e.target.value = "";
  });

  // ---------- this device: keep the data, install as an app (own website only) ----------
  let installEvent = null;
  if (!inClaude) {
    window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvent = e; $("installBtn").hidden = false; });
    window.addEventListener("appinstalled", () => { $("installBtn").hidden = true; $("installHint").textContent = "App instalada."; });
  }
  async function initDevice() {
    if (inClaude) return;
    $("installBox").hidden = false;
    const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    $("installHint").textContent = standalone ? "Estás usando la app instalada."
      : ios ? "En iPhone o iPad: botón Compartir › «Añadir a pantalla de inicio». Así Safari no borra tu avance si pasas una semana sin abrirla."
      : "Instálala para abrirla como una app, también sin conexión (las zonas del mapa que ya hayas visto).";
    $("installBtn").addEventListener("click", async () => {
      if (!installEvent) return;
      installEvent.prompt();
      try { await installEvent.userChoice; } catch (e) { /* dismissed */ }
      installEvent = null; $("installBtn").hidden = true;
    });
    try {
      if (navigator.storage && navigator.storage.persist) {
        const ok = (await navigator.storage.persisted()) || (await navigator.storage.persist());
        $("persistState").textContent = ok ? "Almacenamiento protegido: el navegador no borrará tus datos aunque falte espacio."
          : "El navegador podría borrar los datos si falta espacio: instala la app y guarda copias.";
      }
    } catch (e) { /* not supported */ }
    if ("serviceWorker" in navigator && window.top === window.self && location.protocol !== "file:") {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
  }
  initDevice();

  // ---------- theme: Claro / Neón ----------
  const darkMQ = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  const isNeon = () => {
    const t = document.documentElement.getAttribute("data-theme");
    return t === "neon" || t === "dark" || (!t && !!(darkMQ && darkMQ.matches));
  };
  function syncThemeButton() {
    const neon = isNeon();
    $("themeBtn").setAttribute("aria-pressed", String(neon));
    $("themeLabel").textContent = neon ? "Neón" : "Claro";
    $("themeBtn").title = neon ? "Cambiar al tema claro" : "Cambiar al tema neón";
  }
  $("themeBtn").addEventListener("click", () => {
    const next = isNeon() ? "light" : "neon";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("atlas.theme", next); } catch (e) { /* private mode */ }
    syncThemeButton();
  });
  if (darkMQ && darkMQ.addEventListener) darkMQ.addEventListener("change", syncThemeButton);
  syncThemeButton();

  // ---------- tabs + sheet ----------
  let currentTab = "capas";
  const TABS = ["capas", "codigos", "bandas", "misiones", "progreso", "lista"];
  function showTab(name) {
    currentTab = name;
    TABS.forEach((t) => {
      $("tab-" + t).setAttribute("aria-selected", String(t === name));
      $("pane-" + t).hidden = t !== name;
    });
  }
  // Fade the tab strip's right edge while more tabs are hidden to the right.
  const tabsEl = document.querySelector(".tabs");
  const syncTabsFade = () => {
    tabsEl.classList.toggle("overflow", tabsEl.scrollWidth > tabsEl.clientWidth + 2);
    tabsEl.classList.toggle("at-end", tabsEl.scrollLeft + tabsEl.clientWidth >= tabsEl.scrollWidth - 4);
  };
  tabsEl.addEventListener("scroll", syncTabsFade, { passive: true });
  window.addEventListener("resize", syncTabsFade);
  syncTabsFade();
  TABS.forEach((t) => $("tab-" + t).addEventListener("click", () => {
    $("tab-" + t).scrollIntoView({ block: "nearest", inline: "nearest" });
    showTab(t);
    if ($("panel").dataset.sheet === "peek") $("panel").dataset.sheet = "half";
  }));
  const order = ["peek", "half", "full"];
  if (prefs.sheet && order.includes(prefs.sheet)) $("panel").dataset.sheet = prefs.sheet;
  $("sheetHandle").addEventListener("click", () => {
    const p = $("panel");
    p.dataset.sheet = order[(order.indexOf(p.dataset.sheet) + 1) % order.length];
    save();
  });

  // ---------- detail ----------
  let currentItem = null;
  function ring(ll) {
    if (selectedRing) map.removeLayer(selectedRing);
    selectedRing = L.circleMarker(ll, { renderer, radius: 18, color: "#d93d72", weight: 3, fill: false, interactive: false }).addTo(map);
  }
  function unring() { if (selectedRing) { map.removeLayer(selectedRing); selectedRing = null; } }
  function showDetail(html) {
    $("detail").innerHTML = `<button class="closebtn" id="closeDetail" aria-label="Cerrar ficha">×</button>` + html;
    $("detail").hidden = false;
    $("detail").scrollTop = 0;
    $("closeDetail").addEventListener("click", closeDetail);
  }
  function dl(rows) {
    return `<dl>${rows.filter((r) => r[1]).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>`;
  }
  function selectPlace(p, fly) {
    currentItem = null;
    const cat = CATS[p.c];
    const ll = toLatLng(p.x, p.y);
    ring(ll);
    if (fly) map.flyTo(ll, Math.max(map.getZoom(), 4), { duration: 0.6 });
    const badges = [];
    if (p.e) badges.push('<span class="badge in">Con interior</span>');
    (p.f || []).forEach((f) => badges.push(`<span class="badge">${esc(FLAGS[f] || f)}</span>`));
    if (p.rGuess) badges.push('<span class="badge">Región deducida por posición</span>');
    showDetail(`
      <div class="kicker">${catBadge(p.c, "dot dot-glyph dot-round")}${esc(cat.label)}</div>
      <h3>${esc(placeTitle(p))}</h3>
      <p class="where">${esc(placeWhere(p))}</p>
      ${badges.length ? `<div class="badges">${badges.join("")}</div>` : ""}
      ${dl([
        ["Región", esc(REGIONS[p.r] || "—")],
        ["Posición", `<span class="mono">x ${fmt(Math.round(p.x))} · y ${fmt(Math.round(p.y))} m</span>`],
        ["Contacto", p.contacto ? esc(p.contacto.map((c) => c[0].toUpperCase() + c.slice(1)).join(", ")) : ""],
        ["Inspirado en", p.real ? esc(p.real) : ""],
      ])}
      ${p.e ? `<button class="chip chip-int" id="openPlaceInt">⌂ Interior: tus capturas</button>` : ""}
      <p class="src">Fuente: gtadb.org, lugar ${esc(p.id)} (CC BY 4.0). Posición aproximada.</p>`);
    const b = $("openPlaceInt");
    if (b) b.addEventListener("click", () => showInterior(null, "place-" + p.id, placeTitle(p)));
  }
  // Weapon ratings (0-10 as in the in-game shop): a meter per stat, the class average as a tick.
  const STAT_NAMES = ["Daño", "Precisión", "Manejo", "Alcance"];
  const MELEE = /^(Bate|Cuchillo)/;
  const dec = (v) => v.toLocaleString("es", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  function statsHTML(it) {
    if (!weaponStats) return "";
    const w = weaponStats.armas[it.id];
    if (!w) {
      const why = MELEE.test(it.base || "") ? "Arma cuerpo a cuerpo: el juego no le da estadísticas de disparo."
        : "No hay estadísticas publicadas de este modelo.";
      return `<h4>Estadísticas</h4><p class="para wnote">${why}</p>`;
    }
    const m = weaponStats.modelos[w.m];
    const vals = w.v || (m ? [m.d, m.a, m.h, m.r] : null);
    if (!vals) return "";
    const avg = m && weaponStats.medias[m.cls];
    const link = (k, label) => sources[k] ? `<a href="${esc(sources[k].u)}" target="_blank" rel="noopener">${esc(label)}</a>` : esc(label);
    const rows = vals.map((v, i) => {
      const tip = `${STAT_NAMES[i]}: ${dec(v)} de 10` + (avg ? ` · media de ${m.cls.toLowerCase()}: ${dec(avg[i])}` : "");
      return `<div class="wrow" title="${esc(tip)}"><span class="wname">${STAT_NAMES[i]}</span>` +
        `<span class="wbar" aria-hidden="true"><i style="width:${v * 10}%"></i>${avg ? `<b style="left:${avg[i] * 10}%"></b>` : ""}</span>` +
        `<span class="wval">${dec(v)}</span></div>`;
    }).join("");
    const specs = m ? [m.mag ? "Cargador de " + m.mag : "", m.fire, m.cal, m.brand].filter(Boolean) : [];
    const list = (arr) => arr.map((v, i) => STAT_NAMES[i].toLowerCase() + " " + dec(v)).join(" · ");
    const baseVals = m ? [m.d, m.a, m.h, m.r] : null;
    const origin = w.v
      ? `Valores de esta arma según ${w.vs === "s4g" ? link(weaponStats.fuentes.variantes, "Space4Games") : link(weaponStats.fuentes.gtabase, "GTABase")}.` +
        (w.alt ? ` GTABase da otras cifras: ${list(w.alt)}.` : "") +
        (baseVals && baseVals.join() !== w.v.join() ? ` Modelo base (${esc(w.m)}): ${list(baseVals)}.` : "")
      : `Valores del modelo base ${esc(w.m)} según ${link(weaponStats.fuentes.modelos, "playday.one")}; esta arma puede llevar accesorios que los cambien un poco.`;
    return `<h4>Estadísticas <span class="wscale">de 0 a 10</span></h4>
      <div class="wstats" role="list" aria-label="Estadísticas de 0 a 10">${rows}</div>
      ${avg ? `<p class="wlegend"><span class="wtick" aria-hidden="true"></span>media de ${esc(m.cls.toLowerCase())}</p>` : ""}
      ${specs.length ? `<p class="wspecs">${specs.map((x) => `<span>${esc(x)}</span>`).join("")}</p>` : ""}
      <p class="wnote">${origin}${w.n ? " " + esc(w.n) : ""}</p>`;
  }
  // ---------- multi-part routes ----------
  // A step with "grupo" counts through its sub-steps; the others count once.
  function routeUnits(r) {
    const out = [];
    r.pasos.forEach((s) => { if (s.pasos) out.push(...s.pasos); else out.push(s); });
    return out;
  }
  function routeProgress(r) {
    const u = routeUnits(r);
    return [u.filter((s) => done.has(s.id)).length, u.length];
  }
  // What the route bar walks through: every step and sub-step, in order.
  function routeStops(r) {
    const out = [];
    r.pasos.forEach((s) => { out.push(s); if (s.pasos) out.push(...s.pasos); });
    return out;
  }
  const stopLabel = (s) => s.parent ? s.parent.n + (s.parent.grupo === "fijo" ? "." : "") + s.n : s.n;
  const PREC_STEP = { punto: "Punto exacto", edificio: "Edificio exacto", aprox: "Posición aproximada", zona: "Posición por zona" };
  function stepWhere(s) {
    if (s.x != null) return PREC_STEP[s.prec] || "En el mapa";
    return s.zona ? s.zona + " · sin punto exacto" : "";
  }
  function stepRow(s) {
    const where = stepWhere(s);
    const onMap = s.x != null || (s.pasos && s.pasos.some((x) => x.x != null));
    const num = onMap
      ? `<button class="step-n" data-go="${esc(s.id)}" title="Ver en el mapa" aria-label="Paso ${esc(stopLabel(s))}: ver en el mapa">${esc(s.n)}</button>`
      : `<span class="step-n off" aria-hidden="true">${esc(s.n)}</span>`;
    const subs = s.pasos ? s.pasos.filter((x) => done.has(x.id)).length : 0;
    return `<li class="step${s.parent ? " sub" : ""}${done.has(s.id) ? " done" : ""}" data-step="${esc(s.id)}">${num}
      <div class="step-main">
        <label class="step-title"><input type="checkbox" data-step-done="${esc(s.id)}"${done.has(s.id) ? " checked" : ""}${s.pasos ? " disabled" : ""}>
          <span>${esc(s.t)}${s.etq ? ` <span class="step-etq" title="Letras de la pared">${esc(s.etq)}</span>` : ""}${s.opcional ? ' <span class="step-tag">opcional</span>' : ""}</span></label>
        ${where ? `<span class="step-where">${esc(where)}</span>` : ""}
        ${s.d ? `<p class="step-d">${esc(s.d)}</p>` : ""}
        ${s.cuando ? `<p class="step-meta"><b>Cuándo</b> ${esc(s.cuando)}</p>` : ""}
        ${s.opciones ? `<ul class="step-opts">${s.opciones.map((o) => `<li><b>${esc(o.t)}.</b> ${esc(o.d)}</li>`).join("")}</ul>` : ""}
        ${s.obtienes ? `<p class="step-meta step-get"><b>Consigues</b> ${esc(s.obtienes)}</p>` : ""}
        ${s.ojo ? `<p class="step-warn">${esc(s.ojo)}</p>` : ""}
        ${s.sp ? `<div class="step-sp"><button type="button" class="sp-btn" aria-expanded="false">Spoiler · mostrar</button><p class="sp-txt">${esc(s.sp)}</p></div>` : ""}
        ${s.pasos ?`<p class="step-meta"><b>${s.grupo === "fijo" ? "En este orden" : "En cualquier orden"}</b> <span data-group-count="${esc(s.id)}">${subs}/${s.pasos.length}</span></p>
          <ol class="steps substeps">${s.pasos.map(stepRow).join("")}</ol>` : ""}
      </div></li>`;
  }
  function routeHTML(r) {
    const [n, total] = routeProgress(r);
    const pinned = routeStops(r).some((s) => s.x != null);
    const on = !!routeView && routeView.route === r;
    let lastPart = null;
    const rows = r.pasos.map((s) => {
      let head = "";
      if (s.parte && s.parte !== lastPart) { lastPart = s.parte; head = `<li class="step-part">${esc(s.parte)}</li>`; }
      return head + stepRow(s);
    }).join("");
    const link = (k) => sources[k] ? `<a href="${esc(sources[k].u)}" target="_blank" rel="noopener">${esc(sources[k].n)}</a>` : esc(k);
    const spoilers = routeStops(r).some((s) => s.sp);
    const seg = (k, label) => `<button type="button" data-rd="${k}" aria-pressed="${routeDetail === k}">${label}</button>`;
    return `<section class="route ${routeDetail}${routeSpoil ? " spoil-on" : ""}" id="routeBox" aria-label="Ruta paso a paso">
      <div class="route-head"><h4>Ruta en ${r.pasos.length} pasos</h4><span class="route-count" id="routeCount">${n}/${total}</span></div>
      <div class="route-bar" aria-hidden="true"><i id="routeFill" style="width:${total ? Math.round(100 * n / total) : 0}%"></i></div>
      <div class="route-ctl">
        <div class="seg" role="group" aria-label="Nivel de detalle">${seg("brief", "Resumen")}${seg("full", "Paso a paso")}</div>
        ${spoilers ? `<button type="button" class="chip chip-sp" id="routeSpoil" aria-pressed="${routeSpoil}">${routeSpoil ? "Ocultar spoilers" : "Mostrar spoilers"}</button>` : ""}
      </div>
      ${r.guia ? `<p class="para route-guide">${esc(r.guia)}</p>` : ""}
      ${r.resumen ? `<p class="para route-sum${r.guia ? "" : " always"}">${esc(r.resumen)}</p>` : ""}
      ${r.antes && r.antes.length ? `<ul class="route-req">${r.antes.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>` : ""}
      ${pinned ? `<button class="chip chip-route" id="showRoute" aria-pressed="${on}">${on ? "Quitar la ruta del mapa" : "Ver la ruta en el mapa"}</button>` : ""}
      <ol class="steps">${rows}</ol>
      ${r.recompensa ? `<p class="step-meta route-prize"><b>Recompensa</b> ${esc(r.recompensa)}</p>` : ""}
      ${r.aviso ? `<p class="para warnbox">${esc(r.aviso)}</p>` : ""}
      ${r.fuentes && r.fuentes.length ? `<p class="src">Ruta según ${r.fuentes.map(link).join(" · ")}</p>` : ""}
    </section>`;
  }
  function bindRoute(r) {
    const box = $("detail");
    const sb = $("showRoute");
    if (sb) sb.addEventListener("click", () => { if (routeView && routeView.route === r) hideRoute(); else showRoute(r); });
    box.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => {
      if (!routeView || routeView.route !== r) showRoute(r, b.dataset.go); else focusStop(b.dataset.go, true);
    }));
    box.querySelectorAll("[data-step-done]").forEach((cb) => cb.addEventListener("change", () => toggleStep(r, cb.dataset.stepDone, cb.checked)));
    const sec = $("routeBox");
    box.querySelectorAll("[data-rd]").forEach((b) => b.addEventListener("click", () => {
      routeDetail = b.dataset.rd;
      sec.classList.toggle("brief", routeDetail === "brief");
      sec.classList.toggle("full", routeDetail === "full");
      box.querySelectorAll("[data-rd]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      saveLocal();
    }));
    const sp = $("routeSpoil");
    if (sp) sp.addEventListener("click", () => {
      routeSpoil = !routeSpoil;
      sec.classList.toggle("spoil-on", routeSpoil);
      sp.setAttribute("aria-pressed", String(routeSpoil));
      sp.textContent = routeSpoil ? "Ocultar spoilers" : "Mostrar spoilers";
      saveLocal();
    });
    box.querySelectorAll(".sp-btn").forEach((b) => b.addEventListener("click", () => {
      const open = b.parentElement.classList.toggle("open");
      b.setAttribute("aria-expanded", String(open));
      b.textContent = open ? "Spoiler · ocultar" : "Spoiler · mostrar";
    }));
  }
  function toggleStep(r, id, on) {
    if (on) done.add(id); else done.delete(id);
    // A group is done when all of its sub-steps are; the route's own item, when every step is.
    r.pasos.forEach((s) => {
      if (!s.pasos) return;
      if (s.pasos.every((x) => done.has(x.id))) done.add(s.id); else done.delete(s.id);
    });
    const [n, total] = routeProgress(r);
    if (n === total) done.add(r.ancla); else done.delete(r.ancla);
    save();
    refreshRouteMarks(r);
    renderProgress();
    if (currentTab === "lista") renderList();
  }
  function refreshRouteMarks(r) {
    const box = $("detail");
    const q = (attr, id) => box.querySelector(`[${attr}="${CSS.escape(id)}"]`);
    routeStops(r).forEach((s) => {
      const li = q("data-step", s.id);
      if (li) li.classList.toggle("done", done.has(s.id));
      const cb = q("data-step-done", s.id);
      if (cb) cb.checked = done.has(s.id);
      const gc = q("data-group-count", s.id);
      if (gc) gc.textContent = s.pasos.filter((x) => done.has(x.id)).length + "/" + s.pasos.length;
    });
    const [n, total] = routeProgress(r);
    const c = $("routeCount"); if (c) c.textContent = n + "/" + total;
    const f = $("routeFill"); if (f) f.style.width = (total ? Math.round(100 * n / total) : 0) + "%";
    const dd = $("doneDetail"); if (dd) dd.checked = done.has(r.ancla);
    if (routeView && routeView.route === r) routeView.pins.forEach(([s, m]) => {
      const el = m.getElement();
      if (el && el.firstChild) el.firstChild.classList.toggle("done", done.has(s.id));
    });
  }
  // On the map: numbered pins, a dashed line through the ordered steps, the rest of the map dimmed.
  map.createPane("routeLines").style.zIndex = 640;
  map.createPane("routePins").style.zIndex = 660;
  const routeLineRenderer = L.svg({ pane: "routeLines" });
  const routeLL = (s) => toLatLng(s.x, s.y);
  function routePadding() {
    const wide = matchMedia("(min-width: 761px) and (orientation: landscape), (min-width: 1101px)").matches;
    const det = $("detail");
    if (wide) return { paddingTopLeft: [$("panel").offsetWidth + 40, 80], paddingBottomRight: [det.hidden ? 50 : det.offsetWidth + 40, 50] };
    // Phone with a route on: folded sheet (~124 px) plus the shortened card (32 % of the height).
    const bottom = document.body.classList.contains("route-on") && !det.hidden ? 160 + innerHeight * 0.32 : Math.min(innerHeight * 0.6, $("panel").offsetHeight + 30);
    return { paddingTopLeft: [30, 90], paddingBottomRight: [30, bottom] };
  }
  // Centre a point in the part of the map that the panel and the card leave free.
  function flyToVisible(ll, z) {
    const pad = routePadding();
    const size = map.getSize();
    const cx = (pad.paddingTopLeft[0] + size.x - pad.paddingBottomRight[0]) / 2;
    const cy = (pad.paddingTopLeft[1] + size.y - pad.paddingBottomRight[1]) / 2;
    const target = map.unproject(map.project(ll, z).add([size.x / 2 - cx, size.y / 2 - cy]), z);
    map.flyTo(target, z, { duration: 0.6 });
  }
  function fitStops(stops) {
    const lls = stops.filter((s) => s.x != null).map((s) => (routeView && routeView.pos[s.id]) || routeLL(s));
    if (!lls.length) return;
    if (lls.length === 1) { flyToVisible(lls[0], Math.max(map.getZoom(), 3.5)); return; }
    map.flyToBounds(L.latLngBounds(lls), Object.assign({ maxZoom: 4, duration: 0.7 }, routePadding()));
  }
  const narrow = () => !matchMedia("(min-width: 761px) and (orientation: landscape), (min-width: 1101px)").matches;
  function showRoute(r, focusId) {
    hideRoute();
    const layer = L.layerGroup().addTo(map);
    // Steps a few metres apart (a door and the safe behind it) are nudged onto a small ring so both pins show.
    const pos = {};
    const taken = [];
    routeStops(r).forEach((s) => {
      if (s.x == null) return;
      let x = s.x, y = s.y;
      const near = taken.filter(([tx, ty]) => Math.hypot(tx - x, ty - y) < 70).length;
      if (near) { const a = near * 2.1; x += 90 * Math.cos(a); y += 90 * Math.sin(a); }
      taken.push([s.x, s.y]);
      pos[s.id] = toLatLng(x, y);
    });
    const line = [];
    r.pasos.forEach((s) => {
      if (s.x != null) line.push(pos[s.id]);
      if (s.pasos && s.grupo === "fijo") s.pasos.forEach((x) => { if (x.x != null) line.push(pos[x.id]); });
    });
    if (line.length > 1) {
      L.polyline(line, { renderer: routeLineRenderer, className: "route-line", weight: 3, dashArray: "2 9", lineCap: "round", interactive: false }).addTo(layer);
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1], b = line[i];
        const dx = b.lng - a.lng, dy = b.lat - a.lat;
        if (Math.hypot(dx, dy) < 4) continue;   // shorter than ~130 m: no room for an arrow
        const ang = Math.atan2(-dy, dx) * 180 / Math.PI;
        L.marker(L.latLng((a.lat + b.lat) / 2, (a.lng + b.lng) / 2), {
          pane: "routeLines", interactive: false, keyboard: false,
          icon: L.divIcon({ className: "route-arrow-wrap", html: `<span class="route-arrow" style="transform:rotate(${ang.toFixed(1)}deg)"></span>`, iconSize: [16, 16], iconAnchor: [8, 8] }),
        }).addTo(layer);
      }
    }
    const pins = [];
    routeStops(r).forEach((s) => {
      if (s.x == null) return;
      const sub = !!s.parent;
      const cls = ["rpin", sub ? "sub" : "", sub && s.parent.grupo === "libre" ? "free" : "", done.has(s.id) ? "done" : ""].join(" ");
      const m = L.marker(pos[s.id], {
        pane: "routePins", keyboard: false, riseOnHover: true,
        icon: L.divIcon({ className: "rpin-wrap", html: `<span class="${cls}">${esc(s.n)}</span>`, iconSize: sub ? [22, 22] : [30, 30], iconAnchor: sub ? [11, 11] : [15, 15] }),
      });
      m.bindTooltip(`${esc(stopLabel(s))} · ${esc(s.t)}`, { className: "pin-tip", direction: "top", offset: [0, sub ? -10 : -14] });
      m.on("click", () => focusStop(s.id, false));
      m.addTo(layer);
      pins.push([s, m]);
    });
    // On a phone the bottom sheet folds down while the route is on, so the map has room.
    const sheet = $("panel").dataset.sheet;
    if (narrow() && sheet !== "peek") $("panel").dataset.sheet = "peek";
    routeView = { route: r, layer, pins, pos, stops: routeStops(r), idx: -1, sheet };
    map.getContainer().classList.add("route-on");
    document.body.classList.add("route-on");
    $("routeName").textContent = r.nombre;
    $("routeStep").textContent = `${r.pasos.length} pasos · ‹ › para recorrerlos`;
    $("routeBar").hidden = false;
    const sb = $("showRoute");
    if (sb) { sb.textContent = "Quitar la ruta del mapa"; sb.setAttribute("aria-pressed", "true"); }
    if (focusId) focusStop(focusId, true); else fitStops(routeView.stops);
  }
  function focusStop(id, fly) {
    if (!routeView) return;
    const i = routeView.stops.findIndex((s) => s.id === id);
    if (i < 0) return;
    routeView.idx = i;
    const s = routeView.stops[i];
    routeView.pins.forEach(([p, m]) => {
      const el = m.getElement();
      if (el && el.firstChild) el.firstChild.classList.toggle("active", p === s || p.parent === s);
    });
    if (fly) {
      if (s.x != null) flyToVisible(routeView.pos[s.id], Math.max(map.getZoom(), 3.5));
      else if (s.pasos) fitStops(s.pasos);
    }
    const where = stepWhere(s) || (s.pasos ? "" : "Sin lugar fijo");
    $("routeStep").textContent = `${routeView.idx + 1}/${routeView.stops.length} · ${stopLabel(s)}. ${s.t}` + (where ? ` · ${where}` : "");
    const box = $("detail");
    box.querySelectorAll(".step.active").forEach((li) => li.classList.remove("active"));
    const li = box.querySelector(`[data-step="${CSS.escape(id)}"]`);
    if (li) { li.classList.add("active"); li.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  }
  function hideRoute() {
    if (!routeView) return;
    map.removeLayer(routeView.layer);
    if (narrow() && routeView.sheet && $("panel").dataset.sheet === "peek") $("panel").dataset.sheet = routeView.sheet;
    routeView = null;
    map.getContainer().classList.remove("route-on");
    document.body.classList.remove("route-on");
    $("routeBar").hidden = true;
    const sb = $("showRoute");
    if (sb) { sb.textContent = "Ver la ruta en el mapa"; sb.setAttribute("aria-pressed", "false"); }
    $("detail").querySelectorAll(".step.active").forEach((li) => li.classList.remove("active"));
  }
  const stepBy = (d) => { if (routeView) focusStop(routeView.stops[Math.max(0, Math.min(routeView.stops.length - 1, routeView.idx + d))].id, true); };
  $("routePrev").addEventListener("click", () => stepBy(-1));
  $("routeNext").addEventListener("click", () => stepBy(1));
  $("routeClose").addEventListener("click", hideRoute);

  function selectItem(it, fly) {
    const owner = routeOfItem[it.id];
    if (owner && owner.ancla !== it.id && itemsById[owner.ancla]) return selectItem(itemsById[owner.ancla], fly);
    const route = routeByAnchor[it.id];
    if (routeView && routeView.route !== route) hideRoute();
    const t = TYPES[it.tipo];
    if (it.x != null) {
      const ll = toLatLng(it.x, it.y);
      ring(ll);
      if (fly) map.flyTo(ll, Math.max(map.getZoom(), 4), { duration: 0.6 });
    }
    currentItem = it;
    const trust = TRUST[it.fiabilidad] || TRUST.una_fuente;
    const isCode = it.tipo === "caja" || it.tipo === "puerta";
    const code = !isCode ? "" : it.codigo
      ? `<div class="codebox"><span class="code-digits big">${esc(it.codigo)}</span><button class="chip" id="copyCode">Copiar</button></div>`
      : `<div class="codebox"><span class="code-digits big none">${it.aleatorio ? "Código aleatorio" : "Sin código fijo"}</span></div>`;
    // Related items folded into a route point at the route's own item.
    const rel = [...new Set((it.rel || []).map((id) => (routeOfItem[id] && routeOfItem[id].ancla !== id) ? routeOfItem[id].ancla : id))]
      .filter((id) => id !== it.id).map((id) => itemsById[id]).filter(Boolean);
    const srcs = (it.fuentes || []).map((k) => sources[k] ? `<a href="${esc(sources[k].u)}" target="_blank" rel="noopener">${esc(sources[k].n)}</a>` : esc(k));
    showDetail(`
      <div class="kicker"><span class="dot dot-glyph" style="--c:${t.color}">${GLYPH[t.glyph]}</span>${esc(it.tipo === "mision" ? (MCAT[it.cat] || t.one) + (it.n ? " · nº " + it.n : "") : it.sub || t.one)}</div>
      <h3>${esc(itemName(it))}</h3>
      <p class="where">${esc(itemWhere(it) || (it.zonaCap ? "Zona del capítulo: " + it.zonaCap + " (sin lugar exacto)" : "Sin ubicación fija en el mapa"))}</p>
      ${it.foto ? `<figure class="vphoto"><a href="${esc(it.foto.p)}" target="_blank" rel="noopener"><img src="${esc(it.foto.u)}" alt="${esc(itemName(it))}" loading="lazy" decoding="async"></a><figcaption>Foto: <a href="${esc(it.foto.p)}" target="_blank" rel="noopener">${esc(it.foto.f || "GTA6 GPS")}</a>${it.foto.t === "modelo" ? " · mismo modelo, la pintura puede ser otra" : it.foto.t === "ejemplo" ? " · foto de ejemplo, no de este sitio" : ""}</figcaption></figure>` : ""}
      <label class="donebox"><input type="checkbox" id="doneDetail" ${done.has(it.id) ? "checked" : ""}> Hecho</label>
      ${code}
      <div class="badges"><span class="trust trust-${trust[1]}">${esc(trust[0])}</span>${it.edicion ? `<span class="badge ue">${esc(EDITION[it.edicion])}</span>` : ""}${it.capitulo ? `<span class="badge">Capítulo ${it.capitulo}</span>` : ""}${it.perdible ? '<span class="badge warn">Perdible</span>' : ""}</div>
      ${it.pista ? `<h4>Dónde está la pista</h4><p class="para">${esc(it.pista)}</p>` : ""}
      ${route ? routeHTML(route) : ""}
      ${it.como && !hiddenName(it) && !route ?`<h4>${it.tipo === "secreto" ? "Cómo verlo" : it.tipo === "arma" ? "Cómo conseguirla" : (it.tipo === "vehiculo" || it.tipo === "vehzona") ? "Dónde está y cómo conseguirlo" : it.tipo === "mision" ? "Notas" : "Qué es y dónde"}</h4><p class="para">${esc(it.como)}</p>` : ""}
      ${it.tipo === "arma" ? statsHTML(it) : ""}
      ${it.aviso ? `<p class="para warnbox">${esc(it.aviso)}</p>` : ""}
      ${it.conflicto ? `<p class="para warnbox">${esc(it.conflicto)}</p>` : ""}
      ${dl([
        ["Tipo", it.base && (it.tipo === "arma" || it.tipo === "vehiculo" || it.tipo === "vehzona") ? esc(it.base) : ""],
        ["Se obtiene", it.obt ? esc(OBT[it.obt] || it.obt) : ""],
        ["Precio", it.precio ? `<span class="mono">${fmt(it.precio)} $</span>` : ""],
        ["Registro", it.registro ? `<span class="mono">${fmt(it.registro)} $</span>` : ""],
        ["Localizador", it.tipo === "vehiculo" && it.localizador != null ? (it.localizador ? "Sí: la policía lo puede rastrear" : "No lleva") : ""],
        ["Requisito", it.requisito ? esc(it.requisito) : ""],
        ["Cuándo", it.cuando ? esc(it.cuando) : ""],
        ["Recompensa", it.recompensa ? esc(it.recompensa) : ""],
        ["Referencia", it.referencia ? esc(it.referencia) : ""],
        ["Contenido", it.contenido ? esc(it.contenido) : ""],
        ["Personaje", it.personaje ? esc(it.personaje) : ""],
        ["Contacto", it.contacto ? esc(it.contacto) : ""],
        ["Capítulo", it.tipo === "mision" && it.capitulo ? esc(it.capitulo + " · " + CHAPTERS[it.capitulo]) : ""],
        ["Acceso", it.acceso ? esc(it.acceso) : ""],
        ["Nota", it.nota ? esc(it.nota) : ""],
        ["Cerca de", it.cerca ? esc(it.cerca) : ""],
        ["Posición", it.prec ? esc(PREC[it.prec]) + (it.x != null ? `<br><span class="mono">x ${fmt(Math.round(it.x))} · y ${fmt(Math.round(it.y))} m</span>` : "") : "Sin ubicación fija"],
      ])}
      ${interiorByAnchor[it.id] ? `<button class="chip chip-int" id="openInt">⌂ Ver plano interior</button>` : ""}
      ${rel.length ? `<h4>Relacionado</h4><div class="rel">${rel.map((r) => `<button class="chip" data-rel="${esc(r.id)}">${esc(itemName(r))}</button>`).join("")}</div>` : ""}
      <p class="src">Fuentes: ${srcs.join(" · ") || "—"}</p>`);
    const cb = $("copyCode");
    if (cb) cb.addEventListener("click", () => {
      const done = () => { cb.textContent = "Copiado"; setTimeout(() => { cb.textContent = "Copiar"; }, 1500); };
      try { navigator.clipboard.writeText(it.codigo).then(done, () => selectText(cb.previousElementSibling)); }
      catch (e) { selectText(cb.previousElementSibling); }
    });
    $("detail").querySelectorAll("[data-rel]").forEach((b) => b.addEventListener("click", () => selectItem(itemsById[b.dataset.rel], true)));
    $("doneDetail").addEventListener("change", (e) => toggleDone(it.id, e.target.checked));
    if (route) bindRoute(route);
    const oi = $("openInt");
    if (oi) oi.addEventListener("click", () => showInterior(interiorByAnchor[it.id]));
    const ph = $("detail").querySelector(".vphoto img");
    if (ph) ph.addEventListener("error", () => {
      const fig = ph.closest(".vphoto");
      fig.innerHTML = `<a class="chip" href="${esc(it.foto.p)}" target="_blank" rel="noopener">Ver la foto en ${esc(it.foto.f || "GTA6 GPS")} ↗</a>`;
    });
  }
  function selectText(el) { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
  function closeDetail() {
    hideRoute();
    currentItem = null;
    $("detail").hidden = true;
    if (selectedRing) { map.removeLayer(selectedRing); selectedRing = null; }
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("detail").hidden) closeDetail(); });

  // ---------- interiors ----------
  // Schematic plans (our own drawings from the guides' descriptions) plus the viewer's own screenshots.
  const PT = {
    caja: ["#d93d72", "Caja fuerte"], pista: ["#f59e0b", "Pista o código"], arma: ["#b91c1c", "Arma"],
    pc: ["#0891b2", "Ordenador"], puerta: ["#0f8c8c", "Puerta con código"], entrada: ["#16a34a", "Entrada"],
  };
  let interiors = [];
  const interiorByAnchor = {};
  const interiorLayer = L.layerGroup();
  const overlayLayer = L.layerGroup();
  let openInterior = null;
  let floorIdx = 0;

  function planSVG(floor, compact) {
    const rooms = floor.salas.map((s) => `<g><rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="1.2" class="room"/>
      ${compact ? "" : `<text x="${s.x + 1.6}" y="${s.y + 4.2}" class="room-t">${esc(s.n)}</text>`}</g>`).join("");
    const pts = floor.puntos.map((p, i) => {
      const c = (PT[p.t] || PT.pista)[0];
      return `<g class="pt" data-i="${i}"${p.item ? ` data-item="${esc(p.item)}"` : ""} tabindex="${compact ? -1 : 0}" role="${p.item ? "button" : "img"}" aria-label="${esc(p.l)}">
        <circle cx="${p.x}" cy="${p.y}" r="${compact ? 2.6 : 2.4}" fill="${c}" stroke="#fff" stroke-width=".7"/>
        ${compact ? "" : `<text x="${p.x}" y="${p.y + 1}" class="pt-n">${i + 1}</text>`}</g>`;
    }).join("");
    return `<svg viewBox="0 0 100 66" xmlns="http://www.w3.org/2000/svg" class="plan${compact ? " plan-mini" : ""}">
      <rect x="0" y="0" width="100" height="66" class="plan-bg"/>${rooms}${pts}</svg>`;
  }

  function buildInteriors(list) {
    interiors = list;
    list.forEach((inn) => {
      const it = itemsById[inn.ancla];
      if (!it) return;
      inn.item = it;
      [inn.ancla, ...(inn.tambien || [])].forEach((id) => { if (itemsById[id]) interiorByAnchor[id] = inn; });
      if (it.x == null) return;
      const ll = toLatLng(it.x, it.y);
      const m = L.marker(ll, {
        icon: L.divIcon({ className: "pin-wrap", html: '<div class="pin-int" title="Plano interior">⌂</div>', iconSize: [22, 22], iconAnchor: [-6, 26] }),
        keyboard: true, zIndexOffset: -100,
      });
      m.bindTooltip("Interior: " + inn.nombre, { className: "pin-tip", direction: "top" });
      m.on("click", () => showInterior(inn));
      interiorLayer.addLayer(m);
      if (it.prec === "edificio" && inn.encima !== false) {
        const halfX = 30, halfY = 20;
        const b = L.latLngBounds(toLatLng(it.x - halfX, it.y - halfY), toLatLng(it.x + halfX, it.y + halfY));
        const svg = new DOMParser().parseFromString(planSVG(inn.plantas[0], true), "image/svg+xml").documentElement;
        const ov = L.svgOverlay(svg, b, { interactive: true, className: "plan-overlay" });
        ov.on("click", () => showInterior(inn));
        overlayLayer.addLayer(ov);
      }
    });
    syncInteriorLayers();
  }
  function syncInteriorLayers() {
    const z = map.getZoom();
    const want = z >= 4;
    if (want && !map.hasLayer(interiorLayer)) interiorLayer.addTo(map);
    if (!want && map.hasLayer(interiorLayer)) map.removeLayer(interiorLayer);
    const wantOv = z >= 6;
    if (wantOv && !map.hasLayer(overlayLayer)) overlayLayer.addTo(map);
    if (!wantOv && map.hasLayer(overlayLayer)) map.removeLayer(overlayLayer);
    // A chip offers the plan when the map is zoomed in on a building that has one.
    const chip = $("interiorChip");
    if (z < 5 || openInterior) { chip.hidden = true; return; }
    const c = map.getCenter();
    let best = null, bd = Infinity;
    interiors.forEach((inn) => {
      if (!inn.item || inn.item.x == null) return;
      const d = map.latLngToContainerPoint(toLatLng(inn.item.x, inn.item.y)).distanceTo(map.latLngToContainerPoint(c));
      if (d < bd) { bd = d; best = inn; }
    });
    if (best && bd < Math.min(window.innerWidth, window.innerHeight) * 0.3) {
      chip.hidden = false;
      chip.querySelector("span").textContent = best.nombre;
      chip.onclick = () => showInterior(best);
    } else chip.hidden = true;
  }
  map.on("zoomend moveend", syncInteriorLayers);

  // Viewer's own screenshots, kept in this browser (IndexedDB).
  const shots = {
    db: null,
    open() {
      if (this.db) return Promise.resolve(this.db);
      return new Promise((res, rej) => {
        try {
          const rq = indexedDB.open("atlas-capturas", 1);
          rq.onupgradeneeded = () => { const s = rq.result.createObjectStore("shots", { keyPath: "id", autoIncrement: true }); s.createIndex("key", "key"); };
          rq.onsuccess = () => { this.db = rq.result; res(this.db); };
          rq.onerror = () => rej(rq.error);
        } catch (e) { rej(e); }
      });
    },
    tx(mode) { return this.open().then((db) => db.transaction("shots", mode).objectStore("shots")); },
    list(key) { return this.tx("readonly").then((s) => new Promise((res, rej) => { const r = s.index("key").getAll(key); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); })); },
    add(key, blob) { return this.tx("readwrite").then((s) => new Promise((res, rej) => { const r = s.add({ key, blob, added: Date.now() }); r.onsuccess = () => res(); r.onerror = () => rej(r.error); })); },
    del(id) { return this.tx("readwrite").then((s) => new Promise((res, rej) => { const r = s.delete(id); r.onsuccess = () => res(); r.onerror = () => rej(r.error); })); },
  };
  const objectUrls = [];
  const SHOT_ERR = {
    too_large: "La imagen pasa de 20 MB.",
    unsupported_type: "Formato no admitido: usa PNG, JPG, WebP o GIF.",
    quota_or_state: "No queda espacio para más capturas en el atlas.",
    rate_limited: "Demasiadas subidas seguidas: espera un momento y vuelve a intentarlo.",
    upstream_auth: "Vuelve a cargar la página o inicia sesión de nuevo.",
  };
  function renderCloudShots(key, box) {
    box.innerHTML = "";
    (cloudShots[key] || []).forEach((id) => {
      const fig = document.createElement("figure");
      fig.className = "shot";
      fig.innerHTML = `<img alt="Captura del interior"><button class="chip">Quitar</button>`;
      const img = fig.querySelector("img");
      img.src = "/_blob/" + encodeURIComponent(id);
      img.addEventListener("error", () => { fig.classList.add("missing"); });
      img.addEventListener("click", () => fig.classList.toggle("big"));
      const del = fig.querySelector("button");
      del.addEventListener("click", () => {
        if (del.dataset.armed !== "1") { del.dataset.armed = "1"; del.textContent = "¿Quitar?"; return; }
        del.disabled = true;
        sync.assets.delete(id).catch(() => {}).finally(() => {
          cloudShots[key] = (cloudShots[key] || []).filter((x) => x !== id);
          if (!cloudShots[key].length) delete cloudShots[key];
          save(); renderCloudShots(key, box);
        });
      });
      box.appendChild(fig);
    });
    const lab = document.createElement("label");
    lab.className = "shot-add";
    lab.innerHTML = `<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple hidden><span>+ Añadir captura</span>`;
    lab.querySelector("input").addEventListener("change", async (e) => {
      const files = [...e.target.files];
      lab.querySelector("span").textContent = "Subiendo…";
      for (const f of files) {
        try {
          const r = await sync.assets.upload(f, ["image/png", "image/jpeg", "image/webp", "image/gif"].includes(f.type) ? {} : { type: "image/jpeg" });
          cloudShots[key] = [...(cloudShots[key] || []), r.id];
          save();
        } catch (err) {
          box.insertAdjacentHTML("beforeend", `<p class="note">${esc(SHOT_ERR[err && err.code] || "No se pudo subir la captura.")}</p>`);
        }
      }
      renderCloudShots(key, box);
    });
    box.appendChild(lab);
  }
  function renderShots(key, box) {
    if (sync.assets && sync.doc) { renderCloudShots(key, box); return; }
    objectUrls.splice(0).forEach((u) => URL.revokeObjectURL(u));
    box.innerHTML = '<p class="note">Cargando capturas…</p>';
    shots.list(key).then((list) => {
      box.innerHTML = "";
      list.forEach((s) => {
        const u = URL.createObjectURL(s.blob); objectUrls.push(u);
        const fig = document.createElement("figure");
        fig.className = "shot";
        fig.innerHTML = `<img alt="Captura del interior"><button class="chip" aria-label="Quitar captura">Quitar</button>`;
        fig.querySelector("img").src = u;
        fig.querySelector("img").addEventListener("click", () => fig.classList.toggle("big"));
        fig.querySelector("button").addEventListener("click", () => shots.del(s.id).then(() => renderShots(key, box)));
        box.appendChild(fig);
      });
      const lab = document.createElement("label");
      lab.className = "shot-add";
      lab.innerHTML = `<input type="file" accept="image/*" multiple hidden><span>+ Añadir captura</span>`;
      lab.querySelector("input").addEventListener("change", (e) => {
        Promise.all([...e.target.files].map((f) => shots.add(key, f))).then(() => renderShots(key, box))
          .catch(() => { box.insertAdjacentHTML("beforeend", '<p class="note">No se pudo guardar la captura en este navegador.</p>'); });
      });
      box.appendChild(lab);
    }).catch(() => { box.innerHTML = '<p class="note">Este navegador no permite guardar capturas (modo privado o almacenamiento bloqueado).</p>'; });
  }

  function showInterior(inn, placeKey, placeName) {
    openInterior = inn || { nombre: placeName, key: placeKey };
    floorIdx = 0;
    $("interiorChip").hidden = true;
    drawInterior();
    $("interior").hidden = false;
  }
  function drawInterior() {
    const inn = openInterior;
    const box = $("interior");
    const floors = inn.plantas || [];
    const fl = floors[floorIdx];
    box.innerHTML = `<button class="closebtn" id="closeInterior" aria-label="Cerrar interior">×</button>
      <div class="kicker">Interior</div><h3>${esc(inn.nombre)}</h3>
      ${floors.length ? `<div class="chips floors">${floors.map((f, i) => `<button class="chip" data-f="${i}" aria-pressed="${i === floorIdx}">${esc(f.nombre)}</button>`).join("")}</div>
        <div class="plan-wrap">${planSVG(fl, false)}</div>
        <ol class="plan-legend">${fl.puntos.map((p, i) => `<li><span class="pdot" style="background:${(PT[p.t] || PT.pista)[0]}">${i + 1}</span>
          ${p.item && itemsById[p.item] ? `<button class="linkbtn" data-item="${esc(p.item)}">${esc(p.l)}</button>` : esc(p.l)}</li>`).join("")}</ol>
        ${inn.nota ? `<p class="para warnbox">${esc(inn.nota)}</p>` : ""}
        <p class="note">Esquema aproximado dibujado a partir de las descripciones de las guías; no es el plano real del juego.</p>`
      : `<p class="note">Todavía no hay esquema de este interior. Puedes guardar tus propias capturas aquí.</p>`}
      <h4>Tus capturas</h4><div class="shots" id="shots"></div>`;
    $("closeInterior").addEventListener("click", closeInterior);
    box.querySelectorAll("[data-f]").forEach((b) => b.addEventListener("click", () => { floorIdx = Number(b.dataset.f); drawInterior(); }));
    box.querySelectorAll("[data-item]").forEach((el) => {
      const go = () => { const it = itemsById[el.dataset.item]; if (it) selectItem(it, true); };
      el.addEventListener("click", go);
      el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
    renderShots(inn.id || inn.key, $("shots"));
  }
  function closeInterior() {
    $("interior").hidden = true;
    openInterior = null;
    syncInteriorLayers();
  }

  // ---------- coordinates readout ----------
  map.on("mousemove", (e) => {
    const w = fromLatLng(e.latlng);
    $("coords").textContent = "x " + fmt(Math.round(w.x)) + " · y " + fmt(Math.round(w.y)) + " m";
  });

  // ---------- hash: #codigos, #lista, #fuentes ----------
  const dlg = $("credits");
  function openCredits() { if (!dlg.open) dlg.showModal(); }
  $("creditsBtn").addEventListener("click", openCredits);
  dlg.addEventListener("close", () => { if (location.hash === "#fuentes") history.replaceState(null, "", location.pathname); });
  function openFromHash() {
    const h = location.hash.slice(1);
    if (h === "fuentes") openCredits();
    else if (TABS.includes(h)) showTab(h);
    else if (h.startsWith("ruta-")) {
      const r = routes.find((x) => x.id === h);
      if (r && itemsById[r.ancla]) { selectItem(itemsById[r.ancla], false); showRoute(r); }
    }
  }
  window.addEventListener("hashchange", openFromHash);
})();

// Cielos Abiertos v135: Tutorial interactivo de 30 pasos y guia del editor de Notas (12 pasos).
// Descripciones funcionales y directas, con foco DOM exacto y scroll automatico.

const CLAVE_VISTO = "ca.tutorialVisto.v136";

const PASOS = [
  {
    ruta: "#/leer",
    sel: null,
    titulo: "Guía de funciones",
    paraQue: "Recorrido breve por las herramientas principales de lectura, estudio, búsqueda, notas y ajustes.",
    queHacer: "Usá Anterior y Siguiente para recorrer cada control, o Saltar para cerrar esta guía.",
  },
  {
    ruta: "#/leer",
    sel: "#barra .barra-fila-pasaje",
    titulo: "Selector de libro, capítulo y versículo",
    paraQue: "Abre de forma independiente la lista de libros bíblicos, los capítulos del libro actual o los versículos del capítulo.",
    queHacer: "Tocá el nombre del libro, Cap. o Ver. para ir directo a esa parte del pasaje.",
  },
  {
    ruta: "#/leer",
    sel: "#barra .envoltura-sel",
    titulo: "Selector de traducción",
    paraQue: "Cambia la versión bíblica mostrada en pantalla sin perder el capítulo ni el versículo actual.",
    queHacer: "Desplegá el menú y elegí la traducción que querés leer.",
  },
  {
    ruta: "#/leer",
    sel: '#barra .interruptor[aria-label="Modo Estudio"]',
    titulo: "Modo Estudio",
    paraQue: "Activa o desactiva el bloque de comentario bíblico y referencias cruzadas debajo de cada versículo.",
    queHacer: "Encendelo para ver el análisis del pasaje; apagalo para mostrar solo el texto bíblico.",
  },
  {
    ruta: "#/leer",
    sel: "#barra .boton-enfoque",
    titulo: "Modo Enfoque",
    paraQue: "Muestra un versículo por pantalla sin barras ni distracciones, con una barra superior mínima para navegar.",
    queHacer: "Tocalo para entrar en lectura versículo por versículo y usá ✕ para volver a la vista completa.",
  },
  {
    ruta: "#/leer",
    sel: "#barra .boton-lectura",
    titulo: "Ajustes de lectura (Aa)",
    paraQue: "Modifica el tamaño de letra y las opciones de visualización del texto bíblico.",
    queHacer: "Tocalo para agrandar o achicar la fuente desde la misma pantalla de lectura.",
  },
  {
    ruta: "#/leer",
    sel: ".enfoque-foco, .lectura .vers, .vers",
    titulo: "Menú de versículo",
    paraQue: "Permite subrayar con 6 colores, marcar como favorito, agregar una nota rápida, escuchar en voz alta, ver referencias y compartir como imagen.",
    queHacer: "Tocá un versículo para abrir sus opciones, o marcá varios juntos para copiarlos o crear una tarjeta.",
  },
  {
    ruta: "#/leer",
    sel: ".estudio-del-versiculo, .enfoque-foco, .vers",
    titulo: "Comentario y referencias cruzadas",
    paraQue: "Con Modo Estudio encendido, presenta contexto histórico, explicación del versículo y más de 155.000 referencias vinculadas.",
    queHacer: "Tocá cualquier cita vinculada para saltar directo al otro pasaje.",
  },
  {
    ruta: "#/devocionales",
    sel: 'nav.nav a[data-r="devocionales"]',
    titulo: "Devocional diario",
    paraQue: "Ofrece 365 lecturas diarias con opción de compartir en imagen en formato Completo, Resumen, Más texto o dividido en Parte 1/2 y Parte 2/2.",
    queHacer: "Entrá al devocional del día y tocá Compartir para elegir estilo, proporción (9:16, 4:5 o 1:1) y descargar una o las dos partes.",
  },
  {
    ruta: "#/estudio",
    sel: "#vista .prog-mini-strip, .prog-mini-strip",
    titulo: "Panel de progreso",
    paraQue: "Muestra la racha de lectura, capítulos completados, repasos pendientes de memorización y mejor puntaje del Quiz.",
    queHacer: "Tocalo para abrir el desglose completo de tu avance.",
  },
  {
    ruta: "#/estudio",
    sel: "#vista .caja-busqueda, .caja-busqueda",
    titulo: "Buscador de herramientas",
    paraQue: "Filtra las 15 herramientas de la sección Estudio por nombre o palabra clave.",
    queHacer: "Escribí un término como Strong, Atlas, Quiz u Oración para mostrar solo las coincidencias.",
  },
  {
    ruta: "#/estudio",
    sel: '[data-est="personajes"]',
    titulo: "Personajes bíblicos (50)",
    paraQue: "Reúne biografías con historia, lección práctica, pregunta de reflexión y citas clave.",
    queHacer: "Filtrá por época o buscá un nombre para abrir su ficha y pasajes.",
  },
  {
    ruta: "#/estudio",
    sel: '[data-est="parabolas"]',
    titulo: "Parábolas y milagros (36)",
    paraQue: "Organiza cada relato con su contexto, enseñanza principal y pregunta de reflexión.",
    queHacer: "Filtrá por Parábola o Milagro y tocá la referencia para leer el texto completo.",
  },
  {
    ruta: "#/estudio",
    sel: '[data-est="profecias"]',
    titulo: "Profecías (40 pares)",
    paraQue: "Empareja promesas del Antiguo Testamento con su cumplimiento en el Nuevo Testamento.",
    queHacer: "Tocá cualquiera de las dos citas para comparar ambos pasajes.",
  },
  {
    ruta: "#/estudio",
    sel: '[data-est="temas"]',
    titulo: "Temas de vida (24)",
    paraQue: "Agrupa guías temáticas (ansiedad, duelo, perdón, sabiduría, esperanza, familia y otras) con versículos, pasos, preguntas y oración.",
    queHacer: "Tocá una cita dentro del tema para leer el versículo sin salir de la guía.",
  },
  {
    ruta: "#/estudio",
    sel: '[data-est="lexico"]',
    titulo: "Diccionario Strong (111)",
    paraQue: "Consulta términos en hebreo y griego con pronunciación, definición y versículos asociados.",
    queHacer: "Buscá una palabra o código Strong para ver su significado y abrir sus citas.",
  },
  {
    ruta: "#/estudio",
    sel: '[data-est="atlas"]',
    titulo: "Atlas y viajes (52)",
    paraQue: "Mapa interactivo con 52 ubicaciones bíblicas y las rutas de los 3 viajes misioneros de Pablo.",
    queHacer: "Elegí un lugar o recorrido para ver su descripción y referencias bíblicas.",
  },
  {
    ruta: "#/estudio",
    sel: '[data-est="crono"]',
    titulo: "Línea de tiempo (55 hitos)",
    paraQue: "Ordena los hechos principales desde la Creación hasta Apocalipsis agrupados por etapas históricas.",
    queHacer: "Tocá un hito para abrir el pasaje correspondiente.",
  },
  {
    ruta: "#/estudio",
    sel: '[data-est="armonia"]',
    titulo: "Armonía de los Evangelios (56)",
    paraQue: "Muestra en paralelo qué episodios aparecen en Mateo, Marcos, Lucas y Juan.",
    queHacer: "Tocá el botón de cada Evangelio para comparar la narración.",
  },
  {
    ruta: "#/estudio",
    sel: '[data-est="medidas"]',
    titulo: "Medidas y calendario",
    paraQue: "Presenta equivalencias de longitudes, monedas, pesos, volúmenes, calendario hebreo y un conversor numérico.",
    queHacer: "Ingresá una cantidad en el conversor para obtener el equivalente en unidades actuales.",
  },
  {
    ruta: "#/estudio",
    sel: '[data-est="planesg"]',
    titulo: "Planes guiados (10 planes)",
    paraQue: "Incluye 130 lecturas organizadas en recorridos de 7 a 30 días, incluido 7 noches en los Salmos.",
    queHacer: "Elegí un plan y marcá cada día a medida que completás la lectura.",
  },
  {
    ruta: "#/estudio",
    sel: '[data-est="memorizar"]',
    titulo: "Memorización espaciada",
    paraQue: "Programa repasos automáticos de tus versículos guardados según la facilidad con la que los recordás (algoritmo SM-2).",
    queHacer: "Abrí los repasos pendientes y calificá cada intento para fijar la próxima fecha.",
  },
  {
    ruta: "#/estudio",
    sel: '[data-est="quiz"]',
    titulo: "Quiz bíblico (70 preguntas)",
    paraQue: "Genera rondas de 10 preguntas con explicación, cita directa y revisión de respuestas incorrectas.",
    queHacer: "Seleccioná Antiguo Testamento, Evangelios, Nuevo Testamento o Todas para iniciar una ronda.",
  },
  {
    ruta: "#/estudio",
    sel: '[data-est="refugio"]',
    titulo: "Refugio y paz",
    paraQue: "Combina respiración guiada 4-2-6, versículos de lectura rápida y acceso directo al diario de oración.",
    queHacer: "Iniciá el ciclo de respiración y avanzá por los versículos cuando lo necesites.",
  },
  {
    ruta: "#/estudio",
    sel: '[data-est="atmosferas"]',
    titulo: "Atmósferas (8 capas)",
    paraQue: "Mezcla audio ambiental (lluvia, tormenta, bosque, río, fogata, olas, pad y cuenco) con control de volumen independiente y temporizador.",
    queHacer: "Combiná las capas que prefieras o elegí una escena ya armada.",
  },
  {
    ruta: "#/estudio",
    sel: '[data-est="oracion"]',
    titulo: "Diario de oración",
    paraQue: "Organiza motivos por categoría, con búsqueda, edición, registro de respuestas y exportación a archivo .txt.",
    queHacer: "Cargá un motivo nuevo o marcá uno como respondido para agregar tu registro.",
  },
  {
    ruta: "#/buscar",
    sel: "#vista .caja-busqueda",
    titulo: "Buscar en la Biblia",
    paraQue: "Localiza palabras o frases en los 66 libros, con filtros para Antiguo o Nuevo Testamento.",
    queHacer: "Escribí el término y tocá un resultado para ir directo a ese versículo.",
  },
  {
    ruta: "#/notas",
    sel: 'nav.nav a[data-r="notas"]',
    titulo: "Notas y mensajes",
    paraQue: "Reúne el editor con formato completo, plantillas de mensaje y estudio, Modo Púlpito en pantalla grande y la pestaña de Memorización.",
    queHacer: "Entrá a Notas para crear un escrito o abrir Modo Púlpito para leerlo con letra grande.",
  },
  {
    ruta: "#/ajustes",
    sel: ".ajustes .segmentos.ajustes-grid-4",
    titulo: "Tema visual",
    paraQue: "Cambia la apariencia completa de la aplicación entre Oscuro, AMOLED, Sepia y Claro.",
    queHacer: "Tocá cualquiera de los cuatro temas para aplicarlo al instante.",
  },
  {
    ruta: "#/ajustes",
    sel: '[data-tut="ver-tutorial"]',
    titulo: "Volver a ver las guías",
    paraQue: "Desde Ajustes también se configuran fuente, plan de lectura con recordatorio .ics y opciones de audio.",
    queHacer: "Tocá este botón cuando necesites repetir este recorrido.",
  },
];

let overlayEl = null;
let focoEl = null;
let cardEl = null;
let indice = 0;
let onResizeFn = null;
let posTimers = [];

export function yaVioTutorial() {
  try { return localStorage.getItem(CLAVE_VISTO) === "1"; } catch { return false; }
}

export function marcarTutorialVisto() {
  try { localStorage.setItem(CLAVE_VISTO, "1"); } catch {}
}

function limpiarTimers() {
  posTimers.forEach((t) => clearTimeout(t));
  posTimers = [];
}

export function cerrarTutorial(guardar = true) {
  if (guardar) marcarTutorialVisto();
  limpiarTimers();
  if (onResizeFn) {
    window.removeEventListener("resize", onResizeFn);
    window.removeEventListener("scroll", onResizeFn);
    window.removeEventListener("orientationchange", onResizeFn);
    onResizeFn = null;
  }
  if (overlayEl) {
    overlayEl.remove();
    overlayEl = null;
    focoEl = null;
    cardEl = null;
  }
}

function buscarObjetivo(sel) {
  if (!sel) return null;
  try {
    const lista = document.querySelectorAll(sel);
    for (const el of lista) {
      const r = el.getBoundingClientRect();
      if (r.width > 4 && r.height > 4) return el;
    }
  } catch {}
  return null;
}

function posicionar() {
  if (!overlayEl || !focoEl || !cardEl) return;
  const paso = PASOS[indice];
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const el = buscarObjetivo(paso.sel);

  if (el) {
    const r = el.getBoundingClientRect();
    const pad = 5;
    const topRaw = Math.max(4, r.top - pad);
    const botRaw = Math.min(vh - 4, r.bottom + pad);
    const left = Math.max(4, r.left - pad);
    const width = Math.min(vw - left - 4, r.width + pad * 2);
    const height = Math.max(24, Math.min(vh * 0.42, botRaw - topRaw));

    focoEl.style.display = "block";
    focoEl.style.left = `${left}px`;
    focoEl.style.top = `${topRaw}px`;
    focoEl.style.width = `${width}px`;
    focoEl.style.height = `${height}px`;

    const ch = Math.min(cardEl.offsetHeight || 180, vh * 0.46);
    const espAbajo = vh - (topRaw + height);
    const espArriba = topRaw;

    cardEl.classList.remove("tut-centro");
    if (espAbajo >= ch + 18 || espAbajo >= espArriba) {
      cardEl.style.top = `${Math.max(8, Math.min(vh - ch - 10, topRaw + height + 10))}px`;
    } else {
      cardEl.style.top = `${Math.max(8, topRaw - ch - 10)}px`;
    }
    cardEl.style.bottom = "auto";
  } else {
    focoEl.style.display = "none";
    cardEl.style.top = "auto";
    cardEl.style.bottom = "auto";
    cardEl.classList.add("tut-centro");
  }
}

function renderPaso() {
  if (!cardEl) return;
  limpiarTimers();
  const paso = PASOS[indice];

  const cambioRuta = paso.ruta && !location.hash.startsWith(paso.ruta);
  if (cambioRuta) {
    try { location.hash = paso.ruta; } catch {}
  }

  const esPrimero = indice === 0;
  const esUltimo = indice === PASOS.length - 1;
  const pct = Math.round(((indice + 1) / PASOS.length) * 100);

  cardEl.innerHTML = "";

  const cab = document.createElement("div");
  cab.className = "tut-cab";
  const cont = document.createElement("span");
  cont.className = "tut-paso";
  cont.textContent = `Paso ${indice + 1} de ${PASOS.length}`;
  const btnSaltar = document.createElement("button");
  btnSaltar.type = "button";
  btnSaltar.className = "tut-saltar";
  btnSaltar.textContent = "Saltar";
  btnSaltar.onclick = () => cerrarTutorial(true);
  cab.append(cont, btnSaltar);

  const track = document.createElement("div");
  track.className = "tut-track";
  const fill = document.createElement("div");
  fill.className = "tut-fill";
  fill.style.width = `${pct}%`;
  track.append(fill);

  const tit = document.createElement("h3");
  tit.className = "tut-tit";
  tit.textContent = paso.titulo;

  const p1 = document.createElement("p");
  p1.className = "tut-txt";
  p1.textContent = paso.paraQue;

  const p2 = document.createElement("p");
  p2.className = "tut-txt tut-accion";
  const s2 = document.createElement("strong");
  s2.textContent = "Uso: ";
  p2.append(s2, document.createTextNode(paso.queHacer));

  const pie = document.createElement("div");
  pie.className = "tut-pie";

  if (!esPrimero) {
    const btnAnt = document.createElement("button");
    btnAnt.type = "button";
    btnAnt.className = "boton-sec tut-btn";
    btnAnt.textContent = "Anterior";
    btnAnt.onclick = () => { indice = Math.max(0, indice - 1); renderPaso(); };
    pie.append(btnAnt);
  }

  const btnSig = document.createElement("button");
  btnSig.type = "button";
  btnSig.className = "boton tut-btn tut-btn-pri";
  btnSig.textContent = esUltimo ? "Finalizar" : "Siguiente";
  btnSig.onclick = () => {
    if (esUltimo) {
      try { location.hash = "#/leer"; } catch {}
      cerrarTutorial(true);
    } else {
      indice += 1;
      renderPaso();
    }
  };
  pie.append(btnSig);

  cardEl.append(cab, track, tit, p1, p2, pie);

  const irYPosicionar = () => {
    const el = buscarObjetivo(paso.sel);
    if (el) {
      try { el.scrollIntoView({ behavior: "auto", block: "center", inline: "center" }); } catch {}
    }
    posicionar();
  };

  posTimers.push(setTimeout(irYPosicionar, cambioRuta ? 220 : 40));
  posTimers.push(setTimeout(posicionar, cambioRuta ? 420 : 180));
  posTimers.push(setTimeout(posicionar, cambioRuta ? 680 : 320));
}

export function iniciarTutorial({ forzar = false } = {}) {
  if (!forzar && yaVioTutorial()) return false;
  cerrarTutorial(false);
  indice = 0;

  overlayEl = document.createElement("div");
  overlayEl.className = "tut-overlay";
  overlayEl.setAttribute("role", "dialog");
  overlayEl.setAttribute("aria-modal", "true");
  overlayEl.setAttribute("aria-label", "Tutorial guiado de Cielos Abiertos");

  focoEl = document.createElement("div");
  focoEl.className = "tut-foco";

  cardEl = document.createElement("div");
  cardEl.className = "tut-card";

  overlayEl.append(focoEl, cardEl);
  document.body.appendChild(overlayEl);

  onResizeFn = () => requestAnimationFrame(posicionar);
  window.addEventListener("resize", onResizeFn);
  window.addEventListener("scroll", onResizeFn, { passive: true });
  window.addEventListener("orientationchange", onResizeFn);

  renderPaso();
  return true;
}

export function programarTutorialPrimeraVez(delayMs = 950) {
  if (yaVioTutorial()) return;
  setTimeout(() => {
    if (yaVioTutorial()) return;
    if (document.hidden) return;
    iniciarTutorial({ forzar: false });
  }, delayMs);
}


// ---------- v135: Tutorial especifico del editor de Notas ----------
const CLAVE_NOTAS_VISTO = "ca.tutorialNotasVisto.v136";

const PASOS_NOTAS = [
  {
    sel: null,
    titulo: "Editor de Notas",
    paraQue: "Permite redactar mensajes, devocionales, estudios y listas de oración con controles de formato, tipografía, tamaño, plantillas e inserción de versículos.",
    queHacer: "Recorré cada paso para ver qué hace cada botón del editor.",
  },
  {
    sel: ".editor-doc .fila-doc",
    titulo: "Barra superior",
    paraQue: "Agrupa el regreso a la lista de notas, el indicador de guardado automático, el botón para ocultar el teclado, el modo Enfoque y la exportación.",
    queHacer: "Usá Teclado ↓ para bajar el teclado del teléfono y ver toda la página.",
  },
  {
    sel: ".editor-doc .titulo-doc",
    titulo: "Título",
    paraQue: "Da nombre a la nota en el listado de Mis notas y se incluye al copiar o exportar el documento.",
    queHacer: "Escribí un título corto para encontrar el escrito rápido más adelante.",
  },
  {
    sel: ".doc-herr-fija",
    titulo: "Barra de herramientas fija",
    paraQue: "Mantiene todas las opciones de formato visibles arriba del texto, evitando que el teclado las tape al escribir.",
    queHacer: "Deslizá horizontalmente cada fila para acceder a todos los controles.",
  },
  {
    sel: '.barra-word-fila:first-child button[aria-label="Estilos de texto"]',
    titulo: "Estilos de texto",
    paraQue: "Aplica jerarquías de párrafo: Normal, Título 1, Título 2, Subtítulo, Etiqueta, Cita destacada y Bloque monoespaciado.",
    queHacer: "Abrí el panel, elegí el estilo para el párrafo actual y cerralo con la ✕ cuando termines.",
  },
  {
    sel: '.barra-word-fila:first-child button[aria-label="Tipo de letra"]',
    titulo: "Tipo de letra",
    paraQue: "Cambia la tipografía del texto entre Serif, Sans, Mono, Editorial, Itálica y Manuscrita.",
    queHacer: "Seleccioná un fragmento y elegí la fuente deseada en el panel.",
  },
  {
    sel: ".bw-tam-grupo",
    titulo: "Tamaño de letra",
    paraQue: "Ajusta el tamaño entre 12 y 36 píxeles de forma progresiva.",
    queHacer: "Usá − y + sobre el texto seleccionado o para definir el tamaño base de la nota.",
  },
  {
    sel: '.barra-word-fila:first-child button[aria-label="Plantillas"]',
    titulo: "Plantillas",
    paraQue: "Inserta una estructura lista para completar: Bosquejo de mensaje, Devocional diario, Estudio inductivo o Lista de oración.",
    queHacer: "Elegí una plantilla para cargar sus secciones en el cuerpo de la nota.",
  },
  {
    sel: ".bw-vers",
    titulo: "Insertar versículo (+Vers.)",
    paraQue: "Busca cualquier libro, capítulo y rango de versículos y lo inserta dentro del texto con enlace a la Biblia.",
    queHacer: "Ubicá el cursor donde va la cita y tocá ＋Vers. para pegarla.",
  },
  {
    sel: ".barra-word-fila:nth-child(2)",
    titulo: "Formato, color y listas",
    paraQue: "Controla negrita (B), cursiva (I), subrayado (U), tachado (S), color de texto, resaltado, alineación, viñetas, numeración, línea separadora, limpiar formato (Tx) y deshacer/rehacer.",
    queHacer: "Las citas bíblicas escritas en el texto (como Juan 3:16) se convierten en enlaces al guardar.",
  },
  {
    sel: ".pie-doc-stats",
    titulo: "Contador en vivo",
    paraQue: "Calcula palabras, caracteres y tiempo estimado de lectura mientras redactás.",
    queHacer: "Usalo como referencia para medir la extensión de un mensaje o lectura.",
  },
  {
    sel: ".btn-doc-enf",
    titulo: "Enfoque y ayuda",
    paraQue: "Enfoque despeja el encabezado para dar más espacio al texto; el botón ? vuelve a abrir esta guía.",
    queHacer: "Tocá Finalizar para volver al editor.",
  },
];

let notasIdx = 0;
let notasOverlay = null;
let notasFoco = null;
let notasCard = null;
let notasResizeFn = null;

function yaVioTutorialNotas() {
  try { return localStorage.getItem(CLAVE_NOTAS_VISTO) === "1"; } catch { return false; }
}

function cerrarTutorialNotas(marcar = false) {
  if (marcar) {
    try { localStorage.setItem(CLAVE_NOTAS_VISTO, "1"); } catch {}
  }
  if (notasResizeFn) {
    window.removeEventListener("resize", notasResizeFn);
    window.removeEventListener("scroll", notasResizeFn);
    window.removeEventListener("orientationchange", notasResizeFn);
    notasResizeFn = null;
  }
  if (notasOverlay) {
    notasOverlay.remove();
    notasOverlay = null;
    notasFoco = null;
    notasCard = null;
  }
}

function posicionarNotas() {
  if (!notasOverlay || !notasCard || !notasFoco) return;
  const paso = PASOS_NOTAS[notasIdx];
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const el = paso?.sel ? buscarObjetivo(paso.sel) : null;

  if (!el) {
    notasFoco.style.display = "none";
    notasFoco.style.opacity = "0";
    notasFoco.style.top = `${vh / 2}px`;
    notasFoco.style.left = `${vw / 2}px`;
    notasFoco.style.width = "0px";
    notasFoco.style.height = "0px";
    notasCard.style.top = `${Math.max(16, (vh - notasCard.offsetHeight) / 2)}px`;
    return;
  }
  const r = el.getBoundingClientRect();
  const pad = 6;
  const top = Math.max(4, r.top - pad);
  const left = Math.max(4, r.left - pad);
  const width = Math.min(vw - 8, Math.max(28, r.width + pad * 2));
  const height = Math.min(vh - 8, Math.max(28, r.height + pad * 2));
  notasFoco.style.display = "block";
  notasFoco.style.opacity = "1";
  notasFoco.style.top = `${top}px`;
  notasFoco.style.left = `${left}px`;
  notasFoco.style.width = `${width}px`;
  notasFoco.style.height = `${height}px`;

  const ch = notasCard.offsetHeight || 220;
  const espacioAbajo = vh - (top + height) - 16;
  const espacioArriba = top - 16;
  let cardTop = Math.round((vh - ch) / 2);
  if (espacioAbajo >= ch + 10) cardTop = top + height + 12;
  else if (espacioArriba >= ch + 10) cardTop = top - ch - 12;
  else cardTop = Math.max(12, Math.min(vh - ch - 12, vh - ch - 14));
  notasCard.style.top = `${cardTop}px`;
}

function renderPasoNotas() {
  if (!notasCard) return;
  const paso = PASOS_NOTAS[notasIdx];
  const total = PASOS_NOTAS.length;
  const esPrimero = notasIdx === 0;
  const esUltimo = notasIdx === total - 1;

  notasCard.replaceChildren();

  const cab = document.createElement("div");
  cab.className = "tut-cab";
  const cont = document.createElement("span");
  cont.className = "tut-contador";
  cont.textContent = `Notas: paso ${notasIdx + 1} de ${total}`;
  const btnSaltar = document.createElement("button");
  btnSaltar.type = "button";
  btnSaltar.className = "tut-saltar";
  btnSaltar.textContent = "Saltar";
  btnSaltar.onclick = () => cerrarTutorialNotas(true);
  cab.append(cont, btnSaltar);

  const track = document.createElement("div");
  track.className = "tut-barra-track";
  const fill = document.createElement("div");
  fill.className = "tut-barra-fill";
  fill.style.width = `${Math.round(((notasIdx + 1) / total) * 100)}%`;
  track.append(fill);

  const tit = document.createElement("h3");
  tit.className = "tut-titulo";
  tit.textContent = paso.titulo;

  const p1 = document.createElement("p");
  p1.className = "tut-texto";
  p1.textContent = paso.paraQue;

  const p2 = document.createElement("p");
  p2.className = "tut-accion";
  const strong = document.createElement("strong");
  strong.textContent = "Uso: ";
  p2.append(strong, document.createTextNode(paso.queHacer));

  const pie = document.createElement("div");
  pie.className = "tut-pie";
  const btnAnt = document.createElement("button");
  btnAnt.type = "button";
  btnAnt.className = "boton-sec tut-btn";
  btnAnt.textContent = "Anterior";
  btnAnt.disabled = esPrimero;
  btnAnt.onclick = () => {
    if (notasIdx > 0) { notasIdx -= 1; renderPasoNotas(); }
  };
  const btnSig = document.createElement("button");
  btnSig.type = "button";
  btnSig.className = "boton tut-btn tut-btn-pri";
  btnSig.textContent = esUltimo ? "Finalizar" : "Siguiente";
  btnSig.onclick = () => {
    if (esUltimo) cerrarTutorialNotas(true);
    else { notasIdx += 1; renderPasoNotas(); }
  };
  pie.append(btnAnt, btnSig);
  notasCard.append(cab, track, tit, p1, p2, pie);

  setTimeout(() => {
    const el = paso?.sel ? buscarObjetivo(paso.sel) : null;
    if (el) { try { el.scrollIntoView({ behavior: "auto", block: "center", inline: "center" }); } catch {} }
    posicionarNotas();
  }, 60);
  setTimeout(posicionarNotas, 220);
}

export function iniciarTutorialNotas({ forzar = false } = {}) {
  if (!forzar && yaVioTutorialNotas()) return false;
  cerrarTutorialNotas(false);
  notasIdx = 0;

  notasOverlay = document.createElement("div");
  notasOverlay.className = "tut-overlay";
  notasOverlay.setAttribute("role", "dialog");
  notasOverlay.setAttribute("aria-modal", "true");
  notasOverlay.setAttribute("aria-label", "Tutorial del editor de Notas");

  notasFoco = document.createElement("div");
  notasFoco.className = "tut-foco";

  notasCard = document.createElement("div");
  notasCard.className = "tut-card";

  notasOverlay.append(notasFoco, notasCard);
  document.body.appendChild(notasOverlay);

  notasResizeFn = () => requestAnimationFrame(posicionarNotas);
  window.addEventListener("resize", notasResizeFn);
  window.addEventListener("scroll", notasResizeFn, { passive: true });
  window.addEventListener("orientationchange", notasResizeFn);

  renderPasoNotas();
  return true;
}

export function programarTutorialNotasPrimeraVez(delayMs = 550) {
  if (yaVioTutorialNotas()) return;
  setTimeout(() => {
    if (yaVioTutorialNotas()) return;
    if (!document.querySelector(".editor-doc")) return;
    if (document.hidden) return;
    iniciarTutorialNotas({ forzar: false });
  }, delayMs);
}

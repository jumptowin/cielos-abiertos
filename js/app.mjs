import {
  abrirModoRefugio, abrirMezcladorAtmosferas, iniciarAmbiente, detenerAmbiente, ajustarVolumenAmbiente, ambienteActual
} from "./herramientas-v109.mjs";
import { iniciarTutorial, programarTutorialPrimeraVez, iniciarTutorialNotas, programarTutorialNotasPrimeraVez } from "./tutorial-v118.mjs";
import { crearTarjetaActualizaciones } from "./actualizador.mjs";
import {
  abrirHojaPersonajes, abrirHojaParabolas, abrirHojaProfecias,
  abrirHojaMedidas, abrirHojaPlanesGuiados
} from "./herramientas-v106.mjs";
import {
  registrarCapituloLeido, obtenerProgreso,
  guardarScrollCap, leerScrollCap,
  abrirHojaProgreso, abrirHojaOracion, abrirHojaQuiz, abrirCentroEstudio, renderCentroEstudioPantalla
} from "./herramientas-v105.mjs";
import {
  abrirHojaCronologia, abrirHojaTemas, abrirHojaArmonia,
  plantillaSermonHtml, abrirModoPulpito
} from "./herramientas-v104.mjs";
import {
  leerHistorial, registrarHistorial,
  guardarMiEstilo, cargarMiEstilo,
  pendientesMemorizar, estaEnMemorizar, agregarAMemorizar, quitarMemorizar,
  renderSeccionMemorizar, abrirHojaReferencias, abrirHojaLexico, abrirHojaAtlas,
  estadoTemporizadorSueno, programarTemporizadorSueno, actualizarMediaSession
} from "./herramientas-v103.mjs";
// Cielos Abiertos Estudio Bíblico, interfaz. Pantallas: Buscar, Mis notas, Ajustes, Devocionales, Leer.
import { normalizarDevocionales, indiceDeHoy, parrafos, enlaceCita } from "./devocional.mjs";
import { CANON, libro as infoLibro, nombreLibro, etiqueta, versiculosDeCapitulo } from "./libros.mjs";
import { analizarCapitulo, indiceFichas } from "./texto.mjs";
import { normalizarMaterial, TIPOS_ALUSION, etiquetaFicha } from "./material.mjs";
import { buscar, prepararIndice, buscarEnBiblia } from "./busqueda.mjs";
import { almacenIDB, almacenMemoria, crearNotas, exportarRespaldo, leerRespaldo, unirNotas } from "./notas.mjs";
import { crearDocumentos, sanearHTML, textoPlano, unirDocumentos, CLASES_FORMATO, documentosPorVersiculo } from "./documentos.mjs";
import { COLORES_RESALTADO, crearMarcas, unirMarcas } from "./marcas.mjs";
import { PLANES, diasDelPlan, nuevoPlan, marcarLeido, avance, unirPlan, normalizarPlan } from "./plan.mjs";
import { VERSIONES_NOTAS, textoDeRango, citaHTML, etiquetaRango, ultimoVersiculo } from "./pasajes.mjs";
import { reunirPersonaje } from "./personaje.mjs";
import { descargar } from "./descarga.mjs";
import { armarCopia, leerCopia, nombreCopia, CLAVES_PREFERENCIAS } from "./copia.mjs";
import { pdfDeNotas, pdfDeUna, nombrePDF, nombreArchivo, docxDeDocumento } from "./pdf-notas.mjs";
import { fuentesDeEstudio, estudioDelLibro, entradasDelPasaje, etiquetaDeEstudio, etiquetaDelCapitulo } from "./estudio.mjs";
import { catalogoBiblioteca, recursosBiblioteca, lectorObra, buscarColeccion } from "./biblioteca.mjs";
import { abrirMisLibros } from "./mis-libros.mjs";
import { crearPanelGuia, cargarGuia, cargarRecorrido, prepararLectura, refTexto } from "./guia.mjs";
import { aclararTexto, etiquetaVersiculos } from "./claridad.mjs";
import { leerMesa, combinarMesa, anotarPosicion } from "./cuaderno.mjs";
import { cargarLecturaEstudio, explicarLectura } from "./lectura-estudio.mjs";
import { MIME_DOCX } from "./lib/docx.mjs";
import { bosquejoDe, conceptoPorId, explicacionesDe, ordenarComentarios, seleccionarPerspectivas, vistaPrevia, estudioParaVersiculo, asegurarEstudioLibro } from "./estudio-profundo.mjs";

import { crearReproductor, seguirLectura } from "./voz.mjs";
import { crearSintetizadorLocal } from "./voz-local.mjs";
import { textoConReferencias } from "./referencias.mjs";
import { perfilDeVersion } from "./por-version.mjs";
import { resumenVersionLibro } from "./estudio-versiones.mjs";
import { COLORES_HISTORIA, FUENTES_HISTORIA, FORMATOS_HISTORIA, ESTILOS_HISTORIA, FONDOS_HISTORIA, PLANTILLAS_HISTORIA, formatearCitaVersiculos, formatearParaCopiar, copiarAlPortapapeles, dibujarHistoria, dibujarTarjetaDevocional, compartirImagenHistoria } from "./compartir-versiculos.mjs";

const $ = (s) => document.querySelector(s);
const vista = $("#vista"), barra = $("#barra"), hoja = $("#hoja"), fondoHoja = $("#fondo-hoja");
function h(tag, attrs = {}, ...hijos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of hijos.flat(Infinity)) if (c != null && c !== false) el.append(c instanceof Node ? c : String(c));
  return el;
}
function reemplazar(el, ...hijos) {
  el.replaceChildren(...hijos.flat(Infinity).filter(x => x != null && x !== false));
}
const raya = (s) => s.replace(/--/g, ", "); // la NVI usa «--» para el diálogo
const audio = crearReproductor({
  sintetizar: crearSintetizadorLocal(globalThis.CielosVozLocal),
  obtener: key => { try { return localStorage.getItem(key); } catch { return null; } },
  guardar: (key, valor) => { try { localStorage.setItem(key, valor); } catch {} },
  avisar: texto => aviso(texto),
  abrirCita: abrirCitaDelAudio,
});
audio.montar(h, document.body);
const escucharEstudio = (contenido, etiqueta = "Escuchar estudio") =>
  audio.boton(h, prepararLectura(contenido).join(" "), "estudio", etiqueta);
function accionesEstudio() {
  return {
    temas: () => abrirHojaTemas(h, { abrirHoja, cerrarHoja, irAVerso: irAVersoGlobal, etiqueta, aviso, obtenerTextoVerso: obtenerTextoVersoGlobal }),
    crono: () => abrirHojaCronologia(h, { abrirHoja, cerrarHoja, irAVerso: irAVersoGlobal, etiqueta }),
    armonia: () => abrirHojaArmonia(h, { abrirHoja, cerrarHoja, irAVerso: irAVersoGlobal, etiqueta }),
    lexico: () => abrirHojaLexico(h, { abrirHoja, cerrarHoja, irAVerso: irAVersoGlobal, etiqueta }),
    atlas: () => abrirHojaAtlas(h, { abrirHoja, cerrarHoja, irAVerso: irAVersoGlobal, etiqueta }),
    quiz: () => abrirHojaQuiz(h, { abrirHoja, cerrarHoja, irAVerso: irAVersoGlobal, etiqueta, aviso }),
    refugio: () => abrirModoRefugio(h, {
      etiqueta,
      irAVerso: irAVersoGlobal,
      obtenerTextoVerso: obtenerTextoVersoGlobal,
      abrirOracion: () => abrirHojaOracion(h, { abrirHoja, aviso }),
      abrirMezclador: () => abrirMezcladorAtmosferas(h, { abrirHoja, aviso }),
    }),
    atmosferas: () => abrirMezcladorAtmosferas(h, { abrirHoja, aviso }),
    oracion: () => abrirHojaOracion(h, { abrirHoja, aviso }),
    personajes: () => abrirHojaPersonajes(h, { abrirHoja, cerrarHoja, irAVerso: irAVersoGlobal, etiqueta }),
    parabolas: () => abrirHojaParabolas(h, { abrirHoja, cerrarHoja, irAVerso: irAVersoGlobal, etiqueta }),
    profecias: () => abrirHojaProfecias(h, { abrirHoja, cerrarHoja, irAVerso: irAVersoGlobal, etiqueta }),
    medidas: () => abrirHojaMedidas(h, { abrirHoja }),
    planesg: () => abrirHojaPlanesGuiados(h, { abrirHoja, cerrarHoja, irAVerso: irAVersoGlobal, etiqueta, aviso }),
    memorizar: () => { estado.pestanaNotas = "memorizar"; location.hash = "#/notas"; },
    progreso: () => abrirHojaProgreso(h, {
      abrirHoja,
      pendientesMemo: pendientesMemorizar().length,
      totalMemo: (() => { try { return JSON.parse(localStorage.getItem("ca.memorizar.v103") || "[]").length; } catch { return 0; } })(),
    }),
  };
}
function pintarEstudio() {
  vista.replaceChildren(renderCentroEstudioPantalla(h, {
    acciones: accionesEstudio(),
    pendientesMemo: pendientesMemorizar().length,
  }));
}
function abrirCentro() {
  abrirCentroEstudio(h, {
    abrirHoja,
    acciones: {
      temas: () => abrirHojaTemas(h, { abrirHoja, cerrarHoja, irAVerso: irAVersoGlobal, etiqueta, aviso, obtenerTextoVerso: obtenerTextoVersoGlobal }),
      crono: () => abrirHojaCronologia(h, { abrirHoja, cerrarHoja, irAVerso: irAVersoGlobal, etiqueta }),
      armonia: () => abrirHojaArmonia(h, { abrirHoja, cerrarHoja, irAVerso: irAVersoGlobal, etiqueta }),
      lexico: () => abrirHojaLexico(h, { abrirHoja, cerrarHoja, irAVerso: irAVersoGlobal, etiqueta }),
      atlas: () => abrirHojaAtlas(h, { abrirHoja, cerrarHoja, irAVerso: irAVersoGlobal, etiqueta }),
      quiz: () => abrirHojaQuiz(h, { abrirHoja, cerrarHoja, irAVerso: irAVersoGlobal, etiqueta, aviso }),
      refugio: () => abrirModoRefugio(h, {
      etiqueta,
      irAVerso: irAVersoGlobal,
      obtenerTextoVerso: obtenerTextoVersoGlobal,
      abrirOracion: () => abrirHojaOracion(h, { abrirHoja, aviso }),
      abrirMezclador: () => abrirMezcladorAtmosferas(h, { abrirHoja, aviso }),
    }),
    atmosferas: () => abrirMezcladorAtmosferas(h, { abrirHoja, aviso }),
    oracion: () => abrirHojaOracion(h, { abrirHoja, aviso }),
      personajes: () => abrirHojaPersonajes(h, { abrirHoja, cerrarHoja, irAVerso: irAVersoGlobal, etiqueta }),
      parabolas: () => abrirHojaParabolas(h, { abrirHoja, cerrarHoja, irAVerso: irAVersoGlobal, etiqueta }),
      profecias: () => abrirHojaProfecias(h, { abrirHoja, cerrarHoja, irAVerso: irAVersoGlobal, etiqueta }),
      medidas: () => abrirHojaMedidas(h, { abrirHoja }),
      planesg: () => abrirHojaPlanesGuiados(h, { abrirHoja, cerrarHoja, irAVerso: irAVersoGlobal, etiqueta, aviso }),
      progreso: () => abrirHojaProgreso(h, {
        abrirHoja,
        pendientesMemo: pendientesMemorizar().length,
        totalMemo: (() => { try { return JSON.parse(localStorage.getItem("ca.memorizar.v103") || "[]").length; } catch { return 0; } })(),
        onIrHerramienta: () => abrirCentro(),
      }),
    },
  });
}
function irAVersoGlobal(clave) {
  const [l, c, v] = String(clave || "").split(".");
  if (!l || !c) return;
  const hash = v ? `#/leer/${l}/${c}/${v}` : `#/leer/${l}/${c}`;
  if (!hoja.hidden) irDesdeHoja(hash);
  else if (location.hash === hash) enrutar();
  else location.hash = hash;
}
async function obtenerTextoVersoGlobal(clave) {
  try {
    const [l, c, v] = String(clave || "").split(".");
    if (!l || !c || !v) return "";
    const vs = textoDeRango(await textosDe(estado.version), l, +c, +v, +v);
    return (vs?.[0]?.texto || "").replace(/\s+/g, " ").trim();
  } catch {
    return "";
  }
}
function abrirAjustesDeAudio() {
  const minActual = estadoTemporizadorSueno();
  const autoSig = pref.leer("autoSiguienteCap", true);
  const cont = h("div", { class: "audio-ajustes-v103" },
    audio.ajustes(h),
    h("div", { class: "audio-extra-box" },
      h("h4", { class: "audio-extra-tit" }, "Temporizador de apagado automático"),
      h("div", { class: "segmentos" },
        [[0, "Apagado"], [15, "15 min"], [30, "30 min"], [60, "60 min"]].map(([m, lbl]) =>
          h("button", {
            type: "button",
            class: "segmento" + ((m === 0 ? minActual === 0 : minActual > 0 && Math.abs(minActual - m) <= 5) ? " activo" : ""),
            onclick: () => { programarTemporizadorSueno(m, audio.detener, aviso); abrirAjustesDeAudio(); }
          }, lbl))),
      h("div", { class: "lexico-cab", style: "justify-content:space-between;margin-top:14px" },
        h("h4", { class: "audio-extra-tit", style: "margin:0" }, "Atmósfera sonora para leer"),
        h("button", { type: "button", class: "chip-accion", onclick: () => abrirMezcladorAtmosferas(h, { abrirHoja, aviso }) }, "Mezclador (8 capas)")),
      h("div", { class: "refugio-sonidos" },
        [["silencio", "Silencio"], ["lluvia", "Lluvia"], ["bosque", "Bosque"], ["fogata", "Fogata"], ["pad", "Pad"]].map(([id, lbl]) =>
          h("button", {
            type: "button",
            class: "studio-pill" + (ambienteActual().tipo === id ? " activo" : ""),
            onclick: () => { iniciarAmbiente(id); abrirAjustesDeAudio(); }
          }, lbl))),
      h("div", { style: "display:flex;align-items:center;gap:10px;margin-top:8px" },
        h("span", { class: "tenue", style: "font-size:0.8rem" }, "Volumen"),
        h("input", {
          type: "range", min: "0.05", max: "1", step: "0.05",
          value: String(ambienteActual().volumen),
          class: "refugio-vol",
          oninput: (e) => ajustarVolumenAmbiente(e.target.value),
        })),
      h("button", {
        type: "button",
        class: "interruptor" + (autoSig ? " activo" : ""),
        style: "margin-top:12px",
        "aria-pressed": String(autoSig),
        onclick: () => { pref.poner("autoSiguienteCap", !autoSig); abrirAjustesDeAudio(); }
      }, h("span", { class: "pista", "aria-hidden": "true" }, h("span", { class: "perilla" })), h("span", { class: "rotulo" }, "Avanzar al siguiente capítulo al terminar"))));
  abrirHoja("Ajustes de audio", cont);
}
addEventListener("pagehide", audio.detener);

// ---------- Preferencias ----------
const pref = {
  leer: (k, d) => { try { const v = localStorage.getItem("ca." + k); return v == null ? d : (JSON.parse(v) ?? d); } catch { return d; } },
  poner: (k, v) => { try { localStorage.setItem("ca." + k, JSON.stringify(v)); } catch {} },
};
const bienvenidaInicial = !pref.leer("libro", null);
let primeraLectura = null;
const estado = {
  version: pref.leer("version", "RVR1960"),
  libro: pref.leer("libro", "GEN"),
  cap: pref.leer("cap", 1),
  capas: pref.leer("capas", true),
  modoEnfoque: pref.leer("modoEnfoque", false),
  tema: pref.leer("tema", "oscuro"),
  fuenteLectura: pref.leer("fuenteLectura", "clasica"),
  letra: pref.leer("letra", 20),
  pantallaEncendida: pref.leer("pantallaEncendida", false),
  editando: null,
};
function aplicarAspecto() {
  document.documentElement.dataset.tema = estado.tema;
  document.documentElement.dataset.fuente = estado.fuenteLectura || "clasica";
  document.documentElement.style.setProperty("--letra", estado.letra + "px");
  document.querySelector('meta[name="theme-color"]').content = estado.tema === "oscuro" ? "#000000" : "#ffffff";
}
aplicarAspecto();

// Pantalla encendida mientras se lee: puente nativo en la app de Android; Wake Lock del navegador si existe.
let bloqueo = null;
async function aplicarPantalla() {
  const si = !!estado.pantallaEncendida;
  try { if (typeof globalThis.AndroidGuardar?.pantallaEncendida === "function") { globalThis.AndroidGuardar.pantallaEncendida(si); return true; } } catch {}
  if (!("wakeLock" in navigator)) return false;
  try {
    if (si && !bloqueo && document.visibilityState === "visible") { bloqueo = await navigator.wakeLock.request("screen"); bloqueo.addEventListener("release", () => (bloqueo = null)); }
    if (!si && bloqueo) { await bloqueo.release(); bloqueo = null; }
    return true;
  } catch { return false; }
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && estado.pantallaEncendida) aplicarPantalla(); });
aplicarPantalla();

// ---------- Datos ----------
let versiones = [];
const bibliasCargadas = new Map();
async function cargarLista() {
  versiones = await (await fetch("biblias/lista.json")).json();
  if (!versiones.some((v) => v.id === estado.version)) { estado.version = versiones[0]?.id; pref.poner("version", estado.version); }
}
function versionDe(id) {
  if (!bibliasCargadas.has(id)) {
    const v = versiones.find((x) => x.id === id);
    bibliasCargadas.set(id, fetch("biblias/" + v.archivo).then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((d) => ({ textos: d.texts ?? d.textos ?? d, rojas: d.rojas ?? null }))
      .catch((e) => { bibliasCargadas.delete(id); throw e; }));
  }
  return bibliasCargadas.get(id);
}
const textosDe = async (id) => (await versionDe(id)).textos;
// Si la versión trae marcadas las palabras de Jesús, se usan esas; si no, se detectan.
const rojasDe = async (id) => (await versionDe(id)).rojas;
const material = new Map();
let indiceMaterial = null;
async function librosConMaterial() {
  if (!indiceMaterial) indiceMaterial = fetch("material/indice.json").then((r) => (r.ok ? r.json() : [])).catch(() => []);
  return indiceMaterial;
}
async function materialDe(libroId) {
  if (!(await librosConMaterial()).includes(libroId)) return null;
  if (!material.has(libroId)) material.set(libroId, fetch(`material/${libroId}.json`).then((r) => r.json()).then((m) => {
    const n = normalizarMaterial({ anadidos: { anadidos: m.anadidos }, fichas: { fichas: m.fichas }, alusiones: { alusiones: m.alusiones } }, libroId);
    return { ...n, indice: indiceFichas(n.fichas) };
  }).catch(() => null));
  return material.get(libroId);
}
async function todoElMaterial() { return (await Promise.all((await librosConMaterial()).map(materialDe))).filter(Boolean); }

let notas;
try { notas = crearNotas(almacenIDB()); await notas.lista(); } catch { notas = crearNotas(almacenMemoria()); }
let mapaNotas = new Map((await notas.lista()).map((n) => [n.clave, n]));
let documentos;
try { documentos = crearDocumentos(almacenIDB("cielos-abiertos", "documentos")); await documentos.lista(); } catch { documentos = crearDocumentos(almacenMemoria("id")); }
let docsPorVers = documentosPorVersiculo(await documentos.lista());
const refrescarVinculos = async () => { docsPorVers = documentosPorVersiculo(await documentos.lista()); };
// 1.5: resaltados/favoritos y planes de lectura (tiendas nuevas en la misma base; las notas viejas no se tocan).
let marcas, planesAlm;
try { marcas = crearMarcas(almacenIDB("cielos-abiertos", "marcas")); await marcas.lista(); } catch { marcas = crearMarcas(almacenMemoria()); }
try { planesAlm = almacenIDB("cielos-abiertos", "planes"); await planesAlm.todas(); } catch { planesAlm = almacenMemoria("id"); }
let mapaMarcas = new Map((await marcas.lista()).map((m) => [m.clave, m]));
const planActivo = async () => { for (const p of await planesAlm.todas()) { const n = normalizarPlan(p); if (n) return n; } return null; };

function aviso(texto) {
  const a = $("#aviso"); a.textContent = texto; a.hidden = false;
  clearTimeout(aviso.t); aviso.t = setTimeout(() => (a.hidden = true), 2600);
}

// ---------- Hoja inferior ----------
let alCerrarHoja = null;
let ocultarHoja;
function abrirHoja(titulo, contenido, { subtitulo } = {}) {
  clearTimeout(ocultarHoja);
  liberarVisor?.(); liberarVisor = null;
  hoja.replaceChildren(
    h("div", { class: "hoja-asa", "aria-hidden": "true" }),
    h("div", { class: "hoja-cab" },
      h("div", {}, h("h2", { id: "hoja-titulo" }, titulo), subtitulo ? h("p", { class: "hoja-sub" }, subtitulo) : null),
      h("button", { class: "boton-icono", "aria-label": "Cerrar", onclick: () => cerrarHoja() }, "✕")),
    h("div", { class: "hoja-cuerpo" }, contenido));
  hoja.setAttribute("aria-labelledby", "hoja-titulo");
  if (!alCerrarHoja) { const volver = document.activeElement; alCerrarHoja = () => volver?.focus?.({ preventScroll: true }); }
  hoja.hidden = false; fondoHoja.hidden = false;
  requestAnimationFrame(() => { hoja.classList.add("abierta"); fondoHoja.classList.add("abierto"); });
  hoja.querySelector(".hoja-cuerpo").scrollTop = 0;
  if (!history.state?.hoja) history.pushState({ hoja: true }, "");
  hoja.querySelector("button").focus({ preventScroll: true });
}
function confirmarHoja(titulo, mensaje, textoConfirmar, alConfirmar) {
  abrirHoja(titulo, [
    h("p", { class: "hoja-texto" }, mensaje),
    h("div", { class: "columna" },
      h("button", { class: "boton peligro-lleno", type: "button", onclick: async () => { cerrarHoja(); await alConfirmar(); } }, textoConfirmar),
      h("button", { class: "boton-sec", type: "button", onclick: () => cerrarHoja() }, "Cancelar")),
  ]);
}
function cerrarHoja(desdeHistorial = false) {
  if (hoja.hidden) return;
  liberarVisor?.(); liberarVisor = null;
  hoja.classList.remove("abierta"); fondoHoja.classList.remove("abierto");
  clearTimeout(ocultarHoja); ocultarHoja = setTimeout(() => { hoja.hidden = true; fondoHoja.hidden = true; }, 200);
  if (!desdeHistorial && history.state?.hoja) history.back();
  alCerrarHoja?.(); alCerrarHoja = null;
}
fondoHoja.addEventListener("click", () => cerrarHoja());
/** Cierra la hoja y después navega (espera a que el historial vuelva atrás). */
function irDesdeHoja(hash) {
  const ir = () => {
    if (location.hash === hash) enrutar();
    else location.hash = hash;
  };
  if (history.state?.hoja) {
    addEventListener("popstate", () => setTimeout(ir, 0), { once: true });
    cerrarHoja();
  } else {
    cerrarHoja();
    ir();
  }
}
addEventListener("popstate", () => cerrarHoja(true));
addEventListener("keydown", (e) => { if (e.key === "Escape") cerrarHoja(); });

const NIVELES = { 1: "Aclaración", 2: "Contexto", 3: "Desarrollo de los hechos" };
function detalleFuentes(fuentes, abrirOriginal) {
  if (!fuentes?.length) return null;
  return h("details", { class: "estudio-fuente" }, h("summary", {}, "Ver fuente"),
    fuentes.map((campos) => h("p", {}, campos.filter((x) => typeof x === "string" && x.trim() && !/^(null|undefined)$/i.test(x.trim())).join("  "))),
    abrirOriginal ? h("button", { class: "chip", onclick: abrirOriginal }, "Leer en la obra") : null);
}

let liberarVisor = null;
let retornoDeCita = null;
let posicionAlVolverDeEstudio = null;
function abrirCitaEnLectura(href) {
  const origen = `#/leer/${estado.libro}/${estado.cap}`;
  const y = scrollY;
  abrirCitaEnBiblia(href, () => {
    posicionAlVolverDeEstudio = { href: origen, y };
    if (location.hash === origen) enrutar();
    else location.hash = origen;
  });
}
function cabeceraDeEstudio(libro, version) {
  const res = resumenVersionLibro(libro, version);
  const perfil = res?.perfil ?? perfilDeVersion(version);
  const info = infoLibro(libro);
  return h("details", { class: "cabecera-estudio" },
    h("summary", { class: "cabecera-estudio-resumen" },
      h("div", { class: "cabecera-estudio-info" },
        h("span", { class: "estudio-version-pill" }, `Estudio detallado  ${perfil.id}`),
        h("span", { class: "estudio-disponible" }, res ? `${res.genero}  ${perfil.enfoque}` : perfil.enfoque)),
      h("span", { class: "estudio-disponible" }, info.nombre + "  " + info.capitulos + (info.capitulos === 1 ? " capítulo" : " capítulos"))),
    res ? h("div", { class: "cabecera-estudio-detalle" },
      h("p", { class: "lectura-estudio-texto" }, h("strong", {}, `Cómo leer ${info.nombre} (${res.genero}): `), res.claveGenero),
      res.rasgos.map(r => h("p", { class: "lectura-estudio-texto" }, r)),
      h("p", { class: "tenue", style: "margin:.35rem 0 0;font-size:.82em" }, "Extensión comparada: " + res.comparativa)) : null);
}
let volverDesdeObra = null;

function abrirCitaDelAudio(clave) {
  const [, libro, cap, versiculo] = clave.split(".");
  const destino = `#/leer/${libro}/${cap}/${versiculo}`;
  const origen = location.hash;
  const id = /^#\/notas\/doc\/([^/]+)$/.exec(origen)?.[1];
  const y = scrollY;
  if (volverDesdeObra) abrirCitaEnBiblia(destino, volverDesdeObra());
  else if (id) abrirCitaEnBiblia(destino, () => {
    posicionDocumento = { id: decodeURIComponent(id), y };
    location.hash = origen;
  });
  else irDesdeHoja(destino);
}

function abrirCitaEnBiblia(href, volver) {
  retornoDeCita = { href, volver };
  irDesdeHoja(href);
}

async function abrirObra(id, pagina = 1, volver, tituloRecurso) {
  const cuerpo = h("div", {}, h("p", { class: "tenue" }, "Abriendo la obra…"));
  abrirHoja("Biblioteca", cuerpo);
  try {
    const catalogo = await catalogoBiblioteca();
    const obra = catalogo[id];
    if (!obra || !cuerpo.isConnected) return;
    const visor = lectorObra({ id, paginaInicial: pagina, titulo: obra[0], tituloRecurso, paginas: obra[2], indice: obra[3], h, cerrar: volver,
      abrirCita: (href, paginaOrigen) => abrirCitaEnBiblia(href, () => abrirObra(id, paginaOrigen, volver, tituloRecurso)),
    });
    cuerpo.replaceChildren(visor.panel);
    volverDesdeObra = () => {
      const paginaOrigen = visor.paginaVisible();
      return () => abrirObra(id, paginaOrigen, volver, tituloRecurso);
    };
    liberarVisor = () => {
      volverDesdeObra = null;
      visor.destruir();
    };
    await visor.iniciar();
  } catch {
    cuerpo.replaceChildren(h("p", { class: "vacio" }, "No se pudo abrir la obra."));
  }
}

function abrirLamina(titulo, tipo, numero, descripcion, volver) {
  const imagen = h("img", { class: "biblioteca-pagina", src: `biblioteca/h${numero}.jpg`, alt: titulo, style: "width:100%" });
  let ancho = 100;
  const ampliar = (cambio) => { ancho = Math.min(300, Math.max(100, ancho + cambio)); imagen.style.width = ancho + "%"; };
  abrirHoja(titulo, [
    volver ? h("button", { class: "volver", onclick: volver }, "‹ Volver al estudio") : null,
    h("p", { class: "hoja-texto" }, descripcion),
    h("div", { class: "biblioteca-controles" },
      h("button", { class: "chip", "aria-label": "Alejar", onclick: () => ampliar(-25) }, "−"),
      h("button", { class: "chip", "aria-label": "Ampliar", onclick: () => ampliar(25) }, "+")),
    h("div", { class: "biblioteca-canvas" }, imagen),
    detalleFuentes([["Biblia de Estudio Apologética", "Lámina original"]]),
  ], { subtitulo: tipo });
}

function botonRecurso([titulo, tipo, id, pagina, , descripcion], volver) {
  return h("button", { class: "resultado", onclick: () => id === "h" ? abrirLamina(titulo, tipo, pagina, descripcion, volver) : abrirObra(id, pagina, volver, titulo) },
    h("span", { class: "ref" }, titulo, h("span", { class: "tipo" }, tipo)),
    h("span", { class: "frag" }, descripcion));
}

async function pintarBiblioteca() {
  const listado = h("div", { class: "pantalla" }, h("p", { class: "tenue" }, "Abriendo la biblioteca…"));
  vista.replaceChildren(listado);
  try {
    const [catalogo, recursos] = await Promise.all([catalogoBiblioteca(), recursosBiblioteca()]);
    reemplazar(listado,
      h("button", { class: "boton ancho guia-acceso", onclick: () => panelGuia.portada() }, "Guías de estudio"),
      h("button", { class: "boton-sec ancho ml-acceso", onclick: () => abrirMisLibros() }, "Mis libros (PDF)"),
      h("h2", {}, "Mapas, cuadros, itinerarios y cronologías"),
      recursos.map((recurso) => botonRecurso(recurso)),
      h("h2", {}, "Obras de estudio"),
      Object.entries(catalogo).map(([id, [titulo, desc, paginas]]) => h("button", { class: "resultado",
        onclick: () => abrirObra(id) },
        h("span", { class: "ref" }, titulo, h("span", { class: "tipo" }, `${paginas} págs.`)),
        h("span", { class: "frag" }, desc))),
      h("button", { class: "resultado", onclick: () => abrirColeccionHolman() },
        h("span", { class: "ref" }, "Biblia de Estudio Apologética"),
        h("span", { class: "frag" }, "Introducciones, artículos y notas en español")));
  } catch {
    listado.replaceChildren(h("p", { class: "vacio" }, "No se pudo abrir la biblioteca."));
  }
}

let coleccionHolman;
async function abrirColeccionHolman() {
  const cuerpo = h("div", { class: "biblioteca-lista" }, h("p", { class: "tenue" }, "Abriendo la colección…"));
  abrirHoja("Biblia de Estudio Apologética", cuerpo);
  try {
    coleccionHolman ??= fetch("biblioteca/holman.json").then(r => {
      if (!r.ok) throw new Error();
      return r.json();
    }).catch(e => { coleccionHolman = null; throw e; });
    const datos = await coleccionHolman;
    const buscar = h("input", { class: "caja-busqueda", type: "search", "aria-label": "Buscar en Holman",
      placeholder: "Buscar en la colección…", oninput: () => mostrar() });
    const tipo = h("select", { class: "biblioteca-indice", "aria-label": "Tipo de recurso", onchange: () => mostrar() },
      h("option", { value: "" }, "Todo el material adicional"),
      ["Introducción", "Artículo", "Pasaje en contexto", "Nota"].map(t => h("option", { value: t }, t)));
    const lista = h("div", {});
    function mostrar() {
      const q = buscar.value.trim().toLocaleLowerCase("es");
      const filas = datos.filter(([k,t,txt]) => (!tipo.value || tipo.value === k) &&
        (!q || (t + " " + txt).toLocaleLowerCase("es").includes(q)));
      lista.replaceChildren(h("p", { class: "tenue" }, `${filas.length} resultados`));
      let hasta = 0;
      const mas = h("button", { class: "boton-sec", onclick: avanzar }, "Ver más");
      function avanzar() {
        mas.remove();
        const bloque = filas.slice(hasta, hasta + 25);
        lista.append(...bloque.map(([k,t,txt,autor,loc]) => h("button", { class: "resultado", onclick: () => {
          abrirHoja(t, [h("button", { class: "volver", onclick: abrirColeccionHolman }, "‹ Volver a la colección"),
            prepararLectura(txt).map(v => h("p", { class: "hoja-texto" }, v)),
            detalleFuentes([["Biblia de Estudio Apologética", autor, loc]])], { subtitulo: k + "  Traducción de estudio" });
        } }, h("span", { class: "ref" }, t, h("span", { class: "tipo" }, k)))));
        hasta += bloque.length;
        if (hasta < filas.length) lista.append(mas);
      }
      avanzar();
    }
    cuerpo.replaceChildren(h("a", { class: "chip", href: "#/buscar/estudios", onclick: e => {
      e.preventDefault(); irDesdeHoja("#/buscar/estudios");
    } }, "Buscar en las fichas bíblicas"), buscar, tipo, lista);
    mostrar();
  } catch {
    cuerpo.replaceChildren(h("p", { class: "vacio" }, "No se pudo abrir la colección."));
  }
}

function enlaceDeEstudio(clave, volver) {
  const [b, c, v] = clave.split(".");
  const destino = `#/leer/${b}/${c}/${v}`;
  return h("button", { class: "chip", onclick: async () => {
    const panel = h("div", {}, h("p", { class: "tenue" }, "Abriendo la referencia…"));
    abrirHoja(etiqueta(b, +c, +v), panel, { subtitulo: "Referencia relacionada  " + estado.version });
    let versos = [];
    try { versos = textoDeRango(await textosDe(estado.version), b, +c, +v); } catch {}
    panel.replaceChildren(
      h("p", { class: "hoja-texto" }, versos.map(x => x.texto).join(" ") || "El versículo no figura en esta traducción."),
      h("div", { class: "columna" },
        h("button", { class: "boton-sec ancho", onclick: volver }, "‹ Volver al estudio"),
        h("button", { class: "boton-sec ancho", onclick: () => {
          if (location.hash === destino) cerrarHoja();
          else irDesdeHoja(destino);
        } }, "Abrir en la Biblia")));
  } }, etiqueta(b, +c, +v));
}

function abrirConcepto(id, libro, cap, v, fin) {
  const ficha = conceptoPorId.get(id);
  if (!ficha) return;
  const contexto = ficha.pasajes.find(([b,c,d,h]) => b === libro && c === cap && d <= fin && h >= v);
  const referencia = ([b,c,d,h]) => h === d ? etiqueta(b,c,d) : etiquetaDeEstudio(b,c,d,c,h);
  const enlaces = refs => h("div", { class: "chips" }, refs.map(ref =>
    h("button", { class: "chip", onclick: () => irDesdeHoja(`#/leer/${ref[0]}/${ref[1]}/${ref[2]}`) }, referencia(ref))));
  abrirHoja(ficha.nombre, h("section", { class: "panel-estudio" },
    contexto ? h("article", { class: "estudio-ficha contexto-concepto" },
      h("div", { class: "estudio-ref" }, "En este pasaje  " + referencia(contexto)),
      h("h3", {}, contexto[4]), h("p", { class: "hoja-texto" }, contexto[5])) : null,
    ficha.explicacion.map(([titulo, texto, refs]) => h("article", { class: "estudio-ficha" },
      h("h3", {}, titulo), h("p", { class: "hoja-texto" }, texto), enlaces(refs))),
    id === "arca-pacto" ? h("article", { class: "estudio-ficha" },
      h("a", { href: "https://commons.wikimedia.org/wiki/File:Ark-of-covenant.jpg", target: "_blank", rel: "noopener noreferrer" }, "Ver foto de una réplica en el navegador"),
      h("p", { class: "tenue" }, "Suseno  Wikimedia Commons  CC BY-SA 3.0. El enlace requiere internet.")) : null,
    ficha.pasajes.length ? h("article", { class: "estudio-ficha" }, h("h3", {}, "Seguí el tema en la Biblia"),
      enlaces(ficha.pasajes)) : null,
    h("button", { class: "boton-sec ancho", onclick: () => abrirEstudio(libro,cap,v,fin) }, "Ver los comentarios del versículo"),
  ), { subtitulo: ficha.breve });
}

function abrirBosquejo(libro, cap, tramos, version) {
  abrirHoja("Bosquejo del capítulo", h("div", { class: "bosquejo-lista" },
    tramos.map(([desde, hasta, titulo, detalle]) => h("article", { class: "estudio-ficha" },
      h("div", { class: "estudio-ref" }, etiquetaDeEstudio(libro, cap, desde, cap, hasta)),
      h("h3", {}, titulo),
      detalle ? h("p", { class: "hoja-texto" }, detalle) : null,
      h("div", { class: "chips" },
        h("button", { class: "chip", onclick: () => {
          if (location.hash === `#/leer/${libro}/${cap}/${desde}`) {
            cerrarHoja();
            document.getElementById("v" + desde)?.scrollIntoView({ block:"center" });
          } else irDesdeHoja(`#/leer/${libro}/${cap}/${desde}`);
        } }, "Ir al texto"),
        h("button", { class: "chip", onclick: () => abrirEstudio(libro, cap, desde, hasta, undefined, version) }, "Estudiar este tramo")))),
  ), { subtitulo: etiquetaDelCapitulo(libro, cap) });
}

async function abrirEstudio(libro, cap, desde, hasta = desde, tabInicial, versionElegida = estado.version) {
  const versionCitacion = versiones.some(x => x.id === versionElegida) ? versionElegida : estado.version;
  const subtitulo = desde ? etiquetaDeEstudio(libro, cap, desde, cap, hasta) : etiquetaDelCapitulo(libro, cap);
  const cuerpo = h("section", { class: "panel-estudio" }, h("p", { class: "tenue" }, "Abriendo el material…"));
  abrirHoja("Estudio", cuerpo, { subtitulo });
  try {
    const [datos, materialLibro, lectura] = await Promise.all([
      estudioDelLibro(libro), materialDe(libro), cargarLecturaEstudio(libro).catch(() => null),
    ]);
    const finCapitulo = desde ? hasta : Math.max(1, ultimoVersiculo(await textosDe(versionCitacion), libro, cap));
    const registros = ordenarComentarios(entradasDelPasaje(datos, cap, desde, hasta), cap, desde || 1, finCapitulo, versionCitacion);
    const originales = (materialLibro?.anadidos ?? []).filter((a) => a.cap === cap && (!desde || (a.vIni <= hasta && a.vFin >= desde)));

    const parrafos = [];
    const vistos = new Set();
    const agregar = (txt) => {
      const limpio = aclararTexto(txt);
      if (!limpio) return;
      for (const p of prepararLectura(limpio)) {
        const k = p.slice(0, 80).toLowerCase();
        if (!p || vistos.has(k)) continue;
        vistos.add(k);
        parrafos.push(p);
      }
    };

    explicacionesDe(libro, cap, desde, hasta).forEach(([,,, detalle]) => agregar(detalle));
    registros.forEach(([,,,,,,, texto]) => agregar(texto));
    originales.forEach((a) => agregar(a.texto));

    if (!parrafos.length) {
      const tramoCercano = desde && bosquejoDe(libro, cap, lectura?.capitulos?.[cap - 1])
        .find(([d, f]) => d <= desde && f >= hasta && (d < desde || f > hasta));
      reemplazar(cuerpo,
        h("p", { class: "tenue" }, "Este pasaje no tiene comentarios vinculados."),
        tramoCercano ? h("button", { class: "chip", onclick: () => abrirEstudio(libro, cap, tramoCercano[0], tramoCercano[1], undefined, versionCitacion) },
          "Estudiar el tramo  " + etiquetaDeEstudio(libro, cap, tramoCercano[0], cap, tramoCercano[1])) : null);
      return;
    }

    reemplazar(cuerpo, parrafos.map((p) => h("p", { class: "hoja-texto" }, p)));
  } catch {
    cuerpo.replaceChildren(h("p", { class: "vacio" }, "No se pudo abrir el material de estudio."),
      h("button", { class: "boton-sec", onclick: () => abrirEstudio(libro, cap, desde, hasta) }, "Volver a intentar"));
  }
}

async function leerPasaje([b, c, v, e], version = estado.version) {
  try {
    const filas = textoDeRango(await textosDe(version), b, c, v, e);
    return filas.map(x => x.texto).join(" ") || "El pasaje no figura en esta traducción.";
  } catch { return "No se pudo abrir el pasaje en esta traducción."; }
}
const panelGuia = crearPanelGuia({
  h, hoja: abrirHoja, abrirEstudio, abrirObra, versiones: () => versiones, leer: leerPasaje,
  recursos: recursosBiblioteca, catalogo: catalogoBiblioteca, abrirRecurso: (r, volver) => {
    const [titulo, tipo, id, pagina, , descripcion] = r;
    if (id === "h") abrirLamina(titulo, tipo, pagina, descripcion, volver);
    else abrirObra(id, pagina, volver, titulo);
  },
  buscarObras: buscarColeccion,
  buscarBiblia: async (q, b) => {
    const index = await indiceDe(estado.version);
    const r = buscarEnBiblia(q, index, { modo: "exacta", limite: index.claves.length });
    return r.resultados.filter(x => !b || x.libro === b).slice(0, 18).map(x =>
      [[x.libro, x.cap, x.v, x.v], x.fragmento.antes + x.fragmento.hit + x.fragmento.despues]);
  },
  buscarNotas: async (q, b) => {
    const normal = x => String(x ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const [propias, docs] = await Promise.all([notas.lista(), documentos.lista()]);
    const salida = propias.flatMap(x => {
      const [l,c,v] = x.clave.split(".");
      return (!b || b===l) && normal(x.texto).includes(q) ?
        [[etiqueta(l,+c,+v), x.texto.slice(0,150), () => irDesdeHoja(`#/leer/${l}/${c}/${v}`)]] : [];
    });
    for (const d of docs) {
      if (b && !d.vinculos?.some(k => k.startsWith(b + "."))) continue;
      if (normal(d.titulo + " " + textoPlano(d.html)).includes(q)) salida.push([d.titulo || "Nota",
        textoPlano(d.html).slice(0, 150), () => irDesdeHoja(`#/notas/doc/${d.id}`)]);
    }
    for (const c of leerMesa().cuadernos) {
      if (b && !c.elementos.some(e => e.ref?.[0] === b)) continue;
      if (normal(c.titulo + " " + c.borrador + " " + c.elementos.map(e => e.titulo + " " + e.cuerpo).join(" ")).includes(q)) {
        salida.push([c.titulo, "Cuaderno de estudio", () => panelGuia.cuadernos(() => panelGuia.buscarTodo(q))]);
      }
    }
    return salida.slice(0,18);
  },
  exportar: (titulo, borrador, items) => {
    const html = borrador.split(/\n+/).map(t => h("p", {}, t).outerHTML).join("") +
      (items.length ? h("h2", {}, "Pasajes y materiales").outerHTML : "") +
      items.map(e => h("h3", {}, e.titulo).outerHTML + h("p", {}, e.cuerpo).outerHTML +
        h("p", {}, [e.ref ? refTexto(e.ref) : "", e.fuente].filter(Boolean).join("  ")).outerHTML).join("");
    menuExportar({ titulo, html });
  },
  aviso,
});

function hojaFuente(a, libroId) {
  abrirHoja(NIVELES[a.nivel], [
    h("p", { class: "hoja-texto an-nivel-" + a.nivel }, aclararTexto(a.texto)),
    detalleFuentes(a.fuentes.map((f) => [f.libro, f.pagina, f.archivo && !f.libro ? f.archivo : ""])),
  ], { subtitulo: etiqueta(libroId, a.cap, a.vIni) + (a.vFin > a.vIni ? "–" + a.vFin : "") });
}
function hojaAlusion(a, libroId) {
  abrirHoja("Alusión a Jesús", [
    h("p", { class: "hoja-texto destacado" }, `«${a.ancla}»`),
    h("p", { class: "tenue" }, TIPOS_ALUSION[a.tipo]),
    a.nota ? h("p", { class: "hoja-texto" }, aclararTexto(a.nota)) : null,
  ], { subtitulo: etiqueta(libroId, a.cap, a.vIni) + (a.vFin > a.vIni ? "–" + a.vFin : "") });
}
function hojaFicha(f, libroId, porId) {
  const lugares = f.dondeAparece.slice(0, 40);
  abrirHoja(f.nombre, [
    h("button", { class: "boton-sec ancho", onclick: () => irDesdeHoja(`#/personaje/${encodeURIComponent(f.nombre)}`) }, `Todo sobre ${f.nombre} en la Biblia ›`),
    f.resumen ? h("p", { class: "hoja-texto destacado" }, f.resumen) : null,
    f.historia ? [h("h3", {}, "Historia"), ...f.historia.split(/\n{2,}/).map((p) => h("p", { class: "hoja-texto" }, p))] : null,
    lugares.length ? [h("h3", {}, "Dónde aparece"), h("div", { class: "chips" }, lugares.map((d) =>
      h("button", { class: "chip", onclick: () => irDesdeHoja(`#/leer/${libroId}/${d.cap}${d.v ? "/" + d.v : ""}`) }, `${nombreLibro(libroId)} ${d.cap}${d.v ? ":" + d.v : ""}`)))] : null,
    f.relaciones.length ? [h("h3", {}, "Relaciones"), h("div", { class: "chips" }, f.relaciones.map((r) => {
      const otra = porId?.get(r);
      return otra ? h("button", { class: "chip", onclick: () => hojaFicha(otra, libroId, porId) }, otra.nombre) : h("span", { class: "chip estatico" }, r);
    }))] : null,
  ], { subtitulo: etiquetaFicha(f.tipo) });
}

// ---------- Barra superior ----------
function alternarModoEnfoque(valor = !estado.modoEnfoque) {
  estado.modoEnfoque = valor;
  pref.poner("modoEnfoque", estado.modoEnfoque);
  document.body.classList.toggle("en-enfoque", estado.modoEnfoque);
}

function pintarBarra(ruta) {
  document.body.classList.toggle("en-lectura", ruta === "leer");
  if (ruta !== "notas") document.body.classList.remove("editando-nota");
  if (ruta !== "leer") { barra.replaceChildren(h("h1", { class: "titulo-seccion" }, { devocionales: "Devocional diario", estudio: "Centro de estudio", buscar: "Buscar", notas: "Mis notas", ajustes: "Ajustes", biblioteca: "Biblioteca", plan: "Plan de lectura", personaje: "Personaje o lugar" }[ruta])); return; }
  const sel = h("select", { class: "sel-version", "aria-label": "Versión", onchange: (e) => { estado.version = e.target.value; pref.poner("version", estado.version); pintarLectura(true); } },
    versiones.map((v) => h("option", { value: v.id, selected: v.id === estado.version }, v.id)));
  const filaPasaje = h("div", { class: "barra-fila-pasaje", role: "group", "aria-label": "Elegir pasaje" },
    h("button", { class: "boton-pasaje-parte libro", type: "button", onclick: () => abrirSelector("libro"), "aria-label": "Elegir libro" }, nombreLibro(estado.libro)),
    h("button", { class: "boton-pasaje-parte cap", type: "button", onclick: () => abrirSelector("cap"), "aria-label": "Elegir capítulo" }, `Cap. ${estado.cap}`),
    h("button", { class: "boton-pasaje-parte vers", type: "button", onclick: () => abrirSelector("vers"), "aria-label": "Elegir versículo" }, `Ver. ${estado.versActual || estado.verso || 1}`),
  );
  const filaControles = h("div", { class: "barra-fila-controles" },
    h("label", { class: "envoltura-sel" }, sel),
    h("div", { class: "barra-ctrl-der" },
      h("button", { class: "interruptor" + (estado.capas ? " activo" : ""), type: "button", "aria-pressed": String(estado.capas), "aria-label": "Modo Estudio",
        onclick: (e) => { estado.capas = !estado.capas; pref.poner("capas", estado.capas); e.currentTarget.classList.toggle("activo", estado.capas); e.currentTarget.setAttribute("aria-pressed", String(estado.capas)); pintarLectura(true); } },
        h("span", { class: "pista", "aria-hidden": "true" }, h("span", { class: "perilla" })), h("span", { class: "rotulo" }, "Estudio")),
      h("button", {
        class: "boton-icono boton-enfoque" + (estado.modoEnfoque ? " activo" : ""),
        type: "button",
        "aria-pressed": String(estado.modoEnfoque),
        "aria-label": estado.modoEnfoque ? "Cambiar a lectura continua" : "Activar modo enfoque por versículo",
        title: estado.modoEnfoque ? "Modo Enfoque (activo)" : "Modo Enfoque",
        onclick: () => {
          alternarModoEnfoque();
          pintarBarra("leer");
          pintarLectura(true);
        },
      }, "◫"),
      h("button", { class: "boton-icono boton-lectura", type: "button", "aria-label": "Lectura: letra, pantalla encendida, plan y marcados", title: "Lectura", onclick: hojaLectura }, "Aa"),
    ),
  );
  barra.replaceChildren(filaPasaje, filaControles);
}

function abrirSelector(pasoInicial = "libro") {
  const cuerpo = h("div", {});
  let selLibro = infoLibro(estado.libro) || CANON[0];
  let selCap = estado.cap || 1;
  let selVers = Number(estado.versActual || estado.verso || 1);
  let pasoActual = pasoInicial;
  const resetScroll = () => {
    const hc = hoja?.querySelector(".hoja-cuerpo");
    if (hc) hc.scrollTop = 0;
  };

  const barraPasos = () => h("div", { class: "sel-pasos", role: "tablist", "aria-label": "Selector de pasaje" },
    h("button", {
      class: "sel-paso" + (pasoActual === "libro" ? " activo" : ""),
      type: "button",
      role: "tab",
      "aria-selected": String(pasoActual === "libro"),
      onclick: () => mostrarLibros(),
    }, h("span", {}, "Libro"), h("strong", {}, selLibro.nombre)),
    h("button", {
      class: "sel-paso" + (pasoActual === "cap" ? " activo" : ""),
      type: "button",
      role: "tab",
      "aria-selected": String(pasoActual === "cap"),
      onclick: () => capitulos(selLibro),
    }, h("span", {}, "Capítulo"), h("strong", {}, String(selCap))),
    h("button", {
      class: "sel-paso" + (pasoActual === "vers" ? " activo" : ""),
      type: "button",
      role: "tab",
      "aria-selected": String(pasoActual === "vers"),
      onclick: () => versiculos(selLibro, selCap),
    }, h("span", {}, "Versículo"), h("strong", {}, selLibro.id === estado.libro && selCap === estado.cap ? String(selVers) : "Elegir")),
  );

  const libros = (lista) => h("div", { class: "grilla-libros" }, lista.map((b) =>
    h("button", {
      class: "celda" + (b.id === selLibro.id ? " actual" : ""),
      type: "button",
      onclick: () => {
        selLibro = b;
        selCap = 1;
        capitulos(b);
      },
    }, b.nombre)));

  const recientes = pref.leer("pasajesRecientes", []);
  const recientesEl = recientes.length ? [
    h("h3", {}, "Recientes"),
    h("div", { class: "chips-recientes" }, recientes.map((r) =>
      h("button", { class: "chip", type: "button", onclick: () => irDesdeHoja(`#/leer/${r.libro}/${r.cap}`) }, `${nombreLibro(r.libro)} ${r.cap}`))),
  ] : [];

  const mostrarLibros = () => {
    pasoActual = "libro";
    cuerpo.replaceChildren(
      barraPasos(),
      ...recientesEl,
      h("h3", {}, "Antiguo Testamento"),
      libros(CANON.filter((b) => b.at)),
      h("h3", {}, "Nuevo Testamento"),
      libros(CANON.filter((b) => !b.at)),
    );
    resetScroll();
  };

  const versiculos = async (b, cap) => {
    selLibro = b;
    selCap = cap;
    pasoActual = "vers";
    cuerpo.replaceChildren(
      barraPasos(),
      h("button", { class: "boton ancho", type: "button", onclick: () => irDesdeHoja(`#/leer/${b.id}/${cap}`) }, `Leer ${b.nombre} ${cap} completo`),
      h("p", { class: "tenue" }, "Cargando versículos…"),
    );
    resetScroll();
    let vers = [];
    try { vers = versiculosDeCapitulo(await textosDe(estado.version), b.id, cap); } catch {}
    if (!vers.length) {
      for (const v of versiones) {
        if (v.id === estado.version) continue;
        try { vers = versiculosDeCapitulo(await textosDe(v.id), b.id, cap); if (vers.length) break; } catch {}
      }
    }
    const lista = vers.length
      ? vers.map((x) => h("button", { class: "celda" + (b.id === estado.libro && cap === estado.cap && x.v === selVers ? " actual" : ""), type: "button", onclick: () => { estado.versActual = x.v; irDesdeHoja(`#/leer/${b.id}/${cap}/${x.v}`); } }, x.vFin > x.v ? `${x.v}-${x.vFin}` : x.v))
      : Array.from({ length: 50 }, (_, i) => h("button", { class: "celda", type: "button", onclick: () => irDesdeHoja(`#/leer/${b.id}/${cap}/${i + 1}`) }, i + 1));
    cuerpo.replaceChildren(
      barraPasos(),
      h("button", { class: "boton ancho", type: "button", onclick: () => irDesdeHoja(`#/leer/${b.id}/${cap}`) }, `Leer ${b.nombre} ${cap} completo`),
      h("h3", {}, "Elegí el versículo"),
      h("div", { class: "grilla-caps" }, lista),
    );
  };

  const capitulos = (b) => {
    selLibro = b;
    pasoActual = "cap";
    if (selCap > b.capitulos) selCap = 1;
    cuerpo.replaceChildren(
      barraPasos(),
      h("h3", {}, `Capítulos de ${b.nombre}`),
      h("div", { class: "grilla-caps" }, Array.from({ length: b.capitulos }, (_, i) =>
        h("button", {
          class: "celda" + (b.id === estado.libro && i + 1 === estado.cap ? " actual" : ""),
          type: "button",
          onclick: () => versiculos(b, i + 1),
        }, i + 1))),
    );
    resetScroll();
  };

  if (pasoInicial === "cap") capitulos(selLibro);
  else if (pasoInicial === "vers") versiculos(selLibro, selCap);
  else mostrarLibros();
  abrirHoja("Elegí el pasaje", cuerpo);
  hoja.querySelector(".celda.actual")?.scrollIntoView({ block: "center" });
}

function hojaLectura() {
  const valor = h("span", { class: "valor" }, estado.letra);
  const tam = (d) => { estado.letra = Math.min(32, Math.max(15, estado.letra + d)); pref.poner("letra", estado.letra); aplicarAspecto(); valor.textContent = estado.letra; };
  const pant = h("button", { class: "interruptor" + (estado.pantallaEncendida ? " activo" : ""), "aria-pressed": String(estado.pantallaEncendida), onclick: async (e) => {
    estado.pantallaEncendida = !estado.pantallaEncendida; pref.poner("pantallaEncendida", estado.pantallaEncendida);
    e.currentTarget.classList.toggle("activo", estado.pantallaEncendida); e.currentTarget.setAttribute("aria-pressed", String(estado.pantallaEncendida));
    if (!(await aplicarPantalla()) && estado.pantallaEncendida) aviso("Este dispositivo no permite mantener la pantalla encendida.");
  } }, h("span", { class: "pista", "aria-hidden": "true" }, h("span", { class: "perilla" })), h("span", { class: "rotulo" }, "Mantener la pantalla encendida"));
  abrirHoja("Lectura", [
    h("h3", {}, "Tamaño de letra"),
    h("div", { class: "fila-tam" }, h("button", { class: "boton-sec", "aria-label": "Achicar letra", onclick: () => tam(-1) }, "A−"), valor, h("button", { class: "boton-sec", "aria-label": "Agrandar letra", onclick: () => tam(1) }, "A+")),
    h("h3", {}, "Pantalla"),
    h("button", { class: "interruptor" + (estado.modoEnfoque ? " activo" : ""), "aria-pressed": String(estado.modoEnfoque), onclick: (e) => {
      alternarModoEnfoque();
      e.currentTarget.classList.toggle("activo", estado.modoEnfoque);
      e.currentTarget.setAttribute("aria-pressed", String(estado.modoEnfoque));
      pintarBarra("leer");
      pintarLectura(true);
    } }, h("span", { class: "pista", "aria-hidden": "true" }, h("span", { class: "perilla" })), h("span", { class: "rotulo" }, "Modo Enfoque (versículo por versículo)")),
    pant,
    h("h3", {}, "Más"),
    h("div", { class: "columna" },
      h("button", { class: "boton-sec", onclick: () => panelGuia.portada() }, "Guías"),
      h("button", { class: "boton-sec", onclick: async () => {
        const { libro, cap, version } = estado;
        elegirRango(libro, cap, versiculosDeCapitulo(await textosDe(version), libro, cap));
      } }, "Elegir pasaje"),
      h("button", { class: "boton-sec", onclick: () => irDesdeHoja("#/plan") }, "Plan de lectura"),
      h("button", { class: "boton-sec", onclick: () => { estado.pestanaNotas = "marcados"; irDesdeHoja("#/notas"); } }, "Favoritos y resaltados")),
  ]);
}

// ---------- Devocional diario ----------
async function pintarDevocional() {
  let lista = [];
  try {
    const r = await fetch("material/devocionales.json", { cache: "no-cache" });
    if (r.ok) {
      const raw = await r.json();
      lista = Array.isArray(raw) ? raw.filter(x => x && x.titulo && x.texto) : normalizarDevocionales(raw);
    }
  } catch {}
  if (!location.hash.startsWith("#/devocionales")) return;
  if (!lista.length) { vista.replaceChildren(h("div", { class: "pantalla devocional" }, h("p", { class: "vacio" }, "Tu devocional diario va a aparecer acá. Todavía no hay contenido cargado."))); return; }

  const ahora = new Date();
  const mesNom = new Intl.DateTimeFormat("es-AR", { month: "long" }).format(ahora).toLowerCase();
  const claveHoy = `${ahora.getDate()} de ${mesNom}`;
  const d = lista.find(x => String(x.fecha || "").toLowerCase() === claveHoy) || lista[indiceDeHoy(lista)];
  const url = d.cita ? enlaceCita(d.cita) : null;
  const fechaHoy = new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", month: "long" }).format(ahora);
  const palabras = String(d.texto || "").trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.round(palabras / 180));
  const textoVoz = [d.titulo, d.versiculo, d.cita, d.texto].filter(Boolean).join(". ");
  const copiarDev = async () => {
    const txt = [d.titulo, d.versiculo ? `«${d.versiculo}»` : "", d.cita, "", d.texto, "", ""].filter(Boolean).join("\n");
    const ok = await copiarAlPortapapeles(txt);
    aviso(ok ? "Devocional copiado." : "No se pudo copiar.");
  };

  vista.replaceChildren(
    h("article", { class: "pantalla devocional-pro" },
      h("div", { class: "dev-meta-top" },
        h("span", { class: "dev-pill-fecha" }, fechaHoy.charAt(0).toUpperCase() + fechaHoy.slice(1)),
        h("span", { class: "dev-lectura-min" }, `${mins} min de lectura`)),
      h("h2", { class: "dev-titulo" }, d.titulo),
      (d.versiculo || d.cita) ? h("blockquote", { class: "dev-verso-card" },
        d.versiculo ? h("p", { class: "dev-verso-texto" }, `«${d.versiculo}»`) : null,
        d.cita ? (url ? h("a", { class: "dev-verso-cita", href: url }, d.cita) : h("span", { class: "dev-verso-cita" }, d.cita)) : null) : null,
      h("div", { class: "dev-cuerpo" },
        parrafos(d.texto).map((p) => h("p", { class: "dev-parrafo" }, p))),
            h("div", { class: "dev-acciones" },
        escucharEstudio(textoVoz, "Escuchar devocional"),
        h("button", { class: "boton", type: "button", onclick: () => abrirHojaCompartirDevocional(d) }, "Compartir"),
        url ? h("a", { class: "boton-sec", href: url }, "Ir al pasaje") : null,
        h("button", { class: "boton-sec", type: "button", onclick: copiarDev }, "Copiar"))));
}


function abrirHojaCompartirDevocional(d) {
  const textoCompleto = String(d.texto || "").replace(/\s+/g, " ").trim();
  const extractoCorto = resumirEstudioCorto(textoCompleto, 340);
  const extractoLargo = resumirEstudioCorto(textoCompleto, 620);
  const dividirEnDos = (txt) => {
    const oraciones = txt.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [txt];
    if (oraciones.length < 2) {
      const mid = Math.floor(txt.length / 2);
      const sp = txt.indexOf(" ", mid);
      const cut = sp > 0 ? sp : mid;
      return [txt.slice(0, cut).trim(), txt.slice(cut).trim()];
    }
    const mitad = txt.length / 2;
    let p1 = "", i = 0;
    for (; i < oraciones.length - 1; i++) {
      const cand = (p1 + oraciones[i]).trim();
      if (cand.length >= mitad && p1.length > 0) break;
      p1 = cand + " ";
    }
    const p2 = oraciones.slice(i).join("").trim();
    return [p1.trim(), p2];
  };
  const [parte1, parte2] = dividirEnDos(textoCompleto);
  const cfg = {
    formato: "historia",
    colorAcento: "#8c5a32",
    colorFondo: "#f4ede1",
    colorTexto: "#1e1710",
    fuente: "editorial",
    grano: 10,
    firma: "Cielos Abiertos",
    calidad: "hd",
    tipoArchivo: "png",
    mostrarAutor: false,
    textoEditable: extractoCorto,
  };
  const canvas = h("canvas", { class: "preview-historia" });
  const dibujar = () => dibujarTarjetaDevocional({
    canvas,
    fecha: d.fecha || "",
    titulo: d.titulo || "",
    versiculo: d.versiculo || "",
    cita: d.cita || "",
    texto: cfg.textoEditable,
    autor: "",
    ...cfg,
  });

  const crearGrupo = (lista, actualFn, onPick) => {
    const cont = h("div", { class: "studio-pills" });
    const pintar = () => cont.replaceChildren(...lista.map(([id, label]) =>
      h("button", { type: "button", class: "studio-pill" + (actualFn() === id ? " activo" : ""),
        onclick: () => { onPick(id); pintar(); dibujar(); } }, label)));
    pintar();
    return { el: cont, pintar };
  };

  const ruedaAcento = h("input", { type: "color", class: "studio-wheel", value: cfg.colorAcento, oninput: (e) => { cfg.colorAcento = e.target.value; dibujar(); } });
  const ruedaFondo = h("input", { type: "color", class: "studio-wheel", value: cfg.colorFondo, oninput: (e) => { cfg.colorFondo = e.target.value; dibujar(); } });
  const ruedaTexto = h("input", { type: "color", class: "studio-wheel", value: cfg.colorTexto, oninput: (e) => { cfg.colorTexto = e.target.value; dibujar(); } });

  const temas = [
    ["Revista", "#8c5a32", "#f4ede1", "#1e1710", "editorial"],
    ["Noche", "#7eb0ff", "#070c18", "#f8fafc", "serif"],
    ["Oro", "#e8c458", "#120e07", "#fcf7e8", "italica"],
    ["Aurora", "#c084fc", "#0d061c", "#fdf4ff", "sans"],
    ["Bosque", "#5eead4", "#061512", "#f0fdfa", "serif"],
    ["Atardecer", "#fb923c", "#1a0b07", "#fff7ed", "editorial"],
  ];
  const gTemas = h("div", { class: "studio-pills" }, temas.map(([n, a, f, t, fu]) => h("button", {
    type: "button", class: "studio-pill",
    onclick: () => {
      cfg.colorAcento = a; cfg.colorFondo = f; cfg.colorTexto = t; cfg.fuente = fu;
      ruedaAcento.value = a; ruedaFondo.value = f; ruedaTexto.value = t;
      gFuente.pintar();
      dibujar();
    }
  }, n)));

  const gFormato = crearGrupo([["historia", "9:16"], ["post", "4:5"], ["cuadrado", "1:1"]], () => cfg.formato, v => cfg.formato = v);
  const gFuente = crearGrupo(Object.entries(FUENTES_HISTORIA).map(([k, v]) => [k, v.nombre]), () => cfg.fuente, v => cfg.fuente = v);
  const gCalidad = crearGrupo([["hd", "HD 1080"], ["4k", "Ultra 4K"]], () => cfg.calidad, v => cfg.calidad = v);
  const gArchivo = crearGrupo([["png", "PNG"], ["jpg", "JPG"]], () => cfg.tipoArchivo, v => cfg.tipoArchivo = v);

  const inpTexto = h("textarea", { class: "studio-textarea", rows: 4, value: cfg.textoEditable,
    placeholder: "Editá el fragmento o agregá tu reflexión...",
    oninput: (e) => { cfg.textoEditable = e.target.value; dibujar(); } });
  const inpFirma = h("input", { class: "studio-input", type: "text", value: cfg.firma,
    placeholder: "Sin firma (vacío) o tu nombre",
    oninput: (e) => { cfg.firma = e.target.value; dibujar(); } });


  const paneles = {
    diseno: h("div", { class: "studio-panel" },
      h("div", { class: "studio-lbl" }, "Estilos listos"), gTemas,
      h("div", { class: "studio-lbl" }, "Formato"), gFormato.el,
      h("div", { class: "studio-lbl" }, "Tipografía"), gFuente.el),
    color: h("div", { class: "studio-panel", hidden: true },
      h("div", { class: "studio-lbl" }, "Colores libres"),
      h("div", { class: "studio-wheels" },
        h("label", { class: "studio-wheel-item" }, ruedaAcento, h("span", {}, "Acento")),
        h("label", { class: "studio-wheel-item" }, ruedaFondo, h("span", {}, "Fondo")),
        h("label", { class: "studio-wheel-item" }, ruedaTexto, h("span", {}, "Texto"))),
      h("div", { class: "studio-lbl" }, "Exportar"), gCalidad.el, gArchivo.el),
    texto: h("div", { class: "studio-panel", hidden: true },
      h("div", { class: "studio-lbl" }, "Fragmento del devocional (editable)"), inpTexto,
      h("div", { class: "studio-pills-3" },
        h("button", { type: "button", class: "studio-pill", onclick: () => { cfg.textoEditable = extractoCorto; inpTexto.value = extractoCorto; dibujar(); } }, "Resumen"),
        h("button", { type: "button", class: "studio-pill", onclick: () => { cfg.textoEditable = extractoLargo; inpTexto.value = extractoLargo; dibujar(); } }, "Más texto"),
        h("button", { type: "button", class: "studio-pill", onclick: () => { cfg.textoEditable = textoCompleto; inpTexto.value = textoCompleto; dibujar(); } }, "Completo")),
      h("div", { class: "studio-pills-2" },
        h("button", { type: "button", class: "studio-pill", onclick: () => { cfg.textoEditable = parte1; inpTexto.value = parte1; dibujar(); } }, "Parte 1/2"),
        h("button", { type: "button", class: "studio-pill", onclick: () => { cfg.textoEditable = parte2; inpTexto.value = parte2; dibujar(); } }, "Parte 2/2")),
      h("div", { class: "studio-lbl" }, "Firma al pie"), inpFirma),
  };

  let tabActiva = "diseno";
  const tabBtns = {};
  const cambiarTab = (id) => {
    tabActiva = id;
    for (const [k, p] of Object.entries(paneles)) p.hidden = k !== id;
    for (const [k, tb] of Object.entries(tabBtns)) tb.classList.toggle("activo", k === id);
  };
  const barraTabs = h("div", { class: "studio-tabs", style: "grid-template-columns:repeat(3,minmax(0,1fr))" },
    [["diseno", "Diseño"], ["color", "Color"], ["texto", "Texto"]].map(([id, lbl]) => {
      const b = h("button", { type: "button", class: "studio-tab" + (id === tabActiva ? " activo" : ""), onclick: () => cambiarTab(id) }, lbl);
      tabBtns[id] = b;
      return b;
    }));

  const nombre = `devocional-${String(d.fecha || "hoy").replace(/\s+/g, "-")}.png`.toLowerCase();
  abrirHoja("Compartir devocional", [
    h("div", { class: "studio-wrap" },
      h("div", { class: "studio-top-fijo" },
        h("div", { class: "studio-preview-box" }, canvas),
        h("div", { class: "studio-quick" },
          h("button", { class: "studio-pill", type: "button", onclick: () => { cambiarTab("texto"); setTimeout(() => inpTexto.focus(), 50); } }, "Editar"),
          h("button", { class: "studio-pill", type: "button", onclick: () => {
            const { textoEditable, ...soloEstilo } = cfg;
            guardarMiEstilo("devocional", soloEstilo);
            aviso("Guardado como Mi estilo.");
          } }, "Guardar"),
          h("button", { class: "studio-pill", type: "button", onclick: () => {
            const st = cargarMiEstilo("devocional");
            if (!st) return aviso("Primero tocá Guardar estilo.");
            Object.assign(cfg, st);
            dibujar();
            aviso("Mi estilo aplicado.");
          } }, "Mi estilo"),
          h("button", { class: "studio-pill", type: "button", onclick: async () => {
            const ok = await copiarAlPortapapeles([d.titulo, d.versiculo ? `«${d.versiculo}»` : "", d.cita, "", cfg.textoEditable].filter(Boolean).join("\n"));
            aviso(ok ? "Texto copiado." : "No se pudo copiar.");
          } }, "Copiar")),
        barraTabs),
      h("div", { class: "studio-scroll" }, paneles.diseno, paneles.color, paneles.texto),
      h("div", { class: "studio-pie-fijo", style: "display:flex;gap:8px;" },
        h("button", { class: "boton", style: "flex:1;", type: "button", onclick: async () => {
          const res = await compartirImagenHistoria(canvas, nombre, d.titulo || "Devocional diario", cfg.tipoArchivo);
          if (res === "android" || res === "descargado") aviso("Imagen guardada.");
          else if (res === "error") aviso("No se pudo generar la imagen.");
        } }, "Guardar imagen"),
        h("button", { class: "boton-sec", style: "flex:0 0 auto;white-space:nowrap;", type: "button", onclick: async () => {
          const baseNom = nombre.replace(/\.png$/i, "");
          const orig = cfg.textoEditable;
          dibujarTarjetaDevocional({ canvas, fecha: d.fecha || "", titulo: d.titulo || "", versiculo: d.versiculo || "", cita: d.cita || "", texto: parte1, autor: "", ...cfg });
          const r1 = await compartirImagenHistoria(canvas, `${baseNom}-parte-1.png`, `${d.titulo || "Devocional"} (1/2)`, cfg.tipoArchivo);
          await new Promise(res => setTimeout(res, 350));
          dibujarTarjetaDevocional({ canvas, fecha: d.fecha || "", titulo: d.titulo || "", versiculo: "", cita: d.cita || "", texto: parte2, autor: "", ...cfg });
          const r2 = await compartirImagenHistoria(canvas, `${baseNom}-parte-2.png`, `${d.titulo || "Devocional"} (2/2)`, cfg.tipoArchivo);
          cfg.textoEditable = orig;
          dibujar();
          if (r1 !== "error" && r2 !== "error") aviso("Se guardaron las 2 imágenes (1/2 y 2/2).");
          else aviso("No se pudieron generar las 2 imágenes.");
        } }, "Guardar 2 partes")))
  ], { subtitulo: d.fecha || "Devocional diario" });
  requestAnimationFrame(dibujar);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { dibujar(); }).catch(() => {});
  }
}

// ---------- Lectura ----------
let turnoLectura = 0;

// ---------- Selección múltiple y compartir historia ----------
let modoSeleccion = false;
const versiculosSeleccionados = new Map();
let barraSeleccionEl = null;

let ultimosVersiculosCap = [];
function textoPlanoVersiculo(el, fallback = "") {
  if (fallback) return fallback;
  const clone = el.cloneNode(true);
  clone.querySelectorAll(".num-v, .audio-v, .an").forEach((n) => n.remove());
  return clone.textContent.replace(/\s+/g, " ").trim();
}

function itemDesdeElemento(p) {
  const clave = p.dataset.clave;
  const [, , vStr] = clave.split(".");
  const v = Number(vStr);
  const vFin = Number(p.dataset.fin || vStr);
  const real = ultimosVersiculosCap.find((x) => x.v === v);
  return { v, vFin, texto: real ? real.texto : textoPlanoVersiculo(p), clave };
}

function entrarModoSeleccion(p) {
  const item = itemDesdeElemento(p);
  confirmarNotaPendiente();
  vista.querySelector(".editor-nota")?.remove();
  estado.editando = null;
  modoSeleccion = true;
  versiculosSeleccionados.clear();
  versiculosSeleccionados.set(item.clave, item);
  p.classList.add("seleccionado");
  actualizarBarraSeleccion();
}

function alternarVersiculoSeleccionado(p) {
  const item = itemDesdeElemento(p);
  if (versiculosSeleccionados.has(item.clave)) {
    versiculosSeleccionados.delete(item.clave);
    p.classList.remove("seleccionado");
  } else {
    versiculosSeleccionados.set(item.clave, item);
    p.classList.add("seleccionado");
  }
  actualizarBarraSeleccion();
}

function salirModoSeleccion() {
  modoSeleccion = false;
  versiculosSeleccionados.clear();
  document.querySelectorAll(".vers.seleccionado").forEach((el) => el.classList.remove("seleccionado"));
  barraSeleccionEl?.remove();
  barraSeleccionEl = null;
}

function actualizarBarraSeleccion() {
  if (!modoSeleccion || !versiculosSeleccionados.size) { salirModoSeleccion(); return; }
  const items = [...versiculosSeleccionados.values()].sort((a, b) => a.v - b.v);
  const cita = formatearCitaVersiculos(estado.libro, estado.cap, items, estado.version);
  if (!barraSeleccionEl) {
    barraSeleccionEl = h("div", { class: "barra-seleccion", role: "toolbar", "aria-label": "Versículos seleccionados" });
    document.body.append(barraSeleccionEl);
  }
  barraSeleccionEl.replaceChildren(
    h("div", { class: "barra-sel-top" },
      h("span", { class: "barra-sel-cita" }, cita),
      h("span", { class: "barra-sel-cuenta" }, `${items.length}`)),
    h("div", { class: "barra-seleccion-acciones" },
      h("button", { class: "boton-sec", type: "button", onclick: async () => {
        const ok = await copiarAlPortapapeles(formatearParaCopiar(estado.libro, estado.cap, items, estado.version));
        aviso(ok ? "Versículos copiados." : "No se pudo copiar.");
      } }, "Copiar"),
      h("button", { class: "boton", type: "button", onclick: () => abrirHojaCompartir(items) }, "Compartir"),
      h("button", { class: "boton-sec", type: "button", onclick: salirModoSeleccion }, "Listo"))
  );
}

function obtenerTextoEstudioParaItems(items) {
  if (!items || !items.length) return "";
  const libro = estado.libro, cap = estado.cap, version = estado.version;
  const registros = estudioEnLectura?.libro === libro && estudioEnLectura.cap === cap ? estudioEnLectura.registros : [];
  const numero = items[0].v;
  try {
    const { propia, directos, repaso, relacionado } = estudioParaVersiculo(libro, cap, numero, registros, version);
    const perspectivas = propia ? [] : seleccionarPerspectivas(directos, cap, numero, numero, version, 2);
    const parrafos = [];
    const vistos = new Set();
    const agregar = (txt) => {
      const limpio = aclararTexto(txt);
      if (!limpio) return;
      for (const p of prepararLectura(limpio)) {
        const k = p.slice(0, 80).toLowerCase();
        if (!p || vistos.has(k)) continue;
        vistos.add(k);
        parrafos.push(p);
      }
    };
    if (propia) agregar(propia);
    else {
      for (const reg of perspectivas) agregar(vistaPrevia(reg[7]));
      if (!parrafos.length && (repaso?.[3] || relacionado?.[7])) agregar(vistaPrevia(repaso?.[3] || relacionado?.[7]));
    }
    return parrafos.join(" ").replace(/\s+/g, " ").trim();
  } catch {
    return "";
  }
}

function resumirEstudioCorto(txt, max = 210) {
  const limpio = String(txt ?? "").replace(/\s+/g, " ").trim();
  if (!limpio) return "";
  if (limpio.length <= max) return limpio;
  const corte = limpio.slice(0, max);
  const punto = Math.max(corte.lastIndexOf(". "), corte.lastIndexOf("? "), corte.lastIndexOf("! "));
  if (punto >= 60) return corte.slice(0, punto + 1).trim();
  const espacio = corte.lastIndexOf(" ");
  return (espacio > 60 ? corte.slice(0, espacio) : corte).replace(/[.,;:]+$/, "").trim() + "...";
}

function abrirHojaCompartir(items, opciones = {}) {
  const presets = Object.keys(COLORES_HISTORIA);
  const cfg = {
    colorId: "azul",
    colorAcento: COLORES_HISTORIA.azul.acento,
    colorFondo: COLORES_HISTORIA.azul.fondo,
    colorTexto: "#f9fafc",
    formato: "historia",
    estilo: "resaltado",
    fondo: "biblia",
    fotoImg: null,
    fuente: "serif",
    tamManual: 0,
    interlineado: 1.56,
    alineacion: "left",
    decoracion: "barra",
    blurPx: 5.5,
    oscurecido: 55,
    grano: 9,
    radio: 28,
    notaPropia: opciones.notaInicial || "",
    tituloEstudio: opciones.tituloEstudio || "ESTUDIO",
    mostrarEstudioTarjeta: true,
    fraseDestacada: "",
    mostrarVersion: true,
    mostrarNumeros: true,
    firma: "Cielos Abiertos",
    calidad: "hd",
    tipoArchivo: "png",
  };

  const cita = () => formatearCitaVersiculos(estado.libro, estado.cap, items, estado.version, cfg.mostrarVersion);
  const canvas = h("canvas", { class: "preview-historia" });
  const todos = ultimosVersiculosCap.length ? ultimosVersiculosCap : items;
  const dibujar = () => dibujarHistoria({
    canvas,
    libroId: estado.libro,
    cap: estado.cap,
    version: estado.version,
    todosVersiculos: todos,
    seleccionados: items,
    ...cfg,
  });

  const crearGrupo = (lista, actualFn, onPick) => {
    const cont = h("div", { class: "studio-pills" });
    const pintar = () => cont.replaceChildren(...lista.map(([id, label]) =>
      h("button", {
        type: "button",
        class: "studio-pill" + (actualFn() === id ? " activo" : ""),
        onclick: () => { onPick(id); pintar(); dibujar(); }
      }, label)));
    pintar();
    return { el: cont, pintar };
  };

  const crearSlider = (label, min, max, step, valFn, setFn, fmtVal) => {
    const valEl = h("span", { class: "studio-val" }, fmtVal(valFn()));
    const inp = h("input", {
      type: "range", min, max, step, value: valFn(), class: "studio-range",
      oninput: (e) => {
        const v = Number(e.target.value);
        setFn(v);
        valEl.textContent = fmtVal(v);
        dibujar();
      }
    });
    return { el: h("label", { class: "studio-slider" }, h("span", {}, label, valEl), inp), sync: () => { inp.value = valFn(); valEl.textContent = fmtVal(valFn()); } };
  };

  // Colores + ruedas libres
  const ruedaAcento = h("input", { type: "color", class: "studio-wheel", value: cfg.colorAcento, "aria-label": "Color de acento libre",
    oninput: (e) => { cfg.colorAcento = e.target.value; dibujar(); } });
  const ruedaFondo = h("input", { type: "color", class: "studio-wheel", value: cfg.colorFondo, "aria-label": "Color de fondo libre",
    oninput: (e) => { cfg.colorFondo = e.target.value; dibujar(); } });
  const ruedaTexto = h("input", { type: "color", class: "studio-wheel", value: cfg.colorTexto, "aria-label": "Color del texto libre",
    oninput: (e) => { cfg.colorTexto = e.target.value; dibujar(); } });

  const paleta = h("div", { class: "colores-historia", role: "group", "aria-label": "Paleta" });
  const pintarPaleta = () => paleta.replaceChildren(
    ...Object.entries(COLORES_HISTORIA).map(([id, c]) => h("button", {
      type: "button",
      class: "color-historia-btn" + (id === cfg.colorId ? " activo" : ""),
      title: c.nombre, "aria-label": c.nombre,
      style: `background:${c.acento}`,
      onclick: () => {
        cfg.colorId = id;
        cfg.colorAcento = c.acento;
        cfg.colorFondo = cfg.fondo === "papel" ? "#f5efe3" : c.fondo;
        ruedaAcento.value = cfg.colorAcento;
        ruedaFondo.value = cfg.colorFondo;
        pintarPaleta();
        dibujar();
      }
    }))
  );
  pintarPaleta();

  // Foto propia de galería
  const fotoInput = h("input", { type: "file", accept: "image/*", hidden: true, onchange: (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => { cfg.fotoImg = img; dibujar(); aviso("Foto cargada de fondo."); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }});

  // Grupos
  const gFormato = crearGrupo(FORMATOS_HISTORIA.map(f => [f.id, f.nombre]), () => cfg.formato, v => cfg.formato = v);
  const gEstilo = crearGrupo(ESTILOS_HISTORIA.map(e => [e.id, e.nombre]), () => cfg.estilo, v => cfg.estilo = v);
  const gFondo = crearGrupo(FONDOS_HISTORIA.map(f => [f.id, f.nombre]), () => cfg.fondo, v => {
    cfg.fondo = v;
    if (v === "papel") { cfg.colorFondo = "#f5efe3"; cfg.colorTexto = "#1f1a14"; }
    else if (v === "amoled") { cfg.colorFondo = "#000000"; cfg.colorTexto = "#f9fafc"; }
    else { cfg.colorFondo = COLORES_HISTORIA[cfg.colorId].fondo; cfg.colorTexto = "#f9fafc"; }
    ruedaFondo.value = cfg.colorFondo;
    ruedaTexto.value = cfg.colorTexto;
  });
  const gFuente = crearGrupo(Object.entries(FUENTES_HISTORIA).map(([k, v]) => [k, v.nombre]), () => cfg.fuente, v => cfg.fuente = v);
  const gAlineacion = crearGrupo([["left", "Izquierda"], ["center", "Centro"], ["right", "Derecha"]], () => cfg.alineacion, v => cfg.alineacion = v);
  const gDecoracion = crearGrupo([["barra", "Barra"], ["comillas", "Comillas"], ["lineas", "Línea"], ["ninguna", "Limpio"]], () => cfg.decoracion, v => cfg.decoracion = v);
  const gCalidad = crearGrupo([["hd", "HD 1080"], ["4k", "Ultra 4K"]], () => cfg.calidad, v => cfg.calidad = v);
  const gArchivo = crearGrupo([["png", "PNG"], ["jpg", "JPG"]], () => cfg.tipoArchivo, v => cfg.tipoArchivo = v);

  // Sliders
  const sBlur = crearSlider("Desenfoque", 0, 14, 0.5, () => cfg.blurPx, v => cfg.blurPx = v, v => `${v}px`);
  const sOsc = crearSlider("Oscurecido", 5, 90, 5, () => cfg.oscurecido, v => cfg.oscurecido = v, v => `${v}%`);
  const sGrano = crearSlider("Grano", 0, 22, 1, () => cfg.grano, v => cfg.grano = v, v => `${v}`);
  const sRadio = crearSlider("Bordes", 0, 56, 2, () => cfg.radio, v => cfg.radio = v, v => `${v}px`);
  const sTam = crearSlider("Tamaño", 0, 72, 2, () => cfg.tamManual, v => cfg.tamManual = v, v => v === 0 ? "Auto" : `${v}px`);
  const sInter = crearSlider("Interlineado", 1.25, 1.85, 0.03, () => cfg.interlineado, v => cfg.interlineado = v, v => v.toFixed(2));

  // Texto automático de estudio para armar Biblia arriba + Estudio abajo
  const estudioCompletoAuto = obtenerTextoEstudioParaItems(items);
  const resumenEstudioAuto = resumirEstudioCorto(estudioCompletoAuto, 220);

  // Inputs de texto y toggles
  const inpNota = h("textarea", { class: "studio-textarea", rows: 4, placeholder: "Añadí un pensamiento, contexto o parte del estudio...", value: cfg.notaPropia,
    oninput: (e) => { cfg.notaPropia = e.target.value; sincronizarModoEstudio(); dibujar(); } });
  const inpTituloEst = h("input", { class: "studio-input", type: "text", placeholder: "Ej: ESTUDIO, CONTEXTO, REFLEXIÓN", value: cfg.tituloEstudio,
    oninput: (e) => { cfg.tituloEstudio = e.target.value; gTituloEst.pintar(); dibujar(); } });
  const gTituloEst = crearGrupo([["ESTUDIO", "Estudio"], ["CONTEXTO", "Contexto"], ["REFLEXIÓN", "Reflexión"], ["APLICACIÓN", "Aplicación"]],
    () => cfg.tituloEstudio.toUpperCase(),
    (v) => { cfg.tituloEstudio = v; inpTituloEst.value = v; });

  const btnModoSolo = h("button", { type: "button", class: "studio-pill" + (!cfg.notaPropia.trim() ? " activo" : ""),
    onclick: () => { cfg.notaPropia = ""; inpNota.value = ""; sincronizarModoEstudio(); dibujar(); } }, "Solo versículo");
  const btnModoEstudio = h("button", { type: "button", class: "studio-pill" + (cfg.notaPropia.trim() ? " activo" : ""),
    onclick: () => {
      if (!cfg.notaPropia.trim()) {
        const auto = resumenEstudioAuto || "Escribí acá tu reflexión o contexto del pasaje.";
        cfg.notaPropia = auto;
        inpNota.value = auto;
      }
      sincronizarModoEstudio();
      dibujar();
    } }, "Biblia + Estudio");

  const btnModoSolo2 = h("button", { type: "button", class: "studio-pill" + (!cfg.notaPropia.trim() ? " activo" : ""),
    onclick: () => btnModoSolo.click() }, "Solo versículo");
  const btnModoEstudio2 = h("button", { type: "button", class: "studio-pill" + (cfg.notaPropia.trim() ? " activo" : ""),
    onclick: () => btnModoEstudio.click() }, "Biblia + Estudio");

  function sincronizarModoEstudio() {
    const con = Boolean(cfg.notaPropia.trim());
    btnModoSolo.classList.toggle("activo", !con);
    btnModoEstudio.classList.toggle("activo", con);
    btnModoSolo2.classList.toggle("activo", !con);
    btnModoEstudio2.classList.toggle("activo", con);
  }
  const inpFrase = h("input", { class: "studio-input", type: "text", placeholder: "Palabra o frase para destacar en color...", value: cfg.fraseDestacada,
    oninput: (e) => { cfg.fraseDestacada = e.target.value; dibujar(); } });
  const inpFirma = h("input", { class: "studio-input", type: "text", placeholder: "Sin firma (vacío) o tu @usuario", value: cfg.firma,
    oninput: (e) => { cfg.firma = e.target.value; dibujar(); } });

  const mkToggle = (lbl, getFn, setFn) => {
    const btn = h("button", { type: "button", class: "studio-pill" + (getFn() ? " activo" : ""),
      onclick: () => { setFn(!getFn()); btn.classList.toggle("activo", getFn()); dibujar(); } }, lbl);
    return btn;
  };

  // Pestañas compactas para no saturar la pantalla
  const paneles = {
    diseno: h("div", { class: "studio-panel" },
      h("div", { class: "studio-lbl" }, "Estilos listos (1 toque)"),
      h("div", { class: "studio-pills" }, PLANTILLAS_HISTORIA.map(t => h("button", {
        type: "button", class: "studio-pill",
        onclick: () => {
          cfg.colorId = t.colorId;
          cfg.colorAcento = t.colorAcento;
          cfg.colorFondo = t.colorFondo;
          cfg.colorTexto = t.colorTexto;
          cfg.estilo = t.estilo;
          cfg.fondo = t.fondo;
          cfg.fuente = t.fuente;
          cfg.decoracion = t.decoracion;
          cfg.alineacion = t.alineacion;
          cfg.oscurecido = t.oscurecido;
          cfg.grano = t.grano;
          ruedaAcento.value = cfg.colorAcento;
          ruedaFondo.value = cfg.colorFondo;
          ruedaTexto.value = cfg.colorTexto;
          pintarPaleta();
          gEstilo.pintar(); gFondo.pintar(); gFuente.pintar(); gDecoracion.pintar(); gAlineacion.pintar();
          sOsc.sync(); sGrano.sync();
          dibujar();
        }
      }, t.nombre))),
      h("div", { class: "studio-lbl" }, "Composición"),
      h("div", { class: "studio-pills" }, btnModoSolo, btnModoEstudio),
      h("div", { class: "studio-lbl" }, "Formato"), gFormato.el,
      h("div", { class: "studio-lbl" }, "Estilo"), gEstilo.el,
      h("div", { class: "studio-lbl" }, "Decoración"), gDecoracion.el,
      sRadio.el),
    color: h("div", { class: "studio-panel", hidden: true },
      h("div", { class: "studio-lbl" }, "Fondo"), gFondo.el,
      h("div", { class: "studio-row-btns" },
        fotoInput,
        h("button", { type: "button", class: "studio-pill", onclick: () => fotoInput.click() }, "Foto de galería"),
        h("button", { type: "button", class: "studio-pill", onclick: () => { cfg.fotoImg = null; dibujar(); } }, "Quitar foto")),
      h("div", { class: "studio-lbl" }, "Paleta rápida"), paleta,
      h("div", { class: "studio-wheels" },
        h("label", { class: "studio-wheel-item" }, ruedaAcento, h("span", {}, "Acento")),
        h("label", { class: "studio-wheel-item" }, ruedaFondo, h("span", {}, "Fondo")),
        h("label", { class: "studio-wheel-item" }, ruedaTexto, h("span", {}, "Texto"))),
      sBlur.el, sOsc.el, sGrano.el),
    texto: h("div", { class: "studio-panel", hidden: true },
      h("div", { class: "studio-lbl" }, "Tipografía"), gFuente.el,
      h("div", { class: "studio-lbl" }, "Alineación"), gAlineacion.el,
      sTam.el, sInter.el,
      h("div", { class: "studio-lbl" }, "Destacar palabra o frase"), inpFrase,
      h("div", { class: "studio-pills" },
        mkToggle("Versión", () => cfg.mostrarVersion, v => cfg.mostrarVersion = v),
        mkToggle("Números", () => cfg.mostrarNumeros, v => cfg.mostrarNumeros = v))),
    info: h("div", { class: "studio-panel", hidden: true },
      h("div", { class: "studio-lbl" }, "Composición"),
      h("div", { class: "studio-pills" }, btnModoSolo2, btnModoEstudio2,
        mkToggle("Tarjeta", () => cfg.mostrarEstudioTarjeta, v => cfg.mostrarEstudioTarjeta = v)),
      h("div", { class: "studio-lbl" }, "Título del bloque de estudio"), gTituloEst.el, inpTituloEst,
      h("div", { class: "studio-lbl" }, "Texto del estudio (editable)"), inpNota,
      estudioCompletoAuto ? h("div", { class: "studio-pills" },
        h("button", { type: "button", class: "studio-pill", onclick: () => { cfg.notaPropia = resumenEstudioAuto; inpNota.value = cfg.notaPropia; sincronizarModoEstudio(); dibujar(); } }, "Usar resumen"),
        h("button", { type: "button", class: "studio-pill", onclick: () => { cfg.notaPropia = resumirEstudioCorto(estudioCompletoAuto, 420); inpNota.value = cfg.notaPropia; sincronizarModoEstudio(); dibujar(); } }, "Más info"),
        h("button", { type: "button", class: "studio-pill", onclick: () => { cfg.notaPropia = ""; inpNota.value = ""; sincronizarModoEstudio(); dibujar(); } }, "Limpiar")) : null,
      h("div", { class: "studio-lbl" }, "Firma al pie"), inpFirma,
      h("div", { class: "studio-lbl" }, "Exportar"), gCalidad.el, gArchivo.el),
  };

  let tabActiva = opciones.tabInicial || "diseno";
  const tabBtns = {};
  const barraTabs = h("div", { class: "studio-tabs", role: "tablist" },
    [["diseno", "Diseño"], ["color", "Color"], ["texto", "Texto"], ["info", "Info"]].map(([id, lbl]) => {
      const b = h("button", { type: "button", class: "studio-tab" + (id === tabActiva ? " activo" : ""),
        onclick: () => {
          tabActiva = id;
          for (const [k, p] of Object.entries(paneles)) p.hidden = k !== id;
          for (const [k, tb] of Object.entries(tabBtns)) tb.classList.toggle("activo", k === id);
        } }, lbl);
      tabBtns[id] = b;
      return b;
    }));
  for (const [k, p] of Object.entries(paneles)) p.hidden = k !== tabActiva;

  const sorprendeme = () => {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    cfg.colorId = pick(presets);
    const pr = COLORES_HISTORIA[cfg.colorId];
    cfg.colorAcento = pr.acento;
    cfg.estilo = pick(ESTILOS_HISTORIA).id;
    cfg.fondo = pick(FONDOS_HISTORIA).id;
    cfg.fuente = pick(Object.keys(FUENTES_HISTORIA));
    cfg.alineacion = pick(["left", "center"]);
    cfg.decoracion = pick(["barra", "comillas", "lineas", "ninguna"]);
    if (cfg.fondo === "papel") { cfg.colorFondo = "#f5efe3"; cfg.colorTexto = "#1f1a14"; }
    else if (cfg.fondo === "amoled") { cfg.colorFondo = "#000000"; cfg.colorTexto = "#f9fafc"; }
    else { cfg.colorFondo = pr.fondo; cfg.colorTexto = "#f9fafc"; }
    ruedaAcento.value = cfg.colorAcento;
    ruedaFondo.value = cfg.colorFondo;
    ruedaTexto.value = cfg.colorTexto;
    pintarPaleta();
    gEstilo.pintar(); gFondo.pintar(); gFuente.pintar(); gAlineacion.pintar(); gDecoracion.pintar();
    dibujar();
  };

  const irAEditarEstudio = () => {
    if (!cfg.notaPropia.trim()) {
      const auto = resumenEstudioAuto || "";
      cfg.notaPropia = auto;
      inpNota.value = auto;
      sincronizarModoEstudio();
      dibujar();
    }
    tabActiva = "info";
    for (const [k, p] of Object.entries(paneles)) p.hidden = k !== "info";
    for (const [k, tb] of Object.entries(tabBtns)) tb.classList.toggle("activo", k === "info");
    setTimeout(() => { inpNota.focus(); inpNota.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 60);
  };

  const nombreBase = `cielos-abiertos-${estado.libro}-${estado.cap}-${items[0].v}${items.length > 1 ? `-${items[items.length - 1].v}` : ""}.png`.toLowerCase();
  abrirHoja("Estudio de imagen", [
    h("div", { class: "studio-wrap" },
      h("div", { class: "studio-top-fijo" },
        h("div", { class: "studio-preview-box" }, canvas),
        h("div", { class: "studio-quick" },
          h("button", { class: "studio-pill", type: "button", onclick: irAEditarEstudio }, "Editar estudio"),
          h("button", { class: "studio-pill", type: "button", onclick: sorprendeme }, "Sorprendeme"),
          h("button", { class: "studio-pill", type: "button", onclick: () => {
            const { textoEstudio, ...soloEstilo } = cfg;
            guardarMiEstilo("versiculo", soloEstilo);
            aviso("Guardado como Mi estilo.");
          } }, "Guardar estilo"),
          h("button", { class: "studio-pill", type: "button", onclick: () => {
            const st = cargarMiEstilo("versiculo");
            if (!st) return aviso("Primero tocá Guardar estilo.");
            Object.assign(cfg, st);
            dibujar();
            aviso("Mi estilo aplicado.");
          } }, "Mi estilo"),
          h("button", { class: "studio-pill", type: "button", onclick: async () => {
            const ok = await copiarAlPortapapeles(formatearParaCopiar(estado.libro, estado.cap, items, estado.version));
            aviso(ok ? "Texto copiado." : "No se pudo copiar.");
          } }, "Copiar")),
        barraTabs),
      h("div", { class: "studio-scroll" },
        paneles.diseno, paneles.color, paneles.texto, paneles.info),
      h("div", { class: "studio-pie-fijo" },
        h("button", { class: "boton", type: "button", onclick: async () => {
          const res = await compartirImagenHistoria(canvas, nombreBase, cita(), cfg.tipoArchivo);
          if (res === "android" || res === "descargado") aviso("Imagen guardada.");
          else if (res === "error") aviso("No se pudo generar la imagen.");
        } }, "Compartir / guardar imagen")))
  ], { subtitulo: cita() });
  requestAnimationFrame(dibujar);
}

let enfoqueIndice = 0;
let enfoqueDireccion = 0;

let estudioEnLectura = null;
async function pintarLectura(mantenerPosicion = false, irA = null) {
  const turno = ++turnoLectura;
  const y = scrollY;
  const anclaVisible = mantenerPosicion ? [...vista.querySelectorAll(".vers")].find(x => x.getBoundingClientRect().bottom > 115) : null;
  const distancia = anclaVisible?.getBoundingClientRect().top;
  confirmarNotaPendiente();
  const { libro: libroId, cap, version, capas } = estado;
  const b = infoLibro(libroId);
  if (b) {
    registrarHistorial(libroId, cap, `${b.nombre} ${cap}`);
    registrarCapituloLeido(libroId, cap);
    actualizarMediaSession(`${b.nombre} ${cap}`, "Cielos Abiertos", audio.pausar, audio.reanudar);
  }
  if (!mantenerPosicion) vista.replaceChildren(h("p", { class: "cargando" }, "Abriendo…"));
  let textos, mat, rojas, lecturaEstudio, registros;
  try {
    [textos, mat, rojas, lecturaEstudio, registros] = await Promise.all([textosDe(version), materialDe(libroId), rojasDe(version),
      (capas || cap === 1) ? cargarLecturaEstudio(libroId).catch(() => null) : null,
      capas ? estudioDelLibro(libroId).catch(() => []) : []]);
    if (capas) asegurarEstudioLibro(libroId, cap).catch(() => null);
  }
  catch { vista.replaceChildren(h("p", { class: "vacio" }, "No se pudo abrir la Biblia. Volvé a elegir el pasaje para intentar de nuevo.")); return; }
  if (turno !== turnoLectura || libroId !== estado.libro || cap !== estado.cap) return;
  const claveCapActual = `${libroId}.${cap}`;
  if (pintarLectura.enfoqueCap !== claveCapActual) { enfoqueIndice = 0; pintarLectura.enfoqueCap = claveCapActual; }
  const vers = versiculosDeCapitulo(textos, libroId, cap);
  ultimosVersiculosCap = vers;
  const analizado = analizarCapitulo(vers, { libro: libroId, capitulo: cap, alusiones: mat?.alusiones ?? [], indice: mat?.indice, capas, rojas });
  const capituloDeLectura = lecturaEstudio?.capitulos?.[cap - 1];
  const simpleActivo = false;
  const simpleCapitulo = null;
  const tramos = capas ? bosquejoDe(libroId, cap, capituloDeLectura).filter(([d,f]) => vers.some(v => v.v <= f && v.vFin >= d)) : [];
  const notasDelCapitulo = capas ? entradasDelPasaje(registros, cap).filter(r => r[4] !== "ca") : [];
  estudioEnLectura = capas ? { libro: libroId, cap, registros: notasDelCapitulo } : null;
  const integrado = capas && lecturaEstudio ? explicarLectura({
    h, libro: libroId, cap, versiculos: analizado, salida: lecturaEstudio, tramos,
    comentariosDelTramo: (d, f) => ordenarComentarios(entradasDelPasaje(notasDelCapitulo, cap, d, f), cap, d, f),
    vistaPrevia, escucharEstudio,
    abrirObra: (id, pg, titulo) => abrirObra(id, pg, null, titulo),
    abrirFigura: r => abrirLamina(r.titulo, "Mapa", r.pagina, r.pie),
    abrirComentarios: (d, f) => abrirEstudio(libroId, cap, d, f, undefined, version),
  }) : null;
  primeraLectura ??= `${libroId}.${cap}`;
  const inicioBiblia = (libroId === "GEN" && cap === 1) || (bienvenidaInicial && primeraLectura === `${libroId}.${cap}`);
  const art = h("article", { class: "lectura" + (estado.capas ? " con-capas" : "") , lang: "es" },
    inicioBiblia ? h("p", { class: "lectura-bienvenida" },
      "La Biblia empieza con la creación y recorre la historia de Israel. Los Evangelios cuentan la vida de Jesús y, a partir de Hechos, la lectura sigue a las primeras comunidades. Podés entrar por cualquier libro. Antes de su primer versículo vas a encontrar unas líneas para saber de qué viene lo que estás por leer.") : null,
    retornoDeCita?.href === location.hash ? h("button", { class: "volver", onclick: () => {
      const { volver } = retornoDeCita;
      retornoDeCita = null;
      volver();
    } }, "‹ Volver al escrito") : null,
    h("h2", { class: "titulo-cap" }, h("span", { class: "libro" }, b.nombre), h("span", { class: "num" }, cap)),
    cap === 1 && lecturaEstudio?.apertura ? h("p", { class: "lectura-apertura", "data-apertura": libroId }, simpleActivo && libroId === "JHN" ? "Juan cuenta quién es Jesús, qué vino a hacer y por qué podemos confiar en él. Este estudio acompaña sus 21 capítulos con explicaciones por pasaje, conservando el hilo de cada conversación." : lecturaEstudio.apertura) : null,
    capas && !simpleActivo && capituloDeLectura?.tramos?.length ? h("section", {class:"resumen-capitulo"},
      h("h3", {}, "El capítulo en breve"),
      h("ul", {}, capituloDeLectura.tramos.map(([desde, hasta, titulo]) =>
        h("li", {}, h("a", {href: `#/leer/${libroId}/${cap}/${desde}`}, (desde === hasta ? "v. " + desde : "vv. " + desde + "–" + hasta) + "  " + titulo))))) : null,
    tramos.length ? h("nav", { class: "lectura-herramientas", "aria-label": "Estudio del capítulo" },
      h("button", { class: "boton-sec", onclick: () => abrirBosquejo(libroId, cap, tramos, version) }, "Bosquejo del capítulo"),
      h("button", { class: "boton-sec", onclick: () => elegirRango(libroId, cap, analizado) }, "Elegir versículos")) : null,
    capas && !integrado && vers.length ? h("p", { class: "tenue" }, "No se pudo cargar el estudio de este capítulo.") : null,
    vers.length ? analizado.map(v => [
      versiculo(v, libroId, cap, version),
      integrado?.breves.has(v.v) ? h("p", { class: "lectura-contexto-breve" }, integrado.breves.get(v.v)) : null,
      integrado?.despues.get(v.v),
    ]) : h("p", { class: "vacio" }, "Este capítulo no está en esta versión."),
    h("div", { class: "pie-cap" },
      cap > 1 || CANON.indexOf(b) > 0 ? h("a", { class: "boton-sec", href: anterior(b, cap) }, "‹ Anterior") : h("span"),
      cap < b.capitulos || CANON.indexOf(b) < 65 ? h("a", { class: "boton-sec", href: siguiente(b, cap) }, "Siguiente ›") : h("span")));
  if (estado.modoEnfoque && vers.length) {
    if (irA) {
      const idx = vers.findIndex((v) => v.v <= irA && v.vFin >= irA);
      if (idx >= 0) enfoqueIndice = idx;
    }
    enfoqueIndice = Math.max(0, Math.min(vers.length - 1, enfoqueIndice));
    const vActual = analizado[enfoqueIndice];
    const claveEnf = `${libroId}.${cap}.${vActual.v}`;
    const pct = ((enfoqueIndice + 1) / vers.length) * 100;
    const animCls = enfoqueDireccion > 0 ? " entra-der" : enfoqueDireccion < 0 ? " entra-izq" : "";
    enfoqueDireccion = 0;
    const irPaso = (delta) => {
      if (enfoqueIndice + delta < 0) { location.hash = anterior(b, cap); return; }
      if (enfoqueIndice + delta >= vers.length) { location.hash = siguiente(b, cap); return; }
      enfoqueIndice += delta;
      enfoqueDireccion = delta;
      pintarLectura(true);
      scrollTo(0, 0);
    };
    estado.versActual = vActual.v;
    const escenario = h("div", { class: "enfoque-escenario" },
      h("div", { class: "enfoque-progreso" }, h("span", { style: `width:${pct.toFixed(1)}%` })),
      h("button", { class: "enfoque-zona enfoque-zona-izq", type: "button", "aria-label": "Versículo anterior", onclick: () => irPaso(-1) }),
      h("div", { class: "enfoque-pista" },
        h("div", { class: "enfoque-foco" + animCls },
          h("div", { class: "enfoque-meta" }, `${b.nombre} ${cap}:${vActual.vFin > vActual.v ? `${vActual.v}-${vActual.vFin}` : vActual.v}  ${version}`),
          versiculo(vActual, libroId, cap, version))),
      h("button", { class: "enfoque-zona enfoque-zona-der", type: "button", "aria-label": "Versículo siguiente", onclick: () => irPaso(1) }));
    let sx = 0, sy = 0;
    escenario.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    escenario.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) irPaso(dx < 0 ? 1 : -1);
    }, { passive: true });
    const estudioEnf = estado.capas ? estudioDentroDeLaLectura(claveEnf, vActual.vFin) : null;
    const barraFlotanteEnf = h("div", { class: "enfoque-flotante", "aria-label": "Controles de modo enfoque" },
      h("div", { class: "enfoque-flotante-grupo" },
        h("button", { type: "button", "aria-label": "Elegir libro", onclick: () => abrirSelector("libro") }, b.nombre),
        h("button", { type: "button", "aria-label": "Elegir capítulo", onclick: () => abrirSelector("cap") }, `Cap. ${cap}`),
        h("button", { type: "button", "aria-label": "Elegir versículo", onclick: () => abrirSelector("vers") }, `Ver. ${vActual.vFin > vActual.v ? `${vActual.v}-${vActual.vFin}` : vActual.v}`),
      ),
      h("button", {
        class: "enfoque-btn-salir",
        type: "button",
        title: "Salir de Modo Enfoque",
        "aria-label": "Salir de Modo Enfoque",
        onclick: () => {
          alternarModoEnfoque(false);
          pintarBarra("leer");
          pintarLectura(true);
        },
      }, "✕"),
    );
    const artEnf = h("article", { class: "lectura lectura-enfoque" + (estado.capas ? " con-capas" : ""), lang: "es" }, barraFlotanteEnf, escenario, estudioEnf);
    vista.replaceChildren(artEnf);
    return;
  }
  vista.replaceChildren(art);
  pieDePlan(art, libroId, cap);
  if (estado.editando) abrirEditor(estado.editando, false);
  if (posicionAlVolverDeEstudio?.href === location.hash) {
    const { y: destinoY } = posicionAlVolverDeEstudio;
    posicionAlVolverDeEstudio = null;
    scrollTo(0, destinoY);
  }
  else if (irA) {
    const destino = vers.find(v => v.v <= irA && v.vFin >= irA);
    const el = destino && document.getElementById("v" + destino.v);
    if (el) {
      el.scrollIntoView({ block: "center" });
      el.classList.add("resaltado");
      setTimeout(() => el.classList.remove("resaltado"), 2200);
    } else {
      aviso("El versículo no figura en esta traducción.");
    }
  }
  else if (mantenerPosicion) {
    const nueva = anclaVisible && document.getElementById(anclaVisible.id);
    scrollTo(0, nueva && Number.isFinite(distancia) && y > 120 ? scrollY + nueva.getBoundingClientRect().top - distancia : y);
  }
  else scrollTo(0, leerScrollCap(libroId, cap));
}
const anterior = (b, cap) => cap > 1 ? `#/leer/${b.id}/${cap - 1}` : (() => { const p = CANON[CANON.indexOf(b) - 1]; return `#/leer/${p.id}/${p.capitulos}`; })();
const siguiente = (b, cap) => cap < b.capitulos ? `#/leer/${b.id}/${cap + 1}` : `#/leer/${CANON[CANON.indexOf(b) + 1].id}/1`;

async function pieDePlan(art, libroId, cap) {
  const plan = await planActivo(); if (!plan) return;
  const k = `${libroId}.${cap}`;
  if (!diasDelPlan(plan.id).flat().includes(k)) return;
  const leido = plan.leidos.includes(k);
  const b = h("button", { class: "boton-sec plan-cap" + (leido ? " hecho" : ""), onclick: async () => {
    const p = marcarLeido(plan, k, !plan.leidos.includes(k)); await planesAlm.poner(p); plan.leidos = p.leidos;
    const si = p.leidos.includes(k); b.classList.toggle("hecho", si); b.textContent = si ? "✓ Capítulo leído (plan)" : "Marcar capítulo como leído (plan)";
    if (si) { const a = avance(p); aviso(a.hoyCompleto ? "¡Lectura de hoy completa!" : `Plan: ${a.porcentaje}% leído`); }
  } }, leido ? "✓ Capítulo leído (plan)" : "Marcar capítulo como leído (plan)");
  art.querySelector(".pie-cap")?.before(h("div", { class: "fila-plan" }, b));
}
const claseMarca = (clave) => { const m = mapaMarcas.get(clave); return (m?.color ? " res-" + m.color : "") + (m?.favorito ? " fav" : ""); };
function versiculo(v, libroId, cap, version) {
  const clave = `${libroId}.${cap}.${v.v}`;
  const cita = etiquetaDeEstudio(libroId, cap, v.v, cap, v.vFin);
  const p = h("p", { class: "vers" + claseMarca(clave) + (versiculosSeleccionados.has(clave) ? " seleccionado" : ""), id: "v" + v.v, tabindex: "0", "data-clave": clave, "data-fin": v.vFin },
    audio.boton(h, raya(v.texto), "biblia", "Escuchar " + cita, {
      cita: cita + "  " + version,
      clave: version + "." + clave,
      secuencia: () => seguirLectura(textosDe(version), version, libroId, cap, v.v),
    }),
    h("sup", { class: "num-v" }, v.vFin > v.v ? `${v.v}-${v.vFin}` : v.v), " ",
    v.piezas.map((pz) => {
      if (pz.tipo === "anadido") {
        const a = pz.anadido;
        return h(a.nivel === 1 ? "span" : "span", { class: `an an${a.nivel}`, role: "button", tabindex: "0", "data-an": a.id, "aria-label": `${NIVELES[a.nivel]}: ${a.texto}. Tocá para leerlo.` }, `(${a.texto})`);
      }
      const cls = pz.clases.map((c) => "k-" + c).join(" ");
      if (pz.concepto) return h("button", {
        type: "button", class: "concepto-biblico " + cls,
        "aria-label": `${pz.texto}. Ver ficha de ${conceptoPorId.get(pz.concepto).nombre}`,
        onclick: () => abrirConcepto(pz.concepto, libroId, cap, v.v, v.vFin),
      }, raya(pz.texto));
      if (pz.alusion) return h("span", { class: cls, role: "button", tabindex: "0", "data-al": pz.alusion, "aria-label": `${pz.texto}: alusión a Jesús. Tocá para ver más.` }, raya(pz.texto));
      if (pz.ficha) return h("span", { class: cls, role: "button", tabindex: "0", "data-ficha": pz.ficha }, raya(pz.texto));
      return cls ? h("span", { class: cls }, raya(pz.texto)) : raya(pz.texto);
    }));
  const nota = mapaNotas.get(clave);
  const bloque = [p];
  if (nota) bloque.push(h("div", { class: "nota-propia", "data-clave": clave, role: "button", tabindex: "0", "aria-label": "Editar mi nota" }, h("span", { class: "nota-rotulo" }, "Mi nota"), h("span", { class: "nota-texto" }, nota.texto)));
  const vinc = docsPorVers.get(clave);
  if (vinc?.length) bloque.push(h("div", { class: "vinculos-vers", "data-vinc": clave }, vinc.map((d) => h("a", { class: "chip-doc", href: `#/notas/doc/${d.id}` },
    h("span", { class: "nota-rotulo" }, "Nota vinculada"), h("span", { class: "chip-doc-titulo" }, d.titulo || "Sin título"), h("span", { class: "chip-doc-frag" }, (() => { const t = textoPlano(d.html); return t.length > 140 ? t.slice(0, 140) + "…" : t; })())))));
  return bloque;
}

let timerSelLong = null;
let selLongDisparado = false;
let lpX = 0, lpY = 0;
vista.addEventListener("touchstart", (e) => {
  const vEl = e.target.closest(".vers");
  if (!vEl || e.target.closest(".editor-nota, a, button")) return;
  if (e.touches.length !== 1) return;
  lpX = e.touches[0].clientX; lpY = e.touches[0].clientY;
  selLongDisparado = false;
  clearTimeout(timerSelLong);
  timerSelLong = setTimeout(() => {
    selLongDisparado = true;
    try { getSelection()?.removeAllRanges(); } catch {}
    if (!modoSeleccion) entrarModoSeleccion(vEl);
    else alternarVersiculoSeleccionado(vEl);
    try { navigator.vibrate?.(18); } catch {}
  }, 420);
}, { passive: true });
vista.addEventListener("touchmove", (e) => {
  if (!timerSelLong) return;
  const dx = Math.abs(e.touches[0].clientX - lpX);
  const dy = Math.abs(e.touches[0].clientY - lpY);
  if (dx > 10 || dy > 10) { clearTimeout(timerSelLong); timerSelLong = null; }
}, { passive: true });
vista.addEventListener("touchend", () => { clearTimeout(timerSelLong); timerSelLong = null; }, { passive: true });
vista.addEventListener("contextmenu", (e) => {
  if (e.target.closest(".vers") && !e.target.closest(".editor-nota, input, textarea")) {
    e.preventDefault();
  }
});
vista.addEventListener("click", async (e) => {
  const an = e.target.closest("[data-an]"), fi = e.target.closest("[data-ficha]"), al = e.target.closest("[data-al]");
  if (an || fi || al) {
    const mat = await materialDe(estado.libro); if (!mat) return;
    if (al) { const x = mat.alusiones.find((y) => y.id === al.dataset.al); if (x) return hojaAlusion(x, estado.libro); }
    if (an) return hojaFuente(mat.anadidos.find((x) => x.id === an.dataset.an), estado.libro);
    const f = mat.indice.porId.get(fi.dataset.ficha); if (f) return hojaFicha(f, estado.libro, mat.indice.porId);
  }
  if (selLongDisparado) { selLongDisparado = false; return; }
  if (e.target.closest(".editor-nota, a, button")) return;
  const objetivo = e.target.closest(".vers, .nota-propia");
  if (objetivo && modoSeleccion && objetivo.classList.contains("vers")) {
    alternarVersiculoSeleccionado(objetivo);
    return;
  }
  if (objetivo && !getSelection().toString()) {
    const clave = objetivo.dataset.clave;
    if (estado.editando === clave && objetivo.classList.contains("vers")) {
      confirmarNotaPendiente();
      cerrarEditor();
    } else abrirEditor(clave);
  }
});
vista.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-an],[data-ficha],[data-al],.nota-propia,.vers")) { e.preventDefault(); e.target.click(); } });

function elegirRango(libro, cap, versiculos) {
  const valores = [...new Set(versiculos.flatMap(v => Array.from({length: v.vFin - v.v + 1}, (_, i) => v.v + i)))];
  if (!valores.length) return;
  const desde = h("select", { "aria-label": "Desde el versículo" }, valores.map(v => h("option", { value: v }, v)));
  const hasta = h("select", { "aria-label": "Hasta el versículo" });
  const ajustar = () => {
    const ultimo = +hasta.value;
    hasta.replaceChildren(...valores.filter(v => v >= +desde.value).map(v => h("option", { value: v, selected: v === ultimo }, v)));
  };
  desde.addEventListener("change", ajustar);
  ajustar();
  abrirHoja("Elegí el pasaje", [
    h("div", { class: "biblioteca-controles" }, h("label", {}, "Desde ", desde), h("label", {}, "Hasta ", hasta)),
    h("button", { class: "boton", onclick: () => abrirEstudio(libro, cap, +desde.value, +hasta.value) }, "Estudiar pasaje"),
  ], { subtitulo: etiquetaDelCapitulo(libro, cap) });
}

let confirmarNotaPendiente = () => {};

function abrirEditor(clave) {
  confirmarNotaPendiente();
  vista.querySelector(".editor-nota")?.remove();
  vista.querySelectorAll(".nota-propia[hidden]").forEach((n) => (n.hidden = false));
  const p = vista.querySelector(`.vers[data-clave="${clave}"]`); if (!p) { estado.editando = null; return; }
  estado.editando = clave;
  const previa = vista.querySelector(`.nota-propia[data-clave="${clave}"]`); if (previa) previa.hidden = true;
  const area = h("textarea", { class: "campo-nota", rows: "3", placeholder: "Escribí tu nota…", "aria-label": `Mi nota en ${etiquetaClave(clave)}` });
  area.value = borradoresNota.get(clave) ?? mapaNotas.get(clave)?.texto ?? "";
  const ajustar = () => { area.style.height = "auto"; area.style.height = area.scrollHeight + "px"; };
  let t;
  let anterior = area.value;
  let enCurso = Promise.resolve();
  const persistir = () => {
    clearTimeout(t);
    if (anterior === area.value) return enCurso;
    const valor = area.value;
    anterior = valor;
    enCurso = guardar(clave, valor).catch(() => {
      if (anterior === valor) anterior = null;
      aviso("No se pudo guardar la nota.");
    });
    return enCurso;
  };
  confirmarNotaPendiente = persistir;
  area.addEventListener("input", () => { ajustar(); clearTimeout(t); t = setTimeout(persistir, 300); });
  const enModoEnfoque = Boolean(estado.modoEnfoque && p.closest(".lectura-enfoque"));
  const ed = h("div", { class: "editor-nota" },
    (estado.capas && !enModoEnfoque) ? estudioDentroDeLaLectura(clave, Number(p.dataset.fin)) : null,
    accionesVersiculo(clave, p),
    h("div", { class: "nota-rotulo" }, "Mi nota: " + etiquetaClave(clave)), area,
    h("div", { class: "acciones-nota" },
      mapaNotas.has(clave) ? h("button", { class: "boton-sec peligro", type: "button", onclick: () => confirmarHoja("Borrar nota", "¿Querés borrar esta nota del versículo?", "Borrar", async () => { await persistir(); await notas.borrar(clave); mapaNotas.delete(clave); estado.editando = null; pintarLectura(true); }) }, "Borrar") : h("span"),
      h("button", { class: "boton", onclick: async () => { await persistir(); cerrarEditor(); } }, "Listo")));
  p.after(ed); ajustar();
  // Sin foco automático: el teclado se abre solo cuando la persona toca el campo.
}
function estudioDentroDeLaLectura(clave, fin) {
  const [libro, capTexto, versiculoTexto] = clave.split(".");
  const cap = Number(capTexto), inicio = Number(versiculoTexto);
  const version = estado.version;
  const registros = estudioEnLectura?.libro === libro && estudioEnLectura.cap === cap
    ? estudioEnLectura.registros : [];
  return h("section", { class: "estudio-del-versiculo", "aria-label": "Estudio del versículo" },
    Array.from({ length: Math.max(1, fin - inicio + 1) }, (_, i) => {
      const numero = inicio + i;
      const { propia, diagrama, directos, repaso, relacionado } = estudioParaVersiculo(libro, cap, numero, registros, version);
      const perspectivas = propia ? [] : seleccionarPerspectivas(directos, cap, numero, numero, version, 2);
      const contextoSeccion = !propia ? (repaso?.[2] || bosquejoDe(libro, cap).find(([d, f]) => d <= numero && numero <= f)?.[2] || "") : "";
      const parrafos = [];
      const vistos = new Set();
      const agregar = (txt) => {
        const limpio = aclararTexto(txt);
        if (!limpio) return;
        for (const p of prepararLectura(limpio)) {
          const k = p.slice(0, 80).toLowerCase();
          if (!p || vistos.has(k)) continue;
          vistos.add(k);
          parrafos.push(p);
        }
      };
      if (propia) agregar(propia);
      else {
        for (const reg of perspectivas) agregar(vistaPrevia(reg[7]));
        if (!parrafos.length && (repaso?.[3] || relacionado?.[7])) agregar(vistaPrevia(repaso?.[3] || relacionado?.[7]));
      }
      const textoAudio = parrafos.join("\n\n");
      return h("article", {},
        h("div", { class: "audio-cabecera" },
          h("div", { class: "lectura-fuente-rotulo" }, etiqueta(libro, cap, numero)),
          textoAudio ? escucharEstudio(textoAudio, "Escuchar estudio de " + etiqueta(libro, cap, numero)) : null),
        contextoSeccion ? h("p", { class: "estudio-contexto-titulo" }, contextoSeccion) : null,
        parrafos.length
          ? parrafos.map((p) => h("p", { class: "lectura-estudio-texto" }, p))
          : h("p", { class: "tenue" }, "Tocá «Fuentes y comentarios» para ver los recursos de este versículo."),
        diagrama && diagrama.length ? h("div", { class: "diagrama-flujo", role: "list", "aria-label": "Diagrama del pasaje" },
          diagrama.map((paso) => h("div", { class: `diagrama-paso tono-${paso.tono || "azul"}`, role: "listitem" },
            h("span", { class: "diagrama-etiqueta" }, paso.etiqueta),
            h("strong", { class: "diagrama-titulo" }, paso.titulo),
            h("p", { class: "diagrama-desc" }, paso.desc)))) : null,
        h("div", { class: "estudio-acciones-pie" },
          h("button", { class: "lectura-enlace", type: "button",
            onclick: () => abrirEstudio(libro, cap, numero, numero) }, "Fuentes y comentarios"),
          textoAudio ? h("button", { class: "lectura-enlace", type: "button",
            onclick: () => {
              const real = ultimosVersiculosCap.find((x) => x.v <= numero && x.vFin >= numero);
              if (real) abrirHojaCompartir([real], { notaInicial: resumirEstudioCorto(textoAudio, 300), tabInicial: "info", tituloEstudio: "ESTUDIO" });
            } }, "Compartir estudio") : null));
    }));
}
// Barra del versículo tocado: resaltar, favorito, comparar y vincular una nota (documento).
function accionesVersiculo(clave, p) {
  const m = mapaMarcas.get(clave);
  const actualizar = (n) => {
    if (n) mapaMarcas.set(clave, n); else mapaMarcas.delete(clave);
    p.className = "vers" + claseMarca(clave) + (versiculosSeleccionados.has(clave) ? " seleccionado" : "");
    fila.querySelectorAll("[data-color]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.color === (mapaMarcas.get(clave)?.color ?? ""))));
    fav.setAttribute("aria-pressed", String(!!mapaMarcas.get(clave)?.favorito)); fav.textContent = mapaMarcas.get(clave)?.favorito ? "★" : "☆";
  };
  const fav = h("button", { class: "accion-v fav-b", type: "button", "aria-label": "Favorito", title: "Favorito", "aria-pressed": String(!!m?.favorito), onclick: async () => actualizar(await marcas.favorito(clave, !mapaMarcas.get(clave)?.favorito)) }, m?.favorito ? "★" : "☆");
  const fila = h("div", { class: "acciones-v", role: "toolbar", "aria-label": "Acciones del versículo" },
    h("div", { class: "acciones-v-fila" },
      h("div", { class: "colores-v" },
        Object.entries(COLORES_RESALTADO).map(([c, nombre]) => h("button", { class: "punto res-" + c, type: "button", "data-color": c, "aria-label": "Resaltar en " + nombre.toLowerCase(), title: nombre, "aria-pressed": String(m?.color === c),
          onclick: async () => actualizar(await marcas.resaltar(clave, mapaMarcas.get(clave)?.color === c ? null : c)) })),
        h("button", { class: "punto sin", type: "button", "data-color": "", "aria-label": "Quitar resaltado", title: "Quitar resaltado", "aria-pressed": String(!m?.color), onclick: async () => actualizar(await marcas.resaltar(clave, null)) }, "×")),
      fav),
    h("div", { class: "acciones-v-chips" },
      h("button", { class: "chip-accion", type: "button", onclick: () => abrirHojaCompartir([itemDesdeElemento(p)]) }, "Compartir"),
      h("button", { class: "chip-accion", type: "button", onclick: () => entrarModoSeleccion(p) }, "Seleccionar"),
      h("button", { class: "chip-accion", type: "button", onclick: () => {
        const [l, c, v] = clave.split(".");
        abrirHojaReferencias(clave, h, { abrirHoja, cerrarHoja, etiqueta, textosDe, irAVerso: irAVersoGlobal, version: estado.version });
      } }, "Referencias"),
      h("button", { class: "chip-accion", type: "button", onclick: (e) => {
        const [l, c, v] = clave.split(".");
        const refTxt = etiqueta(l, +c, +v);
        if (estaEnMemorizar(clave)) {
          quitarMemorizar(clave);
          e.currentTarget.textContent = "Memorizar";
          aviso("Quitado de tu lista de memorización.");
        } else {
          agregarAMemorizar(clave, refTxt, textoPlanoVersiculo(p));
          e.currentTarget.textContent = "En repaso";
          aviso("Guardado para memorizar en Notas.");
        }
      } }, estaEnMemorizar(clave) ? "En repaso" : "Memorizar"),
      h("button", { class: "chip-accion", type: "button", onclick: () => hojaComparar(clave, Number(p.dataset.fin)) }, "Comparar"),
      h("button", { class: "chip-accion", type: "button", onclick: () => hojaVincular(clave) }, "Vincular")));
  return fila;
}
async function hojaComparar(clave, fin) {
  const [l, c, v] = clave.split(".");
  const cuerpo = h("div", { class: "comparar" }, h("p", { class: "tenue" }, "Cargando las versiones…"));
  abrirHoja("Comparar versiones", cuerpo, { subtitulo: etiqueta(l, +c, +v) });
  const filas = await Promise.all(VERSIONES_NOTAS.filter((id) => versiones.some((x) => x.id === id)).map(async (id) => {
    try { const vs = textoDeRango(await textosDe(id), l, +c, +v, fin || +v); const txt = vs.map((x) => x.texto).join(" ");
    return h("div", { class: "comp-version" },
      h("div", { class: "comp-version-cab" },
        h("h3", {}, id, vs[0] && vs[0].vFin > vs[0].v ? "  " + etiquetaVersiculos(vs[0].v, vs[0].vFin).toLowerCase() : ""),
        txt ? h("button", { class: "boton-sec comp-copiar", type: "button", onclick: async () => { await copiarAlPortapapeles(`${txt} (${etiqueta(l, +c, +v)} ${id})`); aviso(`Copiado (${id}).`); } }, "Copiar") : null),
      h("p", { class: "hoja-texto" }, txt || "No está en esta versión.")); }
    catch { return h("div", { class: "comp-version" }, h("h3", {}, id), h("p", { class: "tenue" }, "No se pudo abrir esta versión.")); }
  }));
  cuerpo.replaceChildren(...filas);
}
async function hojaVincular(clave) {
  const docs = await documentos.lista();
  const ya = docs.filter((d) => d.vinculos?.includes(clave));
  const vincular = async (d, si) => {
    const v = new Set(d.vinculos ?? []); if (si) v.add(clave); else v.delete(clave);
    await documentos.guardar(d.id, { vinculos: [...v] }); await refrescarVinculos();
  };
  abrirHoja("Vincular una nota", [
    h("p", { class: "tenue" }, "La nota (documento) aparece debajo de este versículo cada vez que lo leés."),
    h("button", { class: "boton ancho", onclick: async () => { const d = await documentos.crear(etiquetaClave(clave)); await vincular(d, true); irDesdeHoja(`#/notas/doc/${d.id}`); } }, "＋ Nueva nota para este versículo"),
    ya.length ? [h("h3", {}, "Ya vinculadas"), ya.map((d) => h("div", { class: "fila-vinc" }, h("span", {}, d.titulo || "Sin título"), h("button", { class: "boton-sec", onclick: async () => { await vincular(d, false); cerrarHoja(); pintarLectura(true); } }, "Desvincular")))] : null,
    docs.length > ya.length ? [h("h3", {}, "Vincular una nota existente"), docs.filter((d) => !ya.includes(d)).map((d) => h("button", { class: "resultado", onclick: async () => { await vincular(d, true); cerrarHoja(); pintarLectura(true); aviso("Nota vinculada."); } },
      h("span", { class: "ref" }, d.titulo || "Sin título", h("span", { class: "tipo" }, fechaCorta(d.modificado)))))] : null,
  ], { subtitulo: etiquetaClave(clave) });
}
const guardados = new Map();
const borradoresNota = new Map();
function guardar(clave, texto) {
  borradoresNota.set(clave, texto);
  const previo = guardados.get(clave) ?? Promise.resolve();
  const pendiente = previo.catch(() => {}).then(async () => {
    const n = await notas.guardar(clave, texto);
    if (n) mapaNotas.set(clave, n); else mapaNotas.delete(clave);
  });
  guardados.set(clave, pendiente);
  const liberar = () => { if (guardados.get(clave) === pendiente) { guardados.delete(clave); borradoresNota.delete(clave); } };
  pendiente.then(liberar, liberar);
  return pendiente;
}
function cerrarEditor() { estado.editando = null; pintarLectura(true); }
const etiquetaClave = (k) => { const [l, c, v] = k.split("."); return etiqueta(l, +c, +v); };

// ---------- Buscar ----------
let ultimaBusqueda = "";
const indices = new Map(); // versión → índice normalizado (se arma una vez)
async function indiceDe(id) {
  if (!indices.has(id)) indices.set(id, textosDe(id).then(prepararIndice).catch((e) => { indices.delete(id); throw e; }));
  return indices.get(id);
}
const AT_SET = new Set(CANON.slice(0, 39).map(b => b.id));
const busq = { version: null, modo: pref.leer("modoBusqueda", "exacta"), testamento: "todos" };
function pintarBuscar(soloEstudio = false) {
  busq.version ??= estado.version;
  const res = h("div", { class: "resultados", "aria-live": "polite" });
  const caja = h("input", { type: "search", class: "caja-busqueda", placeholder: "Palabra, frase o cita (ej.: Juan 3:16)", "aria-label": "Buscar", enterkeyhint: "search", autocomplete: "off", value: ultimaBusqueda });
  const selV = h("select", { class: "sel-version", "aria-label": "Versión donde buscar", onchange: (e) => { busq.version = e.target.value; correr(); } },
    versiones.map((v) => h("option", { value: v.id, selected: v.id === busq.version }, v.id)));
  const modo = (m, t) => h("button", { type: "button", class: "segmento" + (busq.modo === m ? " activo" : ""), "aria-pressed": String(busq.modo === m), "data-modo": m,
    onclick: () => { busq.modo = m; pref.poner("modoBusqueda", m); opciones.querySelectorAll("[data-modo]").forEach((b) => { const si = b.dataset.modo === m; b.classList.toggle("activo", si); b.setAttribute("aria-pressed", String(si)); }); correr(); } }, t);
  const porEstudio = h("input", { type: "checkbox", checked: soloEstudio, onchange: () => correr() });
  const segT = (val, lbl) => h("button", { type: "button", class: "segmento" + (busq.testamento === val ? " activo" : ""), "data-test": val,
    onclick: () => { busq.testamento = val; opciones.querySelectorAll("[data-test]").forEach(b => b.classList.toggle("activo", b.dataset.test === val)); correr(); } }, lbl);
  const opciones = h("div", { class: "opciones-busqueda" },
    h("label", { class: "envoltura-sel" }, selV),
    h("div", { class: "segmentos" }, modo("exacta", "Exacta"), modo("contiene", "Contiene")),
    h("div", { class: "segmentos" }, segT("todos", "Todo"), segT("AT", "AT"), segT("NT", "NT")),
    h("label", { class: "buscar-estudio" }, porEstudio, " Estudios"));
  let t;
  const correr = async () => {
    const q = caja.value; ultimaBusqueda = q;
    if (q.trim().length < 2) {
      const temas = ["Amor", "Fe", "Paz", "Gracia", "Perdón", "Esperanza", "Sabiduría", "Salmos 23", "Juan 3:16"];
      const hist = leerHistorial();
      const bloquesVac = [];
      if (hist.length) {
        bloquesVac.push(
          h("p", { class: "tenue", style: "margin:8px 0 6px;font-size:0.84rem" }, "Lectura reciente"),
          h("div", { class: "busq-sugerencias", style: "justify-content:flex-start;margin-bottom:14px" },
            hist.slice(0, 6).map(x => h("a", { class: "studio-pill", href: `#/leer/${x.libro}/${x.cap}` }, x.titulo))));
      }
      bloquesVac.push(
        h("p", { class: "tenue centro" }, "Buscá en toda la Biblia, estudios y tus notas, o tocá un tema:"),
        h("div", { class: "busq-sugerencias" }, temas.map(tm => h("button", {
          type: "button", class: "studio-pill",
          onclick: () => { caja.value = tm; correr(); }
        }, tm))));
      res.replaceChildren(...bloquesVac);
      return;
    }
    res.replaceChildren(h("p", { class: "tenue centro" }, "Buscando…"));
    const ver = busq.version, md = busq.modo, incluirEstudio = porEstudio.checked;
    let idx, mats, ns, ds;
    try { [idx, mats, ns, ds] = await Promise.all([indiceDe(ver), todoElMaterial(), notas.lista(), documentos.lista()]); }
    catch { res.replaceChildren(h("p", { class: "tenue centro" }, "No se pudo abrir esa versión.")); return; }
    if (q !== caja.value || ver !== busq.version || md !== busq.modo || incluirEstudio !== porEstudio.checked) return;
    const r = buscar(q, { textos: {}, material: mats, notas: ns, documentos: ds });
    const rbRaw = buscarEnBiblia(q, idx, { modo: md, limite: 300 });
    const filtradosT = busq.testamento === "todos" ? rbRaw.resultados : rbRaw.resultados.filter(x => busq.testamento === "AT" ? AT_SET.has(x.libro) : !AT_SET.has(x.libro));
    const rb = { total: busq.testamento === "todos" ? rbRaw.total : filtradosT.length, resultados: filtradosT };
    const frag = (f) => typeof f === "string" ? f : [f.antes, h("mark", {}, f.hit), f.despues];
    const item = (href, ref, f, extra, alTocar) => h("a", { class: "resultado", href, onclick: alTocar }, h("span", { class: "ref" }, ref, extra ? h("span", { class: "tipo" }, extra) : null), h("span", { class: "frag" }, frag(f)));
    const abrirEn = () => { if (estado.version !== ver) { estado.version = ver; pref.poner("version", ver); } };
    const secc = [];
    if (r.referencia) secc.push(h("a", { class: "ir-a", href: `#/leer/${r.referencia.libro}/${r.referencia.cap}${r.referencia.v ? "/" + r.referencia.v : ""}` }, `Ir a ${etiqueta(r.referencia.libro, r.referencia.cap, r.referencia.v)}`, h("span", { "aria-hidden": "true" }, " ›")));
    if (rb.total) secc.push(h("h3", {}, `En la Biblia  ${ver}`, h("span", { class: "cuenta" }, rb.total > rb.resultados.length ? `${rb.resultados.length} de ${rb.total}` : `${rb.total} ${rb.total === 1 ? "versículo" : "versículos"}`)),
      rb.resultados.map((x) => item(`#/leer/${x.libro}/${x.cap}/${x.v}`, etiqueta(x.libro, x.cap, x.v), x.fragmento, null, abrirEn)));
    else secc.push(h("h3", {}, `En la Biblia  ${ver}`), h("p", { class: "tenue" }, md === "exacta" ? "Sin resultados como palabra exacta. Probá con «Contiene»." : "Sin resultados en el texto."));
    if (r.fichas.length) secc.push(h("h3", {}, "Personas, lugares y más"), r.fichas.map((f) => h("button", { class: "resultado", onclick: async () => { const m = await materialDe(f.libro); hojaFicha(m.indice.porId.get(f.id), f.libro, m.indice.porId); } }, h("span", { class: "ref" }, f.nombre, h("span", { class: "tipo" }, etiquetaFicha(f.tipo))), h("span", { class: "frag" }, frag(f.fragmento)))));
    if (r.notas.length) secc.push(h("h3", {}, "Mis notas"), r.notas.map((n) => item(`#/leer/${n.libro}/${n.cap}/${n.v}`, etiqueta(n.libro, n.cap, n.v), n.fragmento)));
    if (r.documentos.length) secc.push(h("h3", {}, "Mis documentos"), r.documentos.map((d) => item(`#/notas/doc/${d.id}`, d.titulo, d.fragmento)));
    if (r.anadidos.length) secc.push(h("h3", {}, "Añadidos de estudio"), r.anadidos.slice(0, 100).map((a) => item(`#/leer/${a.libro}/${a.cap}/${a.v}`, etiqueta(a.libro, a.cap, a.v), a.fragmento)));
    res.replaceChildren(...secc.flat());
    if (incluirEstudio) {
      const cajaEstudio = h("section", {}, h("h3", {}, "En material de estudio"), h("p", { class: "tenue" }, "Buscando en las obras…"));
      res.prepend(cajaEstudio);
      const normal = (x) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      const term = normal(q.trim());
      const hallados = [];
      for (let i = 0; i < CANON.length && hallados.length < 40 && cajaEstudio.isConnected; i += 6) {
        const bloque = CANON.slice(i, i + 6);
        const archivos = await Promise.all(bloque.map(b => estudioDelLibro(b.id).catch(() => [])));
        archivos.forEach((rows, j) => rows.forEach((r) => {
          if (hallados.length >= 40 || typeof r[7] !== "string") return;
          const ubicacion = normal(r[7]).indexOf(term);
          if (ubicacion < 0 && !normal(r[6] ?? "").includes(term)) return;
          hallados.push([bloque[j].id, r, r[7].slice(Math.max(0, ubicacion - 24), Math.max(0, ubicacion) + 115)]);
        }));
      }
      reemplazar(cajaEstudio, h("h3", {}, "En material de estudio"),
        hallados.length ? hallados.map(([b, r, fragmento]) => h("button", { class: "resultado",
          onclick: () => abrirEstudio(b, r[0], r[1], r[0] === r[2] ? r[3] : r[1]) },
          h("span", { class: "ref" }, etiquetaDeEstudio(b, r[0], r[1], r[2], r[3]) + "  " + r[6]),
          h("span", { class: "frag" }, fragmento))) : h("p", { class: "tenue" }, "Sin resultados en los estudios."));
    }
  };
  caja.addEventListener("input", () => { clearTimeout(t); t = setTimeout(correr, 300); });
  const btnLimpiar = h("button", {
    type: "button", class: "boton-icono busq-limpiar", "aria-label": "Limpiar búsqueda",
    hidden: !caja.value,
    onclick: () => { caja.value = ""; btnLimpiar.hidden = true; correr(); }
  }, "✕");
  caja.addEventListener("input", () => { btnLimpiar.hidden = !caja.value; });
  vista.replaceChildren(h("div", { class: "pantalla" },
    h("button", { type: "button", class: "chip guia-acceso", onclick: () => panelGuia.buscarTodo(caja.value) }, "Buscar en todas las fuentes"),
    h("form", { role: "search", class: "busq-form", onsubmit: (e) => { e.preventDefault(); caja.blur(); correr(); } }, caja, btnLimpiar),
    opciones, res));
  correr();
}

// ---------- Mis notas ----------
const ORDEN_LIBRO = new Map(CANON.map((b, i) => [b.id, i]));
const orden = (k) => { const [l, c, v] = k.split("."); return (ORDEN_LIBRO.get(l) ?? 99) * 1e6 + +c * 1e3 + parseInt(v, 10); };
const fechaCorta = (iso) => { try { return new Date(iso).toLocaleDateString("es-AR", { day: "numeric", month: "short", year: "numeric" }); } catch { return ""; } };
async function pintarNotas(args = []) {
  if (args[0] === "doc" && args[1]) return pintarDocumento(decodeURIComponent(args[1]));
  const pest = estado.pestanaNotas ?? "documentos";
  const cambiar = (p) => { estado.pestanaNotas = p; pintarNotas(); };
  const seg = (p, t) => h("button", { class: "segmento" + (pest === p ? " activo" : ""), "aria-pressed": String(pest === p), onclick: () => cambiar(p) }, t);
  const cuerpo = [];
  if (pest === "documentos") {
    let docs = await documentos.lista();
    const vacios = docs.filter((d) => !d.titulo.trim() && !textoPlano(d.html)); // "Nueva nota" que quedó sin escribir
    for (const d of vacios) await documentos.borrar(d.id);
    docs = docs.filter((d) => !vacios.includes(d));
    cuerpo.push(h("div", { class: "notas-cta-row" },
      h("button", { class: "boton boton-grande", onclick: async () => { const d = await documentos.crear(""); location.hash = `#/notas/doc/${d.id}`; } }, "＋ Nueva nota"),
      h("button", { class: "boton-sec", type: "button", onclick: async () => {
        const d = await documentos.crear("Sermón: nuevo estudio");
        await documentos.guardar({ ...d, html: plantillaSermonHtml() });
        location.hash = `#/notas/doc/${d.id}`;
      } }, "＋ Sermón / clase")));
    if (!docs.length) cuerpo.push(h("div", { class: "vacio chico" }, h("p", {}, "Todavía no tenés documentos."), h("p", { class: "tenue" }, "Tocá «Nueva nota» para escribir libremente, con título y formato.")));
    else cuerpo.push(h("ul", { class: "lista-notas" }, docs.map((d) => h("li", { class: "doc-item" },
      h("a", { class: "resultado", href: `#/notas/doc/${d.id}` }, h("span", { class: "ref" }, d.titulo || "Sin título", h("span", { class: "tipo" }, fechaCorta(d.modificado))), h("span", { class: "frag nota-frag" }, (() => { const t = textoPlano(d.html); return t.length > 160 ? t.slice(0, 160) + "…" : t || " "; })())),
      h("div", { class: "acciones-doc" },
        h("button", { class: "boton-sec", type: "button", onclick: () => abrirModoPulpito(d.titulo || "Sermón", textoPlano(d.html), h) }, "Púlpito"),
        h("button", { class: "boton-sec", onclick: () => renombrar(d) }, "Renombrar"),
        h("button", { class: "boton-sec", onclick: () => menuExportar(d) }, "Exportar"),
        h("button", { class: "boton-sec peligro", type: "button", onclick: () => confirmarHoja("Borrar documento", `¿Borrar «${d.titulo || "Sin título"}»? No se puede deshacer.`, "Borrar", async () => { await documentos.borrar(d.id); pintarNotas(); }) }, "Borrar"))))));
  } else if (pest === "marcados") {
    const lista = (await marcas.lista()).sort((a, b) => orden(a.clave) - orden(b.clave));
    const filtro = estado.filtroMarcas ?? "todos";
    const ver = lista.filter((m) => filtro === "todos" || (filtro === "favoritos" ? m.favorito : m.color === filtro));
    const chip = (f, t, cls = "") => h("button", { class: "chip " + cls + (filtro === f ? " activo" : ""), "aria-pressed": String(filtro === f), onclick: () => { estado.filtroMarcas = f; pintarNotas(); } }, t);
    let textos = {}; try { textos = await textosDe(estado.version); } catch {}
    cuerpo.push(h("div", { class: "filtros-marcas" }, chip("todos", "Todos"), chip("favoritos", "★ Favoritos"), Object.entries(COLORES_RESALTADO).map(([c, n]) => chip(c, n, "res-" + c))));
    cuerpo.push(ver.length
      ? h("ul", { class: "lista-notas" }, ver.map((m) => { const [l, c, v] = m.clave.split("."); const t = textoDeRango(textos, l, +c, +v)[0]?.texto ?? "";
          return h("li", { class: "doc-item" }, h("a", { class: "resultado marcado" + (m.color ? " res-" + m.color : ""), href: `#/leer/${l}/${c}/${v}` },
            h("span", { class: "ref" }, (m.favorito ? "★ " : "") + etiqueta(l, +c, +v), m.color ? h("span", { class: "tipo" }, COLORES_RESALTADO[m.color]) : null), h("span", { class: "frag" }, t.replace(/--/g, " - ")))); }))
      : h("div", { class: "vacio" }, h("p", {}, lista.length ? "No hay versículos con este filtro." : "Todavía no marcaste versículos."), h("p", { class: "tenue" }, "Tocá un versículo para resaltarlo con un color o guardarlo como favorito.")));
  } else if (pest === "memorizar") {
    cuerpo.push(renderSeccionMemorizar(h, {
      abrirHoja, cerrarHoja, aviso,
      irAVerso: irAVersoGlobal,
      refrescar: () => pintarNotas()
    }));
  } else {
    const lista = await notas.lista();
    cuerpo.push(lista.length
      ? h("ul", { class: "lista-notas" }, lista.map((n) => { const [l, c, v] = n.clave.split("."); return h("li", { class: "doc-item" }, h("a", { class: "resultado", href: `#/leer/${l}/${c}/${v}` }, h("span", { class: "ref" }, etiqueta(l, +c, +v)), h("span", { class: "frag nota-frag" }, n.texto.length > 220 ? n.texto.slice(0, 220) + "…" : n.texto)),
          h("div", { class: "acciones-doc" }, h("button", { class: "boton-sec", onclick: () => guardarArchivo(nombreArchivo("nota " + etiqueta(l, +c, +v), "pdf"), "application/pdf", pdfDeUna({ nota: n })) }, "Exportar en PDF"))); }))
      : h("div", { class: "vacio" }, h("p", {}, "Todavía no escribiste notas."), h("p", { class: "tenue" }, "Tocá cualquier versículo para escribir debajo de él.")));
  }
  vista.replaceChildren(h("div", { class: "pantalla" }, h("button", { class: "chip guia-acceso", onclick: () => panelGuia.cuadernos() }, "Mis cuadernos"), h("div", { class: "segmentos pestanas" }, seg("documentos", "Documentos"), seg("versiculos", "Por versículo"), seg("marcados", "Marcados"), seg("memorizar", pendientesMemorizar().length ? `Memorizar (${pendientesMemorizar().length})` : "Memorizar")), cuerpo));
}
async function guardarArchivo(nombre, mime, bytes) {
  try { const como = await descargar(nombre, mime, bytes); aviso(como === "android" ? `Guardado: ${nombre}` : `Descargado: ${nombre}`); }
  catch { aviso("No se pudo guardar el archivo."); }
}
async function renombrar(d) {
  const t = prompt("Nuevo nombre de la nota:", d.titulo || "");
  if (t == null) return;
  await documentos.guardar(d.id, { titulo: t }); pintarNotas();
}
function menuExportar(d) {
  const nombre = d.titulo || "nota";
  abrirHoja("Exportar", [
    h("div", { class: "columna" },
      h("button", { class: "boton", onclick: () => { cerrarHoja(); guardarArchivo(nombreArchivo(nombre, "pdf"), "application/pdf", pdfDeUna({ documento: d })); } }, "PDF"),
      h("button", { class: "boton-sec", onclick: () => { cerrarHoja(); guardarArchivo(nombreArchivo(nombre, "docx"), MIME_DOCX, docxDeDocumento(d)); } }, "Word (.docx)"),
      h("button", { class: "boton-sec", onclick: () => { cerrarHoja(); guardarArchivo(nombreArchivo(nombre, "docx"), MIME_DOCX, docxDeDocumento(d)); } }, "Para Google Docs"),
      h("p", { class: "tenue" }, "Se guarda un archivo que Google Docs abre.")),
  ], { subtitulo: d.titulo || "Sin título" });
}
const HERRAMIENTAS = [
  ["bold", "B", "Negrita"], ["italic", "I", "Cursiva"], ["underline", "U", "Subrayado"], ["strikeThrough", "S", "Tachado"],
  ["insertUnorderedList", "≡", "Lista con viñetas"], ["insertOrderedList", "1.", "Lista numerada"],
  ["justifyLeft", "⇤", "Alinear a la izquierda"], ["justifyCenter", "⇔", "Centrar"], ["justifyRight", "⇥", "Alinear a la derecha"], ["justifyFull", "☰", "Justificar"],
  ["insertHorizontalRule", "—", "Línea separadora"], ["removeFormat", "Tx", "Limpiar formato"],
  ["undo", "↶", "Deshacer"], ["redo", "↷", "Rehacer"],
];
const PRESETS_ESTILO = [
  ["p", "Normal", "Párrafo común", "p-p"],
  ["h1", "Título 1", "Título principal", "p-h1"],
  ["h2", "Título 2", "Encabezado de sección", "p-h2"],
  ["h3", "Subtítulo", "Sección secundaria", "p-h3"],
  ["h4", "Etiqueta", "Encabezado menor", "p-h4"],
  ["blockquote", "Cita", "Destacado lateral", "p-bq"],
  ["pre", "Bloque", "Esquema monoespaciado", "p-pre"],
];
const PLANTILLAS_NOTA = [
  ["Bosquejo de mensaje", "<h1>Título del mensaje</h1><p><b>Pasaje base:</b> </p><blockquote>Idea central del mensaje en una sola oración.</blockquote><hr><h3>1. Primer punto</h3><p>Desarrollo…</p><h3>2. Segundo punto</h3><p>Desarrollo…</p><h3>3. Tercer punto</h3><p>Desarrollo…</p><hr><h3>Aplicación práctica</h3><ul><li>Paso concreto para esta semana</li></ul><h3>Oración</h3><p></p>"],
  ["Devocional diario", "<h2>Devocional del día</h2><p><b>Pasaje:</b> </p><hr><h3>Qué dice el texto</h3><p></p><h3>Qué me enseña de Dios</h3><p></p><h3>Acción para hoy</h3><ul><li></li></ul><h3>Oración</h3><blockquote></blockquote>"],
  ["Estudio inductivo", "<h2>Estudio bíblico</h2><p><b>Pasaje:</b> </p><h3>Observación</h3><p>¿Quién habla, a quién y qué sucede?</p><h3>Interpretación</h3><p>¿Qué significa en su contexto?</p><h3>Aplicación</h3><p>¿Qué debo creer, ajustar o practicar?</p><h3>Referencias cruzadas</h3><ul><li></li></ul>"],
  ["Lista de oración", "<h2>Motivos de oración</h2><h4>Familia y hogar</h4><ul><li></li></ul><h4>Iglesia y ciudad</h4><ul><li></li></ul><h4>Decisiones y proyectos</h4><ul><li></li></ul><hr><h4>Respuestas de Dios</h4><ul><li></li></ul>"],
];
const NOMBRES_FORMATO = {
  color: { "tc-azul": "Azul", "tc-celeste": "Celeste", "tc-violeta": "Violeta", "tc-rosa": "Rosa", "tc-naranja": "Naranja", "tc-gris": "Gris" },
  fondo: { "tf-azul": "Azul", "tf-violeta": "Violeta", "tf-rosa": "Rosa", "tf-celeste": "Celeste", "tf-gris": "Gris" },
  fuente: { "ff-serif": "Serif", "ff-sans": "Sans", "ff-mono": "Mono" },
  tamano: { "fs-chico": "Chica", "fs-grande": "Grande", "fs-muygrande": "Muy grande" },
};
const ROTULO_FAMILIA = { color: "Color del texto", fondo: "Resaltado", fuente: "Tipo de letra", tamano: "Tamaño" };
/** Aplica (o quita, con clase null) una clase de formato a la selección dentro del área: envuelve en <span class>. */
function aplicarFormato(area, rango, familia, clase) {
  if (!rango || rango.collapsed || !area.contains(rango.commonAncestorContainer)) return false;
  const familiaDe = new Set(CLASES_FORMATO[familia]);
  // Si la selección cae dentro de un span existente de la misma familia, lo dividimos primero
  let anc = rango.commonAncestorContainer;
  if (anc.nodeType === 3) anc = anc.parentElement;
  while (anc && anc !== area) {
    const sp = anc;
    const padre = sp.parentElement;
    if (sp.tagName === "SPAN" && [...sp.classList].some((c) => familiaDe.has(c))) {
      const antes = document.createRange();
      antes.setStartBefore(sp);
      antes.setEnd(rango.startContainer, rango.startOffset);
      const medio = rango.extractContents();
      const despues = document.createRange();
      despues.setStart(rango.startContainer, rango.startOffset);
      despues.setEndAfter(sp);
      const fragAntes = antes.extractContents();
      const fragDespues = despues.extractContents();
      const cont = document.createDocumentFragment();
      if (fragAntes.textContent || fragAntes.querySelector?.("*")) cont.append(fragAntes);
      medio.querySelectorAll("span").forEach((s) => {
        [...s.classList].forEach((c) => familiaDe.has(c) && s.classList.remove(c));
        if (!s.classList.length) s.replaceWith(...s.childNodes);
      });
      let nodo;
      if (clase) { nodo = document.createElement("span"); nodo.className = clase; nodo.append(medio); }
      else { nodo = medio; }
      const primero = clase ? nodo : nodo.firstChild;
      const ultimo = clase ? nodo : nodo.lastChild;
      cont.append(nodo);
      if (fragDespues.textContent || fragDespues.querySelector?.("*")) cont.append(fragDespues);
      sp.replaceWith(cont);
      const sel = getSelection(); sel.removeAllRanges();
      if (primero && ultimo) {
        const nr = document.createRange();
        nr.setStartBefore(primero); nr.setEndAfter(ultimo);
        sel.addRange(nr);
      }
      area.querySelectorAll("span").forEach((s) => { if (!s.textContent && !s.querySelector("*")) s.remove(); });
      return true;
    }
    anc = padre;
  }
  const frag = rango.extractContents();
  frag.querySelectorAll("span").forEach((sp) => {
    [...sp.classList].forEach((c) => familiaDe.has(c) && sp.classList.remove(c));
    if (!sp.classList.length) sp.replaceWith(...sp.childNodes);
  });
  let nodo;
  if (clase) { nodo = document.createElement("span"); nodo.className = clase; nodo.append(frag); } else nodo = frag;
  const primero = clase ? nodo : nodo.firstChild, ultimo = clase ? nodo : nodo.lastChild;
  rango.insertNode(nodo);
  const sel = getSelection(); sel.removeAllRanges(); const r = document.createRange();
  if (primero && ultimo) { r.setStartBefore(primero); r.setEndAfter(ultimo); sel.addRange(r); }
  return true;
}
let posicionDocumento = null;
async function pintarDocumento(id) {
  let d = await documentos.obtener(id);
  if (!d) { vista.replaceChildren(h("div", { class: "pantalla" }, h("a", { class: "volver", href: "#/notas" }, "‹ Mis notas"), h("p", { class: "vacio" }, "Esta nota ya no existe."))); return; }
  const titulo = h("input", { class: "titulo-doc", type: "text", placeholder: "Título de la nota", "aria-label": "Título de la nota", value: d.titulo, enterkeyhint: "next", autocomplete: "off" });
  const area = h("div", { class: "area-doc", contenteditable: "true", role: "textbox", "aria-multiline": "true", "aria-label": "Texto de la nota", "data-vacio": "Escribí acá…" });
  function normalizarNegrita(html) {
    const plantilla = document.createElement("template");
    plantilla.innerHTML = html;
    for (const nodo of plantilla.content.querySelectorAll("span[style]")) {
      const peso = nodo.style.fontWeight;
      if (peso === "bold" || Number(peso) >= 600) {
        const negrita = document.createElement("b");
        negrita.append(...nodo.childNodes);
        nodo.append(negrita);
      }
    }
    return plantilla.innerHTML;
  }
  area.innerHTML = sanearHTML(d.html); // siempre saneado
  const estadoG = h("span", { class: "tenue guardado" }, "Guardado");
  let t;
  const guardarYa = async () => { clearTimeout(t); t = null; d = await documentos.guardar(id, { titulo: titulo.value, html: normalizarNegrita(area.innerHTML) }) ?? d; estadoG.textContent = "Guardado"; };
  const programar = () => { estadoG.textContent = "Guardando…"; clearTimeout(t); t = setTimeout(guardarYa, 600); };
  const abrirCita = async href => {
    await guardarYa();
    const y = scrollY;
    const hash = location.hash;
    abrirCitaEnBiblia(href, () => {
      posicionDocumento = { id, y };
      location.hash = hash;
    });
  };
  const enlazarCitas = contenedor => {
    const walker = document.createTreeWalker(contenedor, NodeFilter.SHOW_TEXT);
    const textos = [];
    while (walker.nextNode()) {
      if (!walker.currentNode.parentElement?.closest("a")) textos.push(walker.currentNode);
    }
    for (const texto of textos) {
      const partes = textoConReferencias(h, texto.data, abrirCita);
      if (partes.length > 1) texto.replaceWith(...partes);
    }
  };
  enlazarCitas(area);
  area.addEventListener("blur", () => enlazarCitas(area));
  titulo.addEventListener("input", programar); area.addEventListener("input", programar);
  area.addEventListener("paste", (e) => { e.preventDefault(); const html = e.clipboardData.getData("text/html"); const txt = e.clipboardData.getData("text/plain");
    document.execCommand("insertHTML", false, html ? sanearHTML(normalizarNegrita(html)) : txt.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\r?\n/g, "<br>")); programar(); });
  const ejecutar = (cmd) => {
    if (document.activeElement !== area) {
      if (!rangoGuardado || !area.contains(rangoGuardado.commonAncestorContainer)) return;
      area.focus({preventScroll:true});
      const seleccion = getSelection();
      seleccion.removeAllRanges();
      seleccion.addRange(rangoGuardado);
    }
    document.execCommand("styleWithCSS", false, false);
    if (["p", "h1", "h2", "h3", "h4", "blockquote", "pre"].includes(cmd)) { const actual = String(document.queryCommandValue("formatBlock") || "").toLowerCase(); document.execCommand("formatBlock", false, actual === cmd && cmd !== "p" ? "p" : cmd); }
    else document.execCommand(cmd, false, null);
    programar();
  };
  // Recordar la última selección dentro del texto (al abrir la hoja de versículos se pierde el foco).
  let rangoGuardado = null;
  const recordar = () => { const s = getSelection(); if (s.rangeCount && area.contains(s.getRangeAt(0).commonAncestorContainer)) rangoGuardado = s.getRangeAt(0).cloneRange(); };
  document.addEventListener("selectionchange", recordar);
  const sinFoco = { onmousedown: (e) => e.preventDefault(), onpointerdown: (e) => e.preventDefault() };
  const panel = h("div", { class: "panel-formato", hidden: true });
  let familiaAbierta = null;
  const FUENTES_EXTRA = [
    { nombre: "Editorial", familia: '"CA-Playfair", Georgia, serif', italic: false },
    { nombre: "Itálica", familia: '"CA-LoraItalic", "CA-Lora", serif', italic: true },
    { nombre: "Manuscrita", familia: '"CA-Caveat", cursive', italic: false },
  ];
  const aplicarFuenteInline = (familia, italic = false) => {
    if (!rangoGuardado || rangoGuardado.collapsed || !area.contains(rangoGuardado.commonAncestorContainer)) {
      area.style.fontFamily = familia;
      area.style.fontStyle = italic ? "italic" : "";
      programar();
      return;
    }
    try {
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(rangoGuardado);
      const r = sel.getRangeAt(0);
      const frag = r.extractContents();
      const sp = document.createElement("span");
      sp.style.fontFamily = familia;
      if (italic) sp.style.fontStyle = "italic";
      sp.append(frag);
      r.insertNode(sp);
      const nr = document.createRange();
      nr.selectNodeContents(sp);
      sel.removeAllRanges();
      sel.addRange(nr);
      rangoGuardado = nr.cloneRange();
      programar();
    } catch {
      aviso("Primero seleccioná el texto.");
    }
  };
  const abrirPanel = (fam) => {
    if (familiaAbierta === fam) { panel.hidden = true; familiaAbierta = null; return; }
    familiaAbierta = fam; panel.hidden = false;
    const botones = Object.entries(NOMBRES_FORMATO[fam]).map(([c, n]) => {
      const clsExtra = (fam === "color" || fam === "fondo") ? " op-swatch" : (fam === "fuente" ? " op-fuente" : "");
      return h("button", { class: "op-formato " + c + clsExtra, type: "button", ...sinFoco, title: n, "aria-label": `${ROTULO_FAMILIA[fam]}: ${n}`,
        onclick: () => { if (aplicarFormato(area, rangoGuardado, fam, c)) { recordar(); programar(); } else aviso("Primero seleccioná el texto."); } }, n);
    });
    if (fam === "fuente") {
      for (const fx of FUENTES_EXTRA) {
        botones.push(h("button", {
          class: "op-formato op-fuente", type: "button", ...sinFoco,
          title: fx.nombre, "aria-label": `Tipo de letra: ${fx.nombre}`,
          style: `font-family: ${fx.familia};${fx.italic ? " font-style: italic;" : ""}`,
          onclick: () => aplicarFuenteInline(fx.familia, fx.italic),
        }, fx.nombre));
      }
    }
    panel.replaceChildren(
      h("div", { class: "panel-cab" }, h("span", { class: "panel-rotulo" }, ROTULO_FAMILIA[fam]), h("button", { class: "panel-cerrar", type: "button", ...sinFoco, "aria-label": "Cerrar panel", onclick: () => { panel.hidden = true; familiaAbierta = null; } }, "✕")),
      ...botones,
      h("button", { class: "op-formato quitar", type: "button", ...sinFoco, "aria-label": "Quitar " + ROTULO_FAMILIA[fam].toLowerCase(), onclick: () => {
        if (fam === "fuente") { area.style.fontFamily = ""; area.style.fontStyle = ""; }
        if (aplicarFormato(area, rangoGuardado, fam, null)) { recordar(); programar(); }
        else if (fam !== "fuente") aviso("Primero seleccioná el texto.");
        else programar();
      } }, "Quitar")
    );
  };
  // Inserta la cita (HTML ya saneado) donde estaba el cursor, sin dar foco al texto (no abre el teclado).
  const insertarCita = (html) => {
    const plantilla = document.createElement("template"); plantilla.innerHTML = sanearHTML(html);
    enlazarCitas(plantilla.content);
    const frag = plantilla.content, ultimo = frag.lastChild;
    let r = rangoGuardado && area.contains(rangoGuardado.commonAncestorContainer) ? rangoGuardado : null;
    if (r) {
      r.deleteContents();
      // Una cita es un párrafo: si el cursor está dentro de un <p>, se inserta después de ese bloque.
      let bloque = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
      while (bloque && bloque.parentNode !== area && bloque !== area) bloque = bloque.parentNode;
      if (bloque && bloque !== area) bloque.after(frag); else r.insertNode(frag);
    } else area.append(frag);
    if (ultimo) { const n = document.createRange(); n.setStartAfter(ultimo); n.collapse(true); rangoGuardado = n; }
    programar();
  };
  let tamActualPx = 16;
  const tamValEl = h("span", { class: "bw-tam-val", "aria-label": "Tamaño de letra actual" }, String(tamActualPx));
  const aplicarTamanoPx = (nuevo) => {
    tamActualPx = Math.min(36, Math.max(12, nuevo));
    tamValEl.textContent = String(tamActualPx);
    const sel = getSelection();
    const r = (sel && sel.rangeCount && area.contains(sel.getRangeAt(0).commonAncestorContainer))
      ? sel.getRangeAt(0)
      : (rangoGuardado && area.contains(rangoGuardado.commonAncestorContainer) ? rangoGuardado : null);
    if (r && !r.collapsed) {
      const span = document.createElement("span");
      span.style.fontSize = `${tamActualPx}px`;
      try {
        span.appendChild(r.extractContents());
        r.insertNode(span);
        const nr = document.createRange();
        nr.selectNodeContents(span);
        sel.removeAllRanges();
        sel.addRange(nr);
        rangoGuardado = nr.cloneRange();
      } catch {}
    } else {
      area.style.fontSize = `${tamActualPx}px`;
    }
    programar();
  };

  const abrirPanelEstilos = () => {
    if (familiaAbierta === "estilos") { panel.hidden = true; familiaAbierta = null; return; }
    familiaAbierta = "estilos"; panel.hidden = false;
    panel.replaceChildren(
      h("div", { class: "panel-cab" }, h("span", { class: "panel-rotulo" }, "Estilos de texto"), h("button", { class: "panel-cerrar", type: "button", ...sinFoco, "aria-label": "Cerrar panel", onclick: () => { panel.hidden = true; familiaAbierta = null; } }, "✕")),
      h("div", { class: "panel-presets" },
        PRESETS_ESTILO.map(([tag, nombre, desc, cls]) => h("button", {
          class: "op-preset " + cls, type: "button", ...sinFoco,
          onclick: () => { ejecutar(tag); btnEstiloLabel.textContent = nombre + " ▾"; recordar(); },
        }, h("strong", {}, nombre), h("span", {}, desc)))),
    );
  };
  const abrirPanelPlantillas = () => {
    if (familiaAbierta === "plantillas") { panel.hidden = true; familiaAbierta = null; return; }
    familiaAbierta = "plantillas"; panel.hidden = false;
    panel.replaceChildren(
      h("span", { class: "panel-rotulo" }, "Insertar plantilla"),
      h("div", { class: "panel-presets" },
        PLANTILLAS_NOTA.map(([nombre, htmlP]) => h("button", {
          class: "op-preset p-h3", type: "button", ...sinFoco,
          onclick: () => {
            if (textoPlano(area.innerHTML).trim()) {
              area.insertAdjacentHTML("beforeend", sanearHTML(htmlP));
            } else {
              area.innerHTML = sanearHTML(htmlP);
            }
            programar();
            actualizarStats();
            panel.hidden = true;
            familiaAbierta = null;
          },
        }, h("strong", {}, nombre), h("span", {}, "Tocar para insertar")))),
    );
  };

  const btnEstiloLabel = h("button", { class: "bw-btn", type: "button", "aria-label": "Estilos de texto", ...sinFoco, onclick: abrirPanelEstilos }, "Normal ▾");

  const barraH = h("div", { class: "barra-word", role: "toolbar", "aria-label": "Herramientas de documento" },
    h("div", { class: "barra-word-fila" },
      btnEstiloLabel,
      h("button", { class: "bw-btn", type: "button", "aria-label": "Tipo de letra", title: "Tipo de letra", ...sinFoco, onclick: () => abrirPanel("fuente") }, "Fuente ▾"),
      h("div", { class: "bw-tam-grupo", role: "group", "aria-label": "Tamaño de letra" },
        h("button", { type: "button", "aria-label": "Achicar texto", ...sinFoco, onclick: () => aplicarTamanoPx(tamActualPx - 1) }, "−"),
        tamValEl,
        h("button", { type: "button", "aria-label": "Agrandar texto", ...sinFoco, onclick: () => aplicarTamanoPx(tamActualPx + 1) }, "+"),
      ),
      h("button", { class: "bw-btn", type: "button", "aria-label": "Plantillas", title: "Plantillas", ...sinFoco, onclick: abrirPanelPlantillas }, "Plantillas"),
      h("button", { class: "bw-btn bw-vers", type: "button", "aria-label": "Insertar versículo", title: "Insertar versículo", ...sinFoco, onclick: () => { recordar(); hojaInsertarVersiculo(insertarCita); } }, "＋Vers."),
    ),
    h("div", { class: "barra-word-fila" },
      h("button", { class: "bw-btn", type: "button", title: "Negrita", "aria-label": "Negrita", ...sinFoco, onclick: () => ejecutar("bold") }, h("b", {}, "B")),
      h("button", { class: "bw-btn", type: "button", title: "Cursiva", "aria-label": "Cursiva", ...sinFoco, onclick: () => ejecutar("italic") }, h("i", {}, "I")),
      h("button", { class: "bw-btn", type: "button", title: "Subrayado", "aria-label": "Subrayado", ...sinFoco, onclick: () => ejecutar("underline") }, h("u", {}, "U")),
      h("button", { class: "bw-btn", type: "button", title: "Tachado", "aria-label": "Tachado", ...sinFoco, onclick: () => ejecutar("strikeThrough") }, h("s", {}, "S")),
      h("span", { class: "bw-sep", "aria-hidden": "true" }),
      h("button", { class: "bw-btn bw-sel-color-a", type: "button", title: "Color de texto", "aria-label": "Color de texto", ...sinFoco, onclick: () => abrirPanel("color") }, "A"),
      h("button", { class: "bw-btn bw-sel-fondo-a", type: "button", title: "Resaltar", "aria-label": "Resaltar", ...sinFoco, onclick: () => abrirPanel("fondo") }, "A"),
      h("span", { class: "bw-sep", "aria-hidden": "true" }),
      h("button", { class: "bw-btn", type: "button", title: "Alinear a la izquierda", "aria-label": "Alinear a la izquierda", ...sinFoco, onclick: () => ejecutar("justifyLeft") }, "⇤"),
      h("button", { class: "bw-btn", type: "button", title: "Centrar", "aria-label": "Centrar", ...sinFoco, onclick: () => ejecutar("justifyCenter") }, "⇔"),
      h("button", { class: "bw-btn", type: "button", title: "Alinear a la derecha", "aria-label": "Alinear a la derecha", ...sinFoco, onclick: () => ejecutar("justifyRight") }, "⇥"),
      h("button", { class: "bw-btn", type: "button", title: "Justificar", "aria-label": "Justificar", ...sinFoco, onclick: () => ejecutar("justifyFull") }, "☰"),
      h("span", { class: "bw-sep", "aria-hidden": "true" }),
      h("button", { class: "bw-btn", type: "button", title: "Lista con viñetas", "aria-label": "Lista con viñetas", ...sinFoco, onclick: () => ejecutar("insertUnorderedList") }, "≡"),
      h("button", { class: "bw-btn", type: "button", title: "Lista numerada", "aria-label": "Lista numerada", ...sinFoco, onclick: () => ejecutar("insertOrderedList") }, "1."),
      h("button", { class: "bw-btn", type: "button", title: "Línea separadora", "aria-label": "Línea separadora", ...sinFoco, onclick: () => ejecutar("insertHorizontalRule") }, "―"),
      h("button", { class: "bw-btn", type: "button", title: "Limpiar formato", "aria-label": "Limpiar formato", ...sinFoco, onclick: () => ejecutar("removeFormat") }, "Tx"),
      h("span", { class: "bw-sep", "aria-hidden": "true" }),
      h("button", { class: "bw-btn", type: "button", title: "Deshacer", "aria-label": "Deshacer", ...sinFoco, onclick: () => ejecutar("undo") }, "↶"),
      h("button", { class: "bw-btn", type: "button", title: "Rehacer", "aria-label": "Rehacer", ...sinFoco, onclick: () => ejecutar("redo") }, "↷"),
    ),
  );

  const vinc = (d.vinculos ?? []).length ? h("div", { class: "vinculos-doc" }, h("span", { class: "tenue" }, "Vinculada a: "),
    d.vinculos.map((k) => { const [l, c, v] = k.split("."); return h("a", { class: "chip", href: `#/leer/${l}/${c}/${v}` }, etiqueta(l, +c, +v)); })) : null;
  addEventListener("hashchange", async () => {
    document.body.classList.remove("editando-nota");
    document.removeEventListener("selectionchange", recordar);
    if (t) await guardarYa();
    if (!titulo.value.trim() && !textoPlano(area.innerHTML)) await documentos.borrar(id);
  }, { once: true });

  let formatoVisible = true;
  const btnFormato = h("button", {
    class: "boton-sec btn-toggle-fmt", type: "button", "aria-expanded": "true",
    onclick: () => {
      formatoVisible = !formatoVisible;
      barraH.hidden = !formatoVisible;
      if (!formatoVisible) { panel.hidden = true; familiaAbierta = null; }
      btnFormato.setAttribute("aria-expanded", String(formatoVisible));
      btnFormato.textContent = formatoVisible ? "Ocultar" : "Formato";
    },
  }, "Ocultar");

  const statsTxt = h("span", {}, "");
  const actualizarStats = () => {
    const limpio = (area.innerText || "").trim();
    const palabras = limpio ? limpio.split(/\s+/).length : 0;
    const mins = Math.max(1, Math.ceil(palabras / 180));
    statsTxt.textContent = palabras === 0 ? "0 palabras" : `${palabras} palabras  ${limpio.length} caracteres  ~${mins} min`;
  };
  area.addEventListener("input", actualizarStats);
  actualizarStats();

  const pantallaDoc = h("div", { class: "pantalla editor-doc" });
  let enfDoc = false;
  const btnEnfDoc = h("button", {
    class: "boton-sec btn-doc-enf", type: "button",
    onclick: () => {
      enfDoc = !enfDoc;
      pantallaDoc.classList.toggle("doc-enfoque", enfDoc);
      btnEnfDoc.textContent = enfDoc ? "Salir" : "Enfoque";
    },
  }, "Enfoque");

  pantallaDoc.replaceChildren(
    h("div", { class: "fila-doc" },
      h("a", { class: "volver", href: "#/notas" }, "‹ Notas"),
      estadoG,
      h("div", { class: "fila-doc-acciones" },
        h("button", { class: "boton-sec", type: "button", title: "Guía de Notas", "aria-label": "Ver guía del editor de Notas", onclick: () => iniciarTutorialNotas({ forzar: true }) }, "?"),
        h("button", { class: "boton-sec", type: "button", title: "Ocultar teclado", onclick: () => { area.blur(); titulo.blur(); } }, "Teclado ↓"),
        btnEnfDoc,
        btnFormato,
        h("button", { class: "boton-sec", type: "button", onclick: async () => { await guardarYa(); menuExportar(d); } }, "Exportar"),
      ),
    ),
    titulo,
    ...(vinc ? [vinc] : []),
    h("div", { class: "doc-herr-fija" }, barraH, panel),
    area,
    h("div", { class: "pie-doc-stats" }, statsTxt),
  );
  document.body.classList.add("editando-nota");
  vista.replaceChildren(pantallaDoc);
  programarTutorialNotasPrimeraVez(600);
  if (posicionDocumento?.id === id) {
    scrollTo(0, posicionDocumento.y);
    posicionDocumento = null;
  }
}
function hojaInsertarVersiculo(insertar) {
  const dispo = VERSIONES_NOTAS.filter((id) => versiones.some((x) => x.id === id));
  const sel = { version: dispo.includes(estado.version) ? estado.version : dispo[0], libro: estado.libro, cap: estado.cap, desde: 1, hasta: 1 };
  const opts = (n, actual) => Array.from({ length: n }, (_, i) => h("option", { value: i + 1, selected: i + 1 === actual }, i + 1));
  const sVer = h("select", { "aria-label": "Versión" }, dispo.map((id) => h("option", { value: id, selected: id === sel.version }, id)));
  const sLib = h("select", { "aria-label": "Libro" }, CANON.map((b) => h("option", { value: b.id, selected: b.id === sel.libro }, b.nombre)));
  const sCap = h("select", { "aria-label": "Capítulo" }), sDes = h("select", { "aria-label": "Desde el versículo" }), sHas = h("select", { "aria-label": "Hasta el versículo" });
  const previa = h("p", { class: "hoja-texto previa-cita" });
  let textos = null;
  const actualizar = async (nivel) => {
    sel.version = sVer.value; sel.libro = sLib.value;
    if (nivel <= 1) { sCap.replaceChildren(...opts(infoLibro(sel.libro).capitulos, Math.min(sel.cap, infoLibro(sel.libro).capitulos))); }
    sel.cap = +sCap.value;
    try { textos = await textosDe(sel.version); } catch { previa.textContent = "No se pudo abrir esa versión."; return; }
    const ult = ultimoVersiculo(textos, sel.libro, sel.cap) || 1;
    if (nivel <= 2) { sDes.replaceChildren(...opts(ult, Math.min(+sDes.value || 1, ult))); }
    sel.desde = +sDes.value;
    if (nivel <= 3) { sHas.replaceChildren(...opts(ult, Math.max(sel.desde, Math.min(+sHas.value || sel.desde, ult)))); }
    sel.hasta = Math.max(sel.desde, +sHas.value);
    const vs = textoDeRango(textos, sel.libro, sel.cap, sel.desde, sel.hasta);
    previa.textContent = vs.length ? `«${vs.map((x) => x.texto).join(" ")}» (${etiquetaRango(sel.libro, sel.cap, sel.desde, sel.hasta)}, ${sel.version})` : "Ese pasaje no está en esta versión.";
  };
  sVer.onchange = () => actualizar(2); sLib.onchange = () => { sel.cap = 1; actualizar(1); }; sCap.onchange = () => actualizar(2); sDes.onchange = () => actualizar(3); sHas.onchange = () => actualizar(4);
  const campo = (t, s) => h("label", { class: "campo" }, h("span", {}, t), s);
  abrirHoja("Insertar versículos", [
    h("div", { class: "grilla-cita" }, campo("Versión", sVer), campo("Libro", sLib), campo("Capítulo", sCap), campo("Desde", sDes), campo("Hasta", sHas)),
    previa,
    h("button", { class: "boton ancho", onclick: () => {
      const vs = textos ? textoDeRango(textos, sel.libro, sel.cap, sel.desde, sel.hasta) : [];
      if (!vs.length) { aviso("Ese pasaje no está en esta versión."); return; }
      cerrarHoja(); insertar(citaHTML(vs, { libro: sel.libro, cap: sel.cap, vIni: sel.desde, vFin: sel.hasta, version: sel.version }));
    } }, "Insertar en la nota"),
  ]);
  sDes.append(...opts(1, 1)); sHas.append(...opts(1, 1));
  actualizar(1);
}

// ---------- Ajustes ----------
function elegirArchivo(alElegir) {
  const archivo = h("input", { type: "file", accept: ".json,application/json", hidden: true, onchange: async (e) => { const f = e.target.files[0]; e.target.value = ""; archivo.remove(); if (f) alElegir(await f.text()); } });
  document.body.append(archivo); archivo.click();
}
async function aplicarDatos({ notas: ns = [], documentos: ds = [], marcas: ms, planes: ps }, reemplazar) {
  let r;
  if (reemplazar) {
    for (const n of await notas.lista()) await notas.borrar(n.clave);
    for (const d of await documentos.lista()) await documentos.borrar(d.id);
    for (const n of ns) await notas.guardar(n.clave, n.texto);
    for (const d of ds) await documentos.poner(d);
    if (ms) { for (const m of await marcas.lista()) await marcas.borrar(m.clave); for (const m of ms) await marcas.poner(m); }
    if (ps) { for (const p of await planesAlm.todas()) await planesAlm.quitar(p.id); for (const p of ps) await planesAlm.poner(p); }
    r = { nuevas: ns.length, unidas: 0, docs: ds.length, marcas: ms?.length ?? 0 };
  } else {
    const { notas: todas, nuevas, unidas } = unirNotas(await notas.lista(), ns);
    for (const n of todas) await notas.guardar(n.clave, n.texto);
    const agregar = unirDocumentos(await documentos.lista(), ds);
    for (const d of agregar) await documentos.poner(d);
    const cm = unirMarcas(await marcas.lista(), ms ?? []);
    for (const m of cm) await marcas.poner(m);
    const actuales = new Map((await planesAlm.todas()).map((p) => [p.id, normalizarPlan(p)]));
    for (const p of ps ?? []) await planesAlm.poner(unirPlan(actuales.get(p.id), p));
    r = { nuevas, unidas, docs: agregar.length, marcas: cm.length };
  }
  mapaMarcas = new Map((await marcas.lista()).map((m) => [m.clave, m]));
  await refrescarVinculos();
  return r;
}
function pintarAjustes() {
  const muestra = h("p", { class: "muestra" }, "En el principio era el Verbo, y el Verbo era con Dios.");
  const valor = h("span", { class: "valor" });
  const tam = (d) => { estado.letra = Math.min(32, Math.max(15, estado.letra + d)); pref.poner("letra", estado.letra); aplicarAspecto(); valor.textContent = estado.letra; };
  tam(0);
  const tema = (t) => h("button", { class: "segmento" + (estado.tema === t ? " activo" : ""), "aria-pressed": String(estado.tema === t), onclick: () => { estado.tema = t; pref.poner("tema", t); aplicarAspecto(); pintarAjustes(); } }, t === "oscuro" ? "Oscuro" : "Claro");
  const guardarCopia = async () => {
    const preferencias = Object.fromEntries(CLAVES_PREFERENCIAS.map((k) => [k, estado[k]]));
    const copia = armarCopia({ preferencias, notas: await notas.lista(), documentos: await documentos.lista(), marcas: await marcas.lista(), planes: await planesAlm.todas(), mesa: leerMesa() });
    pref.poner("ultimoRespaldo", new Date().toISOString());
    await guardarArchivo(nombreCopia(), "application/json", JSON.stringify(copia, null, 1));
  };
  const recuperarCopia = () => elegirArchivo((texto) => {
    let c; try { c = leerCopia(texto); } catch (err) { return aviso(err.message); }
    const aplicar = async (reemplazar) => {
      cerrarHoja();
      for (const [k, v] of Object.entries(c.preferencias)) { estado[k] = v; pref.poner(k, v); }
      aplicarAspecto(); aplicarPantalla();
      const r = await aplicarDatos(c, reemplazar);
      if (c.mesa) { try { combinarMesa(c.mesa, reemplazar); } catch { aviso("Se recuperaron las notas, pero no se pudieron guardar los cuadernos."); return; } }
      mapaNotas = new Map((await notas.lista()).map((n) => [n.clave, n]));
      aviso(reemplazar ? "Listo: se recuperó todo desde la copia." : `Listo: se agregaron ${r.nuevas} notas y ${r.docs} documentos.`);
      pintarAjustes();
    };
    abrirHoja("Recuperar desde una copia", [
      h("p", { class: "hoja-texto" }, `Copia del ${fechaCorta(c.fecha)}: ${c.notas.length} notas y ${c.documentos.length} documentos, más tus ajustes.`),
      h("div", { class: "columna" },
        h("button", { class: "boton", onclick: () => aplicar(false) }, "Unir con lo que tengo"),
        h("button", { class: "boton-sec peligro", type: "button", onclick: () => confirmarHoja("Reemplazar todo", "Se van a reemplazar tus notas y documentos actuales por los de la copia. ¿Seguir?", "Reemplazar", () => aplicar(true)) }, "Reemplazar todo"),
        h("button", { class: "boton-sec", onclick: () => cerrarHoja() }, "Cancelar")),
    ]);
  });
  const recuperarNotas = () => elegirArchivo(async (texto) => {
    try {
      const { notas: imp, documentos: docs } = leerRespaldo(texto);
      const r = await aplicarDatos({ notas: imp, documentos: docs }, false);
      mapaNotas = new Map((await notas.lista()).map((n) => [n.clave, n]));
      aviso(`Listo: ${r.nuevas} notas nuevas${r.docs ? `, ${r.docs} documentos` : ""}.`);
    } catch (err) { aviso(err.message); }
  });
  const exportarPDF = async () => {
    const lista = await notas.lista(), docs = await documentos.lista();
    if (!lista.length && !docs.length) return aviso("No hay notas para exportar.");
    await guardarArchivo(nombrePDF(), "application/pdf", pdfDeNotas({ notas: lista, documentos: docs }));
  };
  const swPref = (clave, rotulo, extra) => h("button", {
    class: "interruptor" + (estado[clave] ? " activo" : ""),
    "aria-pressed": String(estado[clave]),
    onclick: async () => {
      estado[clave] = !estado[clave];
      pref.poner(clave, estado[clave]);
      if (extra) await extra(estado[clave]);
      pintarAjustes();
    }
  }, h("span", { class: "pista", "aria-hidden": "true" }, h("span", { class: "perilla" })), h("span", { class: "rotulo" }, rotulo));

  vista.replaceChildren(h("div", { class: "pantalla ajustes" },
    h("p", { class: "tenue version-app" }, "Cielos Abiertos  v137"),
    h("button", { type: "button", class: "boton-sec ancho", "data-tut": "ver-tutorial", style: "margin-bottom:10px", onclick: () => iniciarTutorial({ forzar: true }) }, "Ver tutorial guiado"),
    crearTarjetaActualizaciones(h, aviso),
    (() => {
      const pr = obtenerProgreso();
      return h("button", {
        type: "button",
        class: "prog-mini-strip",
        onclick: () => abrirHojaProgreso(h, {
          abrirHoja,
          pendientesMemo: pendientesMemorizar().length,
          totalMemo: (() => { try { return JSON.parse(localStorage.getItem("ca.memorizar.v103") || "[]").length; } catch { return 0; } })(),
          onIrHerramienta: () => abrirCentro(),
        }),
      },
        h("div", {}, h("strong", {}, `${pr.racha}`), h("span", {}, "Racha")),
        h("div", {}, h("strong", {}, `${pr.capitulos}`), h("span", {}, "Capítulos")),
        h("div", {}, h("strong", {}, `${pendientesMemorizar().length}`), h("span", {}, "Repasos hoy")),
        h("div", {}, h("strong", {}, pr.mejorQuiz ? `${pr.mejorQuiz}/10` : "-"), h("span", {}, "Quiz")));
    })(),
    h("section", {}, h("h3", {}, "Apariencia y lectura"),
      h("div", { class: "segmentos ajustes-grid-4" },
        [["oscuro", "Oscuro"], ["amoled", "AMOLED"], ["sepia", "Sepia"], ["claro", "Claro"]].map(([id, lbl]) =>
          h("button", { class: "segmento" + (estado.tema === id ? " activo" : ""), "aria-pressed": String(estado.tema === id),
            onclick: () => { estado.tema = id; pref.poner("tema", id); aplicarAspecto(); pintarAjustes(); } }, lbl))),
      h("div", { class: "segmentos ajustes-grid-3", style: "margin-top:8px" },
        [["clasica", "Clásica"], ["moderna", "Moderna"], ["editorial", "Editorial"]].map(([id, lbl]) =>
          h("button", { class: "segmento" + ((estado.fuenteLectura || "clasica") === id ? " activo" : ""), "aria-pressed": String((estado.fuenteLectura || "clasica") === id),
            onclick: () => { estado.fuenteLectura = id; pref.poner("fuenteLectura", id); aplicarAspecto(); pintarAjustes(); } }, lbl))),
      h("div", { class: "fila-tam" }, h("button", { class: "boton-sec", "aria-label": "Achicar letra", onclick: () => tam(-1) }, "A−"), valor, h("button", { class: "boton-sec", "aria-label": "Agrandar letra", onclick: () => tam(1) }, "A+")),
      muestra,
      swPref("capas", "Mostrar estudio versículo por versículo al leer"),
      swPref("modoEnfoque", "Abrir la lectura en Modo Enfoque (pantalla completa)"),
      swPref("pantallaEncendida", "Mantener la pantalla encendida", async (v) => {
        if (!(await aplicarPantalla()) && v) aviso("Este dispositivo no permite mantener la pantalla encendida.");
      }),
      h("button", { class: "boton-sec ancho", onclick: () => (location.hash = "#/plan") }, "Plan de lectura")),
    h("section", {}, h("h3", {}, "Audio"),
      h("button", { class: "boton-sec", onclick: abrirAjustesDeAudio }, "Ajustes de audio y temporizador")),
    (() => {
      const estadoOffline = h("p", { class: "tenue" }, "Comprobando versiones guardadas…");
      const btnBorrarOffline = h("button", { class: "boton-sec peligro", style: "display:none", onclick: async () => {
        confirmarHoja("Borrar Biblias sin conexión", "¿Querés borrar las Biblias descargadas para liberar espacio?", "Borrar", async () => {
          await caches.delete("cielos-abiertos-biblias-v1").catch(() => {});
          aviso("Biblias sin conexión borradas.");
          actualizarEstadoCache();
        });
      } }, "Borrar Biblias guardadas");
      const btnDescargarTodas = h("button", { class: "boton-sec", onclick: async () => {
        btnDescargarTodas.disabled = true;
        let ok = 0;
        const cache = "caches" in globalThis ? await caches.open("cielos-abiertos-biblias-v1").catch(() => null) : null;
        for (let i = 0; i < versiones.length; i++) {
          const v = versiones[i];
          btnDescargarTodas.textContent = `Descargando ${i + 1}/${versiones.length} (${v.id})…`;
          try {
            const url = "biblias/" + v.archivo;
            const resp = await fetch(url);
            if (resp.ok) { if (cache) await cache.put(url, resp.clone()); ok++; }
          } catch {}
        }
        btnDescargarTodas.disabled = false;
        btnDescargarTodas.textContent = "Guardar todas sin conexión";
        aviso(`Listo: ${ok} de ${versiones.length} Biblias guardadas sin conexión.`);
        actualizarEstadoCache();
      } }, "Guardar todas sin conexión");
      const actualizarEstadoCache = async () => {
        if (!("caches" in globalThis)) { estadoOffline.textContent = "El navegador administra el guardado sin conexión."; return; }
        const cache = await caches.open("cielos-abiertos-biblias-v1").catch(() => null);
        if (!cache) return;
        const hits = await Promise.all(versiones.map(async (v) => [v.id, !!(await cache.match("biblias/" + v.archivo))]));
        const guardadas = hits.filter(([, si]) => si).map(([id]) => id);
        btnBorrarOffline.style.display = guardadas.length ? "" : "none";
        estadoOffline.textContent = guardadas.length === versiones.length
          ? `Todas las versiones están listas sin conexión (${guardadas.join(", ")}).`
          : guardadas.length ? `Guardadas sin conexión: ${guardadas.join(", ")}.` : "Todavía no descargaste Biblias para usar sin conexión.";
      };
      actualizarEstadoCache();
      return h("section", {}, h("h3", {}, "Sin conexión"), estadoOffline, h("div", { class: "columna" }, btnDescargarTodas, btnBorrarOffline));
    })(),
    h("section", {}, h("h3", {}, "Respaldo y mantenimiento"),
      pref.leer("ultimoRespaldo", null) ? h("p", { class: "tenue" }, "Último respaldo: " + fechaCorta(pref.leer("ultimoRespaldo", null))) : null,
      h("div", { class: "columna" },
        h("button", { class: "boton", onclick: guardarCopia }, "Guardar copia completa"),
        h("button", { class: "boton-sec", onclick: recuperarCopia }, "Recuperar copia completa"),
        h("button", { class: "boton-sec", onclick: exportarPDF }, "Exportar notas en PDF"),
        h("button", { class: "boton-sec", onclick: recuperarNotas }, "Importar solo notas"),
        h("button", { class: "boton-sec", onclick: async () => {
          if ("caches" in globalThis) {
            const keys = await caches.keys();
            await Promise.all(keys.filter((k) => k !== "cielos-abiertos-biblias-v1").map((k) => caches.delete(k)));
          }
          location.reload();
        } }, "Actualizar caché de la app")))));
}

// ---------- Plan de lectura ----------
const hoyISO = () => { const f = new Date(); return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, "0")}-${String(f.getDate()).padStart(2, "0")}`; };
const etiquetaCap = (k) => { const [l, c] = k.split("."); return `${nombreLibro(l)} ${c}`; };
async function pintarPlan() {
  const plan = await planActivo();
  const cuerpo = [h("h2", { class: "titulo-pantalla" }, "Plan de lectura")];
  if (!plan) {
    cuerpo.push(h("p", { class: "tenue" }, "Elegí un plan. Tu avance queda guardado en este teléfono y entra en la copia de la app."),
      h("ul", { class: "lista-notas" }, Object.entries(PLANES).map(([id, p]) => h("li", {}, h("button", { class: "resultado", onclick: async () => { await planesAlm.poner(nuevoPlan(id, new Date(), true)); pintarPlan(); } },
        h("span", { class: "ref" }, p.nombre, h("span", { class: "tipo" }, `${diasDelPlan(id).length} días`)), h("span", { class: "frag" }, `${p.capitulos().length} capítulos`))))));
  } else {
    const a = avance(plan), P = PLANES[plan.id];
    const guardarP = async (n) => { await planesAlm.poner(n); pintarPlan(); };
    cuerpo.push(
      h("div", { class: "tarjeta-plan" }, h("h3", {}, P.nombre),
        h("div", { class: "barra-avance", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(a.porcentaje) }, h("span", { style: `width:${a.porcentaje}%` })),
        h("div", { class: "plan-stats-grid" },
          h("div", { class: "plan-stat" }, h("strong", {}, `${a.porcentaje}%`), h("span", {}, "Avance")),
          h("div", { class: "plan-stat" }, h("strong", {}, `${a.hechos}/${a.total}`), h("span", {}, "Capítulos")),
          h("div", { class: "plan-stat" }, h("strong", {}, `${a.dia + 1}/${diasDelPlan(plan.id).length}`), h("span", {}, "Día"))),
        a.terminado ? h("p", { class: "exito", style: "margin-top:8px" }, "¡Terminaste el plan!") : a.atrasados ? h("p", { class: "tenue", style: "margin-top:8px" }, `Tenés ${a.atrasados} ${a.atrasados === 1 ? "día" : "días"} con lectura pendiente.`) : null),
      h("h3", {}, "Lectura de hoy"),
      h("ul", { class: "lista-plan" }, a.deHoy.map((k) => { const leido = plan.leidos.includes(k); const [l, c] = k.split(".");
        return h("li", { class: leido ? "hecho" : "" },
          h("button", { class: "check", "aria-pressed": String(leido), "aria-label": (leido ? "Desmarcar " : "Marcar como leído ") + etiquetaCap(k), onclick: () => guardarP(marcarLeido(plan, k, !leido)) }, leido ? "✓" : ""),
          h("a", { href: `#/leer/${l}/${c}` }, etiquetaCap(k))); })),
      a.siguiente ? h("a", { class: "boton ancho", href: `#/leer/${a.siguiente.split(".").join("/")}`, style: "text-align:center;text-decoration:none;margin-top:8px" }, `Continuar en ${etiquetaCap(a.siguiente)}`) : null,
      h("h3", { style: "margin-top:18px" }, "Recordatorios gratuitos"),
      h("button", { class: "interruptor" + (plan.recordatorio ? " activo" : ""), style: "width:100%;justify-content:flex-start;gap:12px", "aria-pressed": String(plan.recordatorio), onclick: () => guardarP({ ...plan, recordatorio: !plan.recordatorio }) },
        h("span", { class: "pista", "aria-hidden": "true" }, h("span", { class: "perilla" })), h("span", { class: "rotulo", style: "display:inline;color:var(--texto)" }, "Recordarme la lectura al abrir la app")),
      (() => {
        const horaActual = pref.leer("horaRecordatorio", "08:00");
        const inpHora = h("input", { type: "time", class: "plan-hora-input", value: horaActual,
          onchange: (e) => pref.poner("horaRecordatorio", e.target.value || "08:00") });
        const crearAlarmaICS = async () => {
          const [hh, mm] = (inpHora.value || "08:00").split(":").map(Number);
          const hoy = new Date();
          const pad = (n) => String(n).padStart(2, "0");
          const f = `${hoy.getFullYear()}${pad(hoy.getMonth() + 1)}${pad(hoy.getDate())}`;
          const dtStart = `${f}T${pad(hh)}${pad(mm)}00`;
          const dtEnd = `${f}T${pad(hh)}${pad((mm + 15) % 60)}00`;
          const ics = [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//Cielos Abiertos//Biblia//ES",
            "BEGIN:VEVENT",
            `UID:cielos-abiertos-plan-${Date.now()}@local`,
            `DTSTAMP:${f}T000000Z`,
            `DTSTART:${dtStart}`,
            `DTEND:${dtEnd}`,
            "RRULE:FREQ=DAILY",
            `SUMMARY:Lectura diaria (${P.nombre})`,
            "DESCRIPTION:Tu momento diario de lectura bíblica y devocional en Cielos Abiertos.",
            "BEGIN:VALARM",
            "TRIGGER:-PT0M",
            "ACTION:DISPLAY",
            "DESCRIPTION:Hora de tu lectura diaria en Cielos Abiertos",
            "END:VALARM",
            "END:VEVENT",
            "END:VCALENDAR",
          ].join("\r\n");
          const bytes = new TextEncoder().encode(ics);
          await guardarArchivo("recordatorio-cielos-abiertos.ics", "text/calendar", bytes);
          aviso("Archivo de alarma creado. Abrilo con tu Calendario para activar el aviso diario.");
        };
        const probarNotif = async () => {
          if (!("Notification" in globalThis)) { aviso("Tu lectura de hoy ya está lista."); return; }
          try {
            const p = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
            if (p === "granted") {
              new Notification("Cielos Abiertos", { body: `Lectura de hoy: ${a.deHoy.map(etiquetaCap).join(", ")}` });
              aviso("Notificación de prueba enviada.");
            } else {
              aviso("Activá la alarma en el Calendario para recibir avisos todos los días.");
            }
          } catch {
            aviso("Activá la alarma en el Calendario para recibir avisos todos los días.");
          }
        };
        return h("div", { class: "columna", style: "margin-top:8px" },
          h("div", { class: "plan-hora-row" }, h("span", {}, "Hora del aviso diario"), inpHora),
          h("button", { class: "boton-sec ancho", type: "button", onclick: crearAlarmaICS }, "Crear alarma diaria en Calendario (gratis)"),
          h("button", { class: "boton-sec ancho", type: "button", onclick: probarNotif }, "Probar notificación ahora"),
          h("p", { class: "tenue", style: "font-size:12.5px" }, "La alarma de Calendario funciona gratis aunque la app esté cerrada y sin internet."));
      })(),
      h("button", { class: "boton-sec peligro", type: "button", style: "margin-top:12px", onclick: () => confirmarHoja("Dejar el plan", "Se va a borrar el avance de este plan. ¿Seguir?", "Dejar el plan", async () => { await planesAlm.quitar(plan.id); pintarPlan(); }) }, "Dejar el plan"));
  }
  vista.replaceChildren(h("div", { class: "pantalla" }, cuerpo));
}
async function recordatorioDelPlan() {
  const plan = await planActivo();
  if (!plan?.recordatorio || pref.leer("avisoPlan", "") === hoyISO()) return;
  const a = avance(plan); if (a.terminado || a.hoyCompleto) return;
  pref.poner("avisoPlan", hoyISO());
  aviso(`Lectura de hoy: ${a.deHoy.map(etiquetaCap).join(", ")}`);
}

// ---------- Personaje o lugar ----------
async function pintarPersonaje(nombre) {
  vista.replaceChildren(h("div", { class: "pantalla" }, h("p", { class: "tenue centro" }, "Reuniendo…")));
  const r = reunirPersonaje(nombre, await todoElMaterial());
  const cuerpo = [h("h2", { class: "titulo-pantalla" }, nombre)];
  if (r.variantes.length > 1) cuerpo.push(h("p", { class: "tenue" }, "También: " + r.variantes.filter((v) => v !== nombre).join(", ")));
  cuerpo.push(h("p", { class: "tenue" }, "Solo se muestra lo que ya está en el material de estudio de la app."));
  if (r.fichas.length) cuerpo.push(h("h3", {}, "Fichas"), r.fichas.map(({ libro, ficha: f }) => h("button", { class: "resultado", onclick: async () => { const m = await materialDe(libro); hojaFicha(m.indice.porId.get(f.id) ?? f, libro, m.indice.porId); } },
    h("span", { class: "ref" }, f.nombre, h("span", { class: "tipo" }, `${etiquetaFicha(f.tipo)}  ${nombreLibro(libro)}`)), h("span", { class: "frag" }, (f.resumen || f.historia || "").slice(0, 180)))));
  const lugar = (libro, x) => `#/leer/${libro}/${x.cap}${x.vIni ? "/" + x.vIni : ""}`;
  if (r.anadidos.length) cuerpo.push(h("h3", {}, "Añadidos que lo mencionan", h("span", { class: "cuenta" }, r.anadidos.length)), r.anadidos.map(({ libro, anadido: a }) => h("a", { class: "resultado", href: lugar(libro, a) },
    h("span", { class: "ref" }, etiqueta(libro, a.cap, a.vIni)), h("span", { class: "frag" }, a.texto.length > 200 ? a.texto.slice(0, 200) + "…" : a.texto))));
  if (r.alusiones.length) cuerpo.push(h("h3", {}, "Alusiones", h("span", { class: "cuenta" }, r.alusiones.length)), r.alusiones.map(({ libro, alusion: a }) => h("a", { class: "resultado", href: lugar(libro, a) },
    h("span", { class: "ref" }, etiqueta(libro, a.cap, a.vIni)), h("span", { class: "frag" }, a.ancla || ""))));
  if (!r.fichas.length && !r.anadidos.length && !r.alusiones.length) cuerpo.push(h("p", { class: "vacio" }, "No hay material de estudio sobre este nombre."));
  vista.replaceChildren(h("div", { class: "pantalla" }, h("button", { class: "volver", onclick: () => history.back() }, "‹ Volver"), cuerpo));
}

// ---------- Rutas ----------

const barraProgreso = h("div", { class: "progreso-cap", "aria-hidden": "true" }, h("div", { class: "progreso-cap-fill" }));
document.body.appendChild(barraProgreso);
const actualizarProgreso = () => {
  const enLectura = (location.hash || "#/leer").startsWith("#/leer") && vista.querySelector(".lectura");
  barraProgreso.hidden = !enLectura;
  if (!enLectura) return;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const pct = Math.min(100, Math.max(0, (scrollY / maxScroll) * 100));
  barraProgreso.firstChild.style.width = pct.toFixed(1) + "%";
};
addEventListener("scroll", actualizarProgreso, { passive: true });

async function enrutar() {
  confirmarNotaPendiente();
  cerrarHoja(true);
  const [, ruta = "leer", ...args] = (location.hash || "#/leer").slice(1).split("/");
  if (retornoDeCita && retornoDeCita.href !== location.hash) retornoDeCita = null;
  const r = ["buscar", "notas", "ajustes", "devocionales", "estudio", "leer", "plan", "personaje"].includes(ruta) ? ruta : "leer";
  document.querySelectorAll(".nav a").forEach((a) => a.toggleAttribute("aria-current", a.dataset.r === r));
  document.body.classList.toggle("en-enfoque", r === "leer" && estado.modoEnfoque);
  if (r !== "leer" && modoSeleccion) salirModoSeleccion();
  if (r === "leer") {
    if (args[0] && infoLibro(args[0])) {
      const b = infoLibro(args[0]);
      const cap = Math.min(Math.max(1, +args[1] || 1), b.capitulos);
      if (b.id !== estado.libro || cap !== estado.cap) estado.editando = null;
      estado.libro = b.id; estado.cap = cap; pref.poner("libro", b.id); pref.poner("cap", cap);
    }
    pintarBarra("leer");
    const mantener = !args[0] && pintarLectura.ultima === `${estado.libro}.${estado.cap}`;
    pintarLectura.ultima = `${estado.libro}.${estado.cap}`;
    await pintarLectura(false, args[2] ? +args[2] : null);
    if (mantener && pintarLectura.y != null) scrollTo(0, pintarLectura.y);
  } else {
    pintarBarra(r);
    if (r === "devocionales") pintarDevocional(args[0]);
    else if (r === "estudio") pintarEstudio();
    else if (r === "plan") pintarPlan();
    else if (r === "personaje") pintarPersonaje(decodeURIComponent(args.join("/")));
    else if (r === "buscar") pintarBuscar(args[0] === "estudios"); else if (r === "notas") pintarNotas(args); else pintarAjustes();
    scrollTo(0, 0);
  }
}
addEventListener("scroll", () => { if (vista.querySelector(".lectura")) pintarLectura.y = scrollY; }, { passive: true });
addEventListener("hashchange", enrutar);

await cargarLista();
await enrutar();
recordatorioDelPlan();


// Navegación con flechas en Modo Enfoque y botón volver arriba en capítulos largos
addEventListener("keydown", (e) => {
  if (!estado.modoEnfoque || !hoja.hidden || e.target.closest("input, textarea, select, [contenteditable]")) return;
  if (e.key === "ArrowRight") vista.querySelector(".enfoque-zona-der")?.click();
  else if (e.key === "ArrowLeft") vista.querySelector(".enfoque-zona-izq")?.click();
});
const btnSubir = h("button", {
  class: "boton-subir", type: "button", "aria-label": "Volver arriba", title: "Volver arriba", hidden: true,
  onclick: () => scrollTo({ top: 0, behavior: "smooth" }),
}, "↑");
document.body.append(btnSubir);
addEventListener("scroll", () => {
  btnSubir.hidden = estado.modoEnfoque || scrollY < 520 || !vista.querySelector(".lectura");
}, { passive: true });

// ---------- v104: gestos de capítulo (swipe) y barra superior colapsable ----------
(() => {
  let sx = 0, sy = 0, activo = false;
  document.addEventListener("touchstart", (e) => {
    if (!location.hash.startsWith("#/leer/") && location.hash !== "" && location.hash !== "#/") return;
    if (document.querySelector(".hoja-fondo") || document.querySelector(".pulpito-overlay")) return;
    const t = e.touches[0];
    if (!t) return;
    sx = t.clientX; sy = t.clientY; activo = true;
  }, { passive: true });
  document.addEventListener("touchend", (e) => {
    if (!activo) return;
    activo = false;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) < 88 || Math.abs(dy) > Math.abs(dx) * 0.45) return;
    const sel = globalThis.getSelection?.();
    if (sel && String(sel).trim().length > 0) return;
    const b = infoLibro(estado.libro);
    if (!b) return;
    const idx = CANON.indexOf(b);
    if (dx < 0) {
      if (estado.cap < b.capitulos) location.hash = `#/leer/${b.id}/${estado.cap + 1}`;
      else if (idx < CANON.length - 1) location.hash = `#/leer/${CANON[idx + 1].id}/1`;
    } else {
      if (estado.cap > 1) location.hash = `#/leer/${b.id}/${estado.cap - 1}`;
      else if (idx > 0) location.hash = `#/leer/${CANON[idx - 1].id}/${CANON[idx - 1].capitulos}`;
    }
  }, { passive: true });

  // v123: La barra superior y el progreso quedan siempre fijos en lectura normal;
  // solo se ocultan en Modo Enfoque (manejado por CSS body.en-enfoque).
  window.addEventListener("hashchange", () => {
    document.querySelector(".barra")?.classList.remove("barra-oculta");
    document.querySelector(".progreso-cap")?.classList.remove("barra-oculta");
  });
})();

// ---------- v105: memoria automática de posición de scroll por capítulo ----------
(() => {
  let tm;
  window.addEventListener("scroll", () => {
    if (!location.hash.startsWith("#/leer/") && location.hash !== "" && location.hash !== "#/") return;
    clearTimeout(tm);
    tm = setTimeout(() => {
      if (estado?.libro && estado?.cap) guardarScrollCap(estado.libro, estado.cap, window.scrollY);
    }, 250);
  }, { passive: true });
})();

// ---------- v118: tutorial guiado de una sola vez ----------
programarTutorialPrimeraVez(950);

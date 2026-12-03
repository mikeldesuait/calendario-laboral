'use strict';
// ============================================================
// CONFIG
// ============================================================
let currentYear = 2027;
const STORAGE_KEY = 'calendario-laboral-v2';
const SAVED_STORAGE_KEY = 'calendario-laboral-saved';
// ============================================================
// FESTIVOS 2027 (BOE-A-2026-21254)
// ============================================================
// Nacionales NO sustituibles (fijas por ley en todo el Estado).
const FESTIVOS_NACIONALES = [
  '2027-01-01', // Año Nuevo
  '2027-03-26', // Viernes Santo
  '2027-05-01', // Fiesta del Trabajo
  '2027-10-12', // Fiesta Nacional de España
  '2027-11-01', // Todos los Santos
  '2027-12-06', // Día de la Constitución
  '2027-12-08', // Inmaculada Concepción
  '2027-12-25', // Natividad del Señor
];
// Por CCAA: incluye las nacionales sustituibles (6/01, 19/03, 25/03, 16/08)
// que cada comunidad decide mantener, más las autonómicas propias.
// Fuente: Calendario Laboral 2027 (BOE / NIPO 230-26-057-8).
const FESTIVOS_AUTONOMICOS = {
  'Andalucía':            ['2027-01-06','2027-03-25','2027-02-28','2027-08-16'],
  'Aragón':               ['2027-01-06','2027-03-25','2027-04-23','2027-08-16'],
  'Asturias':             ['2027-01-06','2027-03-25','2027-09-08','2027-08-16'],
  'Illes Balears':        ['2027-01-06','2027-03-01','2027-03-29'],
  'Canarias':             ['2027-01-06','2027-03-25'],
  'Cantabria':            ['2027-01-06','2027-07-28','2027-09-15'],
  'Castilla-La Mancha':   ['2027-01-06','2027-05-27','2027-05-31'],
  'Castilla y León':      ['2027-01-06','2027-04-23','2027-08-16'],
  'Cataluña':             ['2027-03-29','2027-06-24','2027-09-11'],
  'Extremadura':          ['2027-01-06','2027-03-25','2027-09-08','2027-10-11'],
  'Galicia':              ['2027-01-06','2027-03-19','2027-03-25','2027-05-17'],
  'Com. de Madrid':       ['2027-01-06','2027-03-19','2027-03-25','2027-08-16'],
  'Región de Murcia':     ['2027-01-06','2027-03-19','2027-03-25','2027-06-09'],
  'C. Foral Navarra':     ['2027-01-06','2027-03-19','2027-03-25','2027-03-29'],
  'País Vasco':           ['2027-01-06','2027-03-25','2027-03-29','2027-10-07'],
  'La Rioja':             ['2027-01-06','2027-03-25','2027-06-09'],
  'Comunitat Valenciana': ['2027-01-06','2027-03-19','2027-03-29','2027-10-09'],
  'Ciudad de Ceuta':      ['2027-01-06','2027-03-25','2027-05-17','2027-08-05'],
  'Ciudad de Melilla':    ['2027-01-06','2027-03-10','2027-03-25','2027-05-17'],
};// Nombres legibles de los festivos. Si falta alguno, la app mostrará "Festivo".
const FESTIVOS_NOMBRES = {
  // Nacionales
  '2027-01-01': 'Año Nuevo',
  '2027-03-26': 'Viernes Santo',
  '2027-05-01': 'Fiesta del Trabajo',
  '2027-10-12': 'Fiesta Nacional de España',
  '2027-11-01': 'Todos los Santos',
  '2027-12-06': 'Día de la Constitución',
  '2027-12-08': 'Inmaculada Concepción',
  '2027-12-25': 'Natividad del Señor',
  // Sustituibles comunes
  '2027-01-06': 'Epifanía del Señor (Reyes)',
  '2027-03-19': 'San José',
  '2027-03-25': 'Jueves Santo',
  '2027-03-29': 'Lunes de Pascua',
  '2027-08-16': 'Asunción (trasladada)',
  // Autonómicas conocidas
  '2027-02-28': 'Día de Andalucía',
  '2027-03-01': 'Día de les Illes Balears',
  '2027-03-10': 'Día de la Autonomía de Melilla',
  '2027-04-23': 'Día de Aragón / Castilla y León',
  '2027-05-17': 'Día das Letras Galegas / Ceuta/Melilla',
  '2027-05-27': 'Corpus (Castilla-La Mancha)',
  '2027-05-31': 'Día de Castilla-La Mancha',
  '2027-06-09': 'Día de la Región de Murcia / La Rioja',
  '2027-06-24': 'Sant Joan (Cataluña)',
  '2027-07-28': 'Día de las Instituciones (Cantabria)',
  '2027-08-05': 'Nuestra Señora de África (Ceuta)',
  '2027-09-08': 'Día de Asturias / Extremadura',
  '2027-09-11': 'Diada Nacional de Catalunya',
  '2027-09-15': 'La Bien Aparecida (Cantabria)',
  '2027-10-07': 'Día del País Vasco',
  '2027-10-09': 'Día de la Comunitat Valenciana',
  '2027-10-11': 'Día de Extremadura',
};

// ============================================================
// UTILIDADES
// ============================================================
const pad2 = n => String(n).padStart(2, '0');
const isoDate = (y, m, d) => `${y}-${pad2(m)}-${pad2(d)}`;
const daysInMonth = (y, m) => new Date(y, m, 0).getDate();
const weekdayIndex = date => (date.getDay() + 6) % 7; // Lunes=0, Domingo=6
const DIAS_SEMANA = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const DIAS_ABREV = ['L','M','X','J','V','S','D'];
const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
// Minutos entre dos HH:MM
function minutosEntre(entrada, salida) {
  if (!entrada || !salida) return 0;
  const [h1, m1] = entrada.split(':').map(Number);
  const [h2, m2] = salida.split(':').map(Number);
  return Math.max(0, (h2 * 60 + m2) - (h1 * 60 + m1));
}
function horasDia(cfg) {
  if (!cfg.enabled) return 0;
  let min = 0;
  min += minutosEntre(cfg.entrada1, cfg.salida1);
  if (cfg.split) min += minutosEntre(cfg.entrada2, cfg.salida2);
  return min / 60;
}
// ============================================================
// ESTADO
// ============================================================
function defaultSchedule() {
  return DIAS_SEMANA.map((_, i) => ({
    enabled: i < 5,
    split: false,
    entrada1: '09:00',
    salida1: '14:00',
    entrada2: '15:00',
    salida2: '18:00',
  }));
}
// Construye la lista-semilla de festivos nacionales en formato editable.
function seedFestivosNacionales() {
  return FESTIVOS_NACIONALES.map(iso => ({ fecha: iso, nombre: FESTIVOS_NOMBRES[iso] || 'Festivo nacional' }));
}
// Construye el objeto-semilla de festivos autonómicos por CCAA.
function seedFestivosAutonomicos() {
  const out = {};
  Object.keys(FESTIVOS_AUTONOMICOS).forEach(ccaa => {
    out[ccaa] = FESTIVOS_AUTONOMICOS[ccaa].map(iso => ({ fecha: iso, nombre: FESTIVOS_NOMBRES[iso] || 'Festivo autonómico' }));
  });
  return out;
}
function defaultState() {
  const invierno = defaultSchedule();
  return {
    ccaa: 'Com. de Madrid',
    local1: '',
    local2: '',
    schedule: invierno,
    // Horario de verano: por defecto copia del de invierno y desactivado.
    scheduleSummer: JSON.parse(JSON.stringify(invierno)),
    veranoEnabled: false,
    veranoDesde: '2027-06-21',
    veranoHasta: '2027-09-21',
    scheduleConfigured: false,
    vacations: [],
    extraDays: [],
    personalDays: [],
    horasConvenio: null,
    festivosQuitados: [],
    festivosExtra: [],
    aplicarCompensacionFestivos: true,
    diasCompensacion: {},
    // --- Cuadrante diario (opcional, Fase 3) ---
    // enabled=false => la app usa horario semanal como hasta ahora.
    // porAño[anio]["YYYY-MM-DD"] = horas (0 = descanso explícito).
    cuadrante: { enabled: false, porAño: {} },
    // --- Editor de festivos (listas editables por perfil) ---
    festivosYear: 2027,
    festivosNacionales: seedFestivosNacionales(),
    festivosAutonomicos: seedFestivosAutonomicos(),
    festivosLocales: [],
  };
}
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const def = defaultState();
    // normalizar schedule por si viene de versión antigua
    const sched = Array.isArray(parsed.schedule) ? parsed.schedule : def.schedule;
    const configured = parsed.scheduleConfigured === true;
    // horasConvenio: aceptamos número o null; si viene como string, lo parseamos.
    let hc = parsed.horasConvenio;
    if (hc === '' || hc === undefined) hc = null;
    else if (typeof hc === 'string') hc = Number(hc);
    if (hc !== null && (!isFinite(hc) || hc < 0)) hc = null;
    const schedSummer = Array.isArray(parsed.scheduleSummer) ? parsed.scheduleSummer : JSON.parse(JSON.stringify(sched));
    const veranoEnabled = parsed.veranoEnabled === true;
    const veranoDesde = (typeof parsed.veranoDesde === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.veranoDesde)) ? parsed.veranoDesde : def.veranoDesde;
    const veranoHasta = (typeof parsed.veranoHasta === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.veranoHasta)) ? parsed.veranoHasta : def.veranoHasta;
    const festivosQuitados = Array.isArray(parsed.festivosQuitados)
      ? parsed.festivosQuitados.filter(x => typeof x === 'string')
      : [];
    const festivosExtra = Array.isArray(parsed.festivosExtra)
      ? parsed.festivosExtra.filter(x => x && typeof x.fecha === 'string').map(x => ({ fecha: x.fecha, nombre: String(x.nombre || 'Festivo') }))
      : [];
    // ---- Sembrar / migrar editor de festivos ----
    const festivosYear = Number.isInteger(parsed.festivosYear) ? parsed.festivosYear : def.festivosYear;
    const festivosNacionales = Array.isArray(parsed.festivosNacionales)
      ? parsed.festivosNacionales
          .filter(x => x && typeof x.fecha === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.fecha))
          .map(x => ({ fecha: x.fecha, nombre: String(x.nombre || 'Festivo nacional') }))
      : seedFestivosNacionales();
    let festivosAutonomicos;
    if (parsed.festivosAutonomicos && typeof parsed.festivosAutonomicos === 'object' && !Array.isArray(parsed.festivosAutonomicos)) {
      festivosAutonomicos = {};
      Object.keys(parsed.festivosAutonomicos).forEach(ccaa => {
        const arr = parsed.festivosAutonomicos[ccaa];
        if (!Array.isArray(arr)) return;
        festivosAutonomicos[ccaa] = arr
          .filter(x => x && typeof x.fecha === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.fecha))
          .map(x => ({ fecha: x.fecha, nombre: String(x.nombre || 'Festivo autonómico') }));
      });
      // Si faltan CCAA respecto a la semilla, las rellenamos (p.ej. import antiguo)
      const seeds = seedFestivosAutonomicos();
      Object.keys(seeds).forEach(ccaa => {
        if (!festivosAutonomicos[ccaa]) festivosAutonomicos[ccaa] = seeds[ccaa];
      });
    } else {
      festivosAutonomicos = seedFestivosAutonomicos();
    }
    let festivosLocales;
    if (Array.isArray(parsed.festivosLocales)) {
      festivosLocales = parsed.festivosLocales
        .filter(x => x && typeof x.fecha === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.fecha))
        .map(x => ({ fecha: x.fecha, nombre: String(x.nombre || 'Festivo local') }));
    } else {
      // Migrar local1/local2 antiguos a festivosLocales
      festivosLocales = [];
      [parsed.local1, parsed.local2].forEach(f => {
        if (typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f)) {
          festivosLocales.push({ fecha: f, nombre: 'Festivo local' });
        }
      });
    }
    let cuadrante = { enabled: false, porAño: {} };
    if (parsed.cuadrante && typeof parsed.cuadrante === 'object' && !Array.isArray(parsed.cuadrante)) {
      cuadrante.enabled = parsed.cuadrante.enabled === true;
      const src_por = parsed.cuadrante.porAño;
      if (src_por && typeof src_por === 'object' && !Array.isArray(src_por)) {
        const clean = {};
        Object.keys(src_por).forEach(anio => {
          if (!/^\d{4}$/.test(anio)) return;
          const dias = src_por[anio];
          if (!dias || typeof dias !== 'object' || Array.isArray(dias)) return;
          const cleanDias = {};
          Object.keys(dias).forEach(iso => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return;
            const v = Number(dias[iso]);
            if (isFinite(v) && v >= 0 && v <= 24) cleanDias[iso] = v;
          });
          clean[anio] = cleanDias;
        });
        cuadrante.porAño = clean;
      }
    }
    return {
      ...def,
      ...parsed,
      schedule: sched,
      scheduleSummer: schedSummer,
      veranoEnabled,
      veranoDesde,
      veranoHasta,
      scheduleConfigured: configured,
      horasConvenio: hc,
      festivosQuitados,
      festivosExtra,
      aplicarCompensacionFestivos: parsed.aplicarCompensacionFestivos !== false,
      diasCompensacion: (parsed.diasCompensacion && typeof parsed.diasCompensacion === "object") ? parsed.diasCompensacion : {},
      festivosYear,
      festivosNacionales,
      festivosAutonomicos,
      festivosLocales,
      cuadrante,
    };
  } catch { return defaultState(); }
}
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
}
let state = loadState();
// ============================================================
// FESTIVOS APLICADOS
// ============================================================
function _enAñoActual(f) {
  if (!f || typeof f.fecha !== 'string') return false;
  return f.fecha.startsWith(currentYear + '-');
}
function applyAllFestivos() {
  const quitados = new Set(state.festivosQuitados || []);
  const set = new Set();
  // Nacionales (editables)
  (state.festivosNacionales || []).forEach(f => {
    if (_enAñoActual(f) && !quitados.has(f.fecha)) set.add(f.fecha);
  });
  // Autonómicos de la CCAA activa (editables)
  if (state.ccaa && state.festivosAutonomicos && Array.isArray(state.festivosAutonomicos[state.ccaa])) {
    state.festivosAutonomicos[state.ccaa].forEach(f => {
      if (_enAñoActual(f) && !quitados.has(f.fecha)) set.add(f.fecha);
    });
  }
  // Festivos locales (editables; siempre cuentan)
  (state.festivosLocales || []).forEach(f => {
    if (_enAñoActual(f) && !quitados.has(f.fecha)) set.add(f.fecha);
  });
  // Festivos extra añadidos por el usuario
  (state.festivosExtra || []).forEach(f => {
    if (_enAñoActual(f)) set.add(f.fecha);
  });
  return set;
}
// Devuelve el tipo de festivo para una fecha ISO:
// 'nac' | 'auto' | 'local' | 'extra' | null  (mantener 'local' para compatibilidad con render)
function clasificarFestivo(iso) {
  if (!iso || typeof iso !== 'string') return null;
  if (!iso.startsWith(currentYear + '-')) return null;
  // Extra tiene prioridad absoluta (aunque el usuario hubiera metido la misma fecha por error)
  if (Array.isArray(state.festivosExtra) && state.festivosExtra.some(f => f.fecha === iso)) return 'extra';
  const quitados = Array.isArray(state.festivosQuitados) ? state.festivosQuitados : [];
  if (quitados.includes(iso)) return null;
  // Local
  if (Array.isArray(state.festivosLocales) && state.festivosLocales.some(f => f.fecha === iso)) return 'local';
  // Nacional
  if (Array.isArray(state.festivosNacionales) && state.festivosNacionales.some(f => f.fecha === iso)) return 'nac';
  // Autonómico de la CCAA activa
  if (state.ccaa && state.festivosAutonomicos && Array.isArray(state.festivosAutonomicos[state.ccaa])
      && state.festivosAutonomicos[state.ccaa].some(f => f.fecha === iso)) return 'auto';
  return null;
}
// ============================================================
// EDITOR DE FESTIVOS (nacionales / autonómicos / locales)
// ============================================================
let festEditorTab = 'nac'; // 'nac' | 'auto' | 'loc'
function festEditorYear() {
  return currentYear;
}
function _festEditorListaCruda() {
  if (festEditorTab === 'nac') return state.festivosNacionales || [];
  if (festEditorTab === 'auto') {
    if (!state.festivosAutonomicos) return [];
    const key = state.ccaa;
    if (!key) return [];
    if (!Array.isArray(state.festivosAutonomicos[key])) state.festivosAutonomicos[key] = [];
    return state.festivosAutonomicos[key];
  }
  return state.festivosLocales || [];
}
function festEditorGetList() {
  const year = festEditorYear();
  return _festEditorListaCruda().filter(f => f && typeof f.fecha === 'string' && f.fecha.startsWith(year + '-'));
}
function festEditorSetList(lista) {
  // Fusiona: conserva entradas de otros años, sustituye solo las del año activo.
  const year = festEditorYear();
  const cruda = _festEditorListaCruda();
  const otros = cruda.filter(f => !(f && typeof f.fecha === 'string' && f.fecha.startsWith(year + '-')));
  const fusion = otros.concat(lista);
  if (festEditorTab === 'nac') {
    state.festivosNacionales = fusion;
  } else if (festEditorTab === 'auto') {
    if (!state.festivosAutonomicos) state.festivosAutonomicos = {};
    const key = state.ccaa;
    if (!key) return;
    state.festivosAutonomicos[key] = fusion;
  } else {
    state.festivosLocales = fusion;
  }
}
function festEditorOrdenar(lista) {
  return lista.slice().sort((a, b) => a.fecha.localeCompare(b.fecha));
}
function festEditorHint() {
  const year = festEditorYear();
  if (festEditorTab === 'nac') return `Festivos nacionales para el año ${year}.`;
  if (festEditorTab === 'auto') return `Festivos autonómicos de ${state.ccaa || '(sin CCAA)'} para el año ${year}.`;
  return `Festivos locales (los de tu municipio) para el año ${year}.`;
}
function renderFestEditor() {
  const listEl = document.getElementById('ef-lista');
  const hintEl = document.getElementById('ef-hint');
  const yearEl = document.getElementById('ef-year');
  if (!listEl) return;
  if (hintEl) hintEl.textContent = festEditorHint();
  if (yearEl) yearEl.textContent = String(festEditorYear());
  document.querySelectorAll('[data-tab-fest]').forEach(btn => {
    const on = btn.dataset.tabFest === festEditorTab;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  const lista = festEditorOrdenar(festEditorGetList());
  if (lista.length === 0) {
    listEl.innerHTML = '<p class="field-hint">No hay festivos en esta categoría. Añade uno arriba.</p>';
    return;
  }
  listEl.innerHTML = '';
  const ul = document.createElement('ul');
  ul.className = 'ef-list';
  lista.forEach((f, idx) => {
    const li = document.createElement('li');
    li.className = 'ef-item';
    li.dataset.idx = String(idx);
    const fecha = document.createElement('span');
    fecha.className = 'ef-fecha';
    fecha.textContent = f.fecha;
    const nombre = document.createElement('span');
    nombre.className = 'ef-nombre';
    nombre.textContent = f.nombre || '(sin nombre)';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-danger ef-del';
    btn.textContent = 'Quitar';
    btn.dataset.fecha = f.fecha;
    li.appendChild(fecha);
    li.appendChild(nombre);
    li.appendChild(btn);
    ul.appendChild(li);
  });
  listEl.appendChild(ul);
}
function festEditorAñadir() {
  const fEl = document.getElementById('ef-fecha');
  const nEl = document.getElementById('ef-nombre');
  if (!fEl) return;
  const fecha = String(fEl.value || '').trim();
  const nombre = String((nEl && nEl.value) || '').trim() || 'Festivo';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    alert('Introduce una fecha válida (YYYY-MM-DD).');
    return;
  }
  const lista = festEditorGetList().slice();
  if (lista.some(f => f.fecha === fecha)) {
    alert('Esa fecha ya existe en esta categoría.');
    return;
  }
  lista.push({ fecha, nombre });
  festEditorSetList(festEditorOrdenar(lista));
  saveState();
  renderFestEditor();
  refrescarTodo();
  fEl.value = '';
  if (nEl) nEl.value = '';
}
function festEditorBorrar(fecha) {
  if (!fecha) return;
  const lista = festEditorGetList().filter(f => f.fecha !== fecha);
  festEditorSetList(lista);
  saveState();
  renderFestEditor();
  refrescarTodo();
}
function festEditorReset() {
  if (!confirm('¿Restaurar la lista de festivos de esta categoría al catálogo original? Se perderán los cambios manuales.')) return;
  const year = festEditorYear();
  const filtroYear = arr => (arr || []).filter(f => f && typeof f.fecha === 'string' && f.fecha.startsWith(year + '-'));
  if (festEditorTab === 'nac') {
    festEditorSetList(filtroYear(seedFestivosNacionales()));
  } else if (festEditorTab === 'auto') {
    if (!state.ccaa) return;
    const seeds = seedFestivosAutonomicos();
    festEditorSetList(filtroYear(seeds[state.ccaa]));
  } else {
    festEditorSetList([]);
  }
  saveState();
  renderFestEditor();
  refrescarTodo();
}
function attachFestEditorEvents() {
  const btnOpen = document.getElementById('btn-open-editor-festivos');
  if (btnOpen) {
    btnOpen.addEventListener('click', () => {
      closeAllModals();
      openModal('modal-editor-festivos');
      renderFestEditor();
    });
  }
  document.querySelectorAll('[data-tab-fest]').forEach(btn => {
    btn.addEventListener('click', () => {
      festEditorTab = btn.dataset.tabFest;
      renderFestEditor();
    });
  });
  const btnAdd = document.getElementById('btn-ef-add');
  if (btnAdd) btnAdd.addEventListener('click', festEditorAñadir);
  const btnReset = document.getElementById('btn-ef-reset');
  if (btnReset) btnReset.addEventListener('click', festEditorReset);
  const listEl = document.getElementById('ef-lista');
  if (listEl) {
    listEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.ef-del');
      if (!btn) return;
      festEditorBorrar(btn.dataset.fecha);
    });
  }
}
// ============================================================
// MODALES
// ============================================================
function refreshTempVeranoState() {
  // Marca visualmente la pestaña Verano como deshabilitada si veranoEnabled=false
  const btn = document.querySelector('.temp-tab[data-temp="verano"]');
  if (!btn) return;
  const off = !state.veranoEnabled;
  btn.classList.toggle('is-disabled', off);
  btn.title = off ? 'Activa "Usar horario de verano" para aplicarlo' : '';
}
function syncHorarioModal() {
  // Temporada activa: por defecto invierno
  if (state._tempActiva !== 'verano') state._tempActiva = 'invierno';
  document.querySelectorAll('.temp-tab').forEach(b => {
    const on = b.dataset.temp === state._tempActiva;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  // Checkbox verano
  const chk = document.getElementById('verano-enabled');
  if (chk) chk.checked = !!state.veranoEnabled;
  refreshTempVeranoState();
  renderCuadranteInfo();
  // Fechas
  const inD = document.getElementById('verano-desde');
  const inH = document.getElementById('verano-hasta');
  if (inD) inD.value = state.veranoDesde || '2027-06-21';
  if (inH) inH.value = state.veranoHasta || '2027-09-21';
  renderScheduleList();
}
function renderCuadranteInfo() {
  const chk = document.getElementById('cuadrante-enabled');
  const info = document.getElementById('cuadrante-info');
  const cnt = document.getElementById('cuadrante-count');
  if (chk) chk.checked = !!(state.cuadrante && state.cuadrante.enabled);
  if (!info) return;
  const y = String(currentYear);
  const mapa = (state.cuadrante && state.cuadrante.porAño && state.cuadrante.porAño[y]) || {};
  const n = Object.keys(mapa).length;
  if (!state.cuadrante || !state.cuadrante.enabled) {
    info.style.display = 'none';
    return;
  }
  info.style.display = '';
  if (cnt) cnt.textContent = String(n);
}
function openModal(id) {
  const m = document.getElementById(id);
  if (!m) return;
  m.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeModal(m) {
  m.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}
function closeAllModals() {
  document.querySelectorAll('.modal').forEach(m => closeModal(m));
}
function attachModalEvents() {
  document.querySelectorAll('[data-open]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.open;
      openModal(id);
      if (id === 'modal-horario') syncHorarioModal();
    });
  });
  document.querySelectorAll('[data-close]').forEach(el => {
    el.addEventListener('click', () => closeAllModals());
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeAllModals();
  });
}
// ============================================================
// RENDER: HORARIO (lista en modal)
// ============================================================
function getActiveScheduleRef() {
  return (state._tempActiva === 'verano') ? state.scheduleSummer : state.schedule;
}
function renderScheduleList() {
  const cont = document.getElementById('schedule-list');
  if (!cont) return;
  cont.innerHTML = '';
  const lista = getActiveScheduleRef();
  lista.forEach((cfg, i) => {
    const row = document.createElement('div');
    row.className = 'sch-row' + (cfg.enabled ? '' : ' off');
    // columna izquierda: toggle enabled + nombre + toggle split
    const left = document.createElement('div');
    left.className = 'sch-day';
    left.innerHTML = `
      <label class="switch">
        <input type="checkbox" data-idx="${i}" data-role="enabled" ${cfg.enabled ? 'checked' : ''}>
        <span class="slider"></span>
      </label>
      <span>${DIAS_SEMANA[i]}</span>
      <label class="split-toggle" title="Turno partido (mañana + tarde)">
        <input type="checkbox" data-idx="${i}" data-role="split" ${cfg.split ? 'checked' : ''}>
        partido
      </label>
    `;
    // columna derecha: inputs
    const right = document.createElement('div');
    right.className = 'sch-inputs' + (cfg.split ? ' split' : '');
    if (cfg.split) {
      right.innerHTML = `
        <input type="time" data-idx="${i}" data-role="entrada1" value="${cfg.entrada1}" aria-label="Entrada mañana">
        <input type="time" data-idx="${i}" data-role="salida1"  value="${cfg.salida1}"  aria-label="Salida mañana">
        <input type="time" data-idx="${i}" data-role="entrada2" value="${cfg.entrada2}" aria-label="Entrada tarde">
        <input type="time" data-idx="${i}" data-role="salida2"  value="${cfg.salida2}"  aria-label="Salida tarde">
      `;
    } else {
      right.innerHTML = `
        <input type="time" data-idx="${i}" data-role="entrada1" value="${cfg.entrada1}" aria-label="Entrada">
        <input type="time" data-idx="${i}" data-role="salida1"  value="${cfg.salida1}"  aria-label="Salida">
      `;
    }
    row.appendChild(left);
    row.appendChild(right);
    cont.appendChild(row);
  });
}
// ============================================================
// RENDER: CALENDARIO
// ============================================================
function renderCalendar() {
  const festivos = applyAllFestivos();
  const vacations = new Set(state.vacations);
  const extras = new Set(state.extraDays || []);
  const personals = new Set(state.personalDays || []);
  const cont = document.getElementById('meses-container');
  cont.innerHTML = '';
  for (let m = 1; m <= 12; m++) {
    const mes = document.createElement('div');
    mes.className = 'mes';
    const h3 = document.createElement('h3');
    h3.textContent = MESES[m - 1];
    mes.appendChild(h3);
    const grid = document.createElement('div');
    grid.className = 'mes-grid';
    // Fila de cabecera con nombres de días + celda vacía para etiqueta semana.
    const headerRow = document.createElement('div');
    headerRow.className = 'mes-fila mes-fila-header';
    const headerLabel = document.createElement('span');
    headerLabel.className = 'semana-label semana-label-header';
    headerLabel.setAttribute('aria-hidden', 'true');
    headerRow.appendChild(headerLabel);
    DIAS_ABREV.forEach(d => {
      const dn = document.createElement('div');
      dn.className = 'dia-nombre';
      dn.textContent = d;
      headerRow.appendChild(dn);
    });
    grid.appendChild(headerRow);
    const first = new Date(currentYear, m - 1, 1);
    const offset = weekdayIndex(first);
    const total = daysInMonth(currentYear, m);
    // Construimos fila a fila. Cada fila tiene 7 celdas (día o hueco).
    let cells = [];
    for (let i = 0; i < offset; i++) cells.push({ empty: true });
    for (let d = 1; d <= total; d++) cells.push({ day: d });
    // Rellenamos hasta múltiplo de 7 con huecos al final.
    while (cells.length % 7 !== 0) cells.push({ empty: true });
    for (let rowStart = 0; rowStart < cells.length; rowStart += 7) {
      const rowCells = cells.slice(rowStart, rowStart + 7);
      const row = document.createElement('div');
      row.className = 'mes-fila';
      // Etiqueta de semana: usamos la fecha del primer día real de la fila
      // (o el lunes si la fila arranca con huecos hasta ese lunes).
      // Buscamos el primer día real de la fila.
      const firstReal = rowCells.find(c => c.day);
      let semanaIso;
      if (firstReal) {
        semanaIso = isoDate(currentYear, m, firstReal.day);
      } else {
        // Fila 100% vacía (raro, solo en el último relleno): usamos el último día del mes.
        semanaIso = isoDate(currentYear, m, total);
      }
      const weekKey = getWeekKey(semanaIso);
      const wNum = Number(weekKey.split('-W')[1]);
      const label = document.createElement('span');
      label.className = 'semana-label';
      label.textContent = 'S' + wNum;
      label.dataset.week = weekKey;
      label.title = '';
      label.setAttribute('role', 'button');
      label.setAttribute('tabindex', '0');
      label.setAttribute('aria-label', 'Ver resumen semana ' + wNum);
      row.appendChild(label);
      rowCells.forEach(c => {
        if (c.empty) {
          const empty = document.createElement('div');
          empty.className = 'dia vacio';
          row.appendChild(empty);
          return;
        }
        const d = c.day;
        const iso = isoDate(currentYear, m, d);
        const wd = weekdayIndex(new Date(currentYear, m - 1, d));
        const el = document.createElement('div');
        el.className = 'dia';
        el.textContent = d;
        el.dataset.date = iso;
        if (festivos.has(iso)) {
          const tipoF = clasificarFestivo(iso);
          if (tipoF === 'local') el.classList.add('festivo-local');
          else if (tipoF === 'extra') { el.classList.add('festivo-auto'); el.title = 'Festivo extra'; }
          else if (tipoF === 'nac') el.classList.add('festivo-nac');
          else el.classList.add('festivo-auto');
          if (!el.title) el.title = 'Festivo';
        } else if (!_esLaborable(iso)) {
          el.classList.add("descanso");
          el.title = "Descanso semanal";
        }
        if (vacations.has(iso) && !festivos.has(iso)) {
          el.classList.add('vacacion');
          el.title = 'Vacaciones';
        } else if (extras.has(iso) && !festivos.has(iso)) {
          el.classList.add('extra');
          el.title = 'Puente / convenio';
        } else if (personals.has(iso) && !festivos.has(iso)) {
          el.classList.add('personal');
          el.title = 'Días personales';
        }
        // Marca de compensación por festivo solapado con descanso semanal (SAN abr-2026, doctrina TS).
        if (!festivos.has(iso) && !vacations.has(iso) && !extras.has(iso) && !personals.has(iso)) {
          const _comp = typeof compensacionesDelAño === "function" ? compensacionesDelAño() : null;
          if (_comp) {
            let _esCompensa = false;
            _comp.forEach(v => { if (v === iso) _esCompensa = true; });
            if (_esCompensa) {
              el.classList.add("compensa");
              const _origen = typeof festivoOrigenDeCompensa === "function" ? festivoOrigenDeCompensa(iso) : null;
              el.title = _origen ? `Descanso compensatorio (festivo solapado ${_origen})` : "Descanso compensatorio";
            }
          }
        }
        row.appendChild(el);
      });
      grid.appendChild(row);
    }
    mes.appendChild(grid);
    cont.appendChild(mes);
  }
}

// Formatea un número decimal de horas como "X h Y min".
// Redondea a minutos enteros para no perder ni ganar tiempo por
// culpa de la coma flotante. NUNCA devuelve decimales.
function fmtHoras(v) {
  const totalMin = Math.round(v * 60);
  if (totalMin === 0) return '0 h';
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h} h ${m} min`;
}

// ============================================================
// CUADRANTE DIARIO (Fase 3)
// ============================================================
// El cuadrante es un "override" opcional por día concreto. Si está
// activo y hay un valor para un día, ese valor manda sobre el horario
// semanal. Si no, se usa el horario normal (state.schedule/Summer).
//   - valor 0  => descanso explícito (no laborable)
//   - valor >0 => horas concretas ese día
//   - sin entrada => cae al horario semanal
function cuadranteActivo() {
  return !!(state.cuadrante && state.cuadrante.enabled === true);
}
function _cuadranteMapaAnio(anio) {
  if (!state.cuadrante || typeof state.cuadrante !== 'object') return null;
  const mapa = state.cuadrante.porAño;
  if (!mapa || typeof mapa !== 'object') return null;
  const y = String(anio);
  return (mapa[y] && typeof mapa[y] === 'object') ? mapa[y] : null;
}
function getHorasCuadrante(iso) {
  // Devuelve number si hay override ese día; null si no hay (o cuadrante off).
  if (!cuadranteActivo()) return null;
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const mapa = _cuadranteMapaAnio(iso.slice(0, 4));
  if (!mapa) return null;
  if (!Object.prototype.hasOwnProperty.call(mapa, iso)) return null;
  const v = Number(mapa[iso]);
  return isFinite(v) && v >= 0 && v <= 24 ? v : null;
}
function horasDelDiaEfectivas(iso) {
  // Horas reales para un día: override del cuadrante si existe;
  // si no, lo que dicte el horario semanal (invierno/verano).
  const ov = getHorasCuadrante(iso);
  if (ov !== null) return ov;
  const cfg = getScheduleForDate(iso);
  return cfg ? horasDia(cfg) : 0;
}
function setHorasCuadrante(iso, horas) {
  // horas = number (0..24) => fija override; null => borra el override.
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  if (!state.cuadrante || typeof state.cuadrante !== 'object') {
    state.cuadrante = { enabled: false, porAño: {} };
  }
  const anio = iso.slice(0, 4);
  if (!state.cuadrante.porAño || typeof state.cuadrante.porAño !== 'object') {
    state.cuadrante.porAño = {};
  }
  const mapa = state.cuadrante.porAño[anio] || (state.cuadrante.porAño[anio] = {});
  if (horas === null || horas === undefined) {
    delete mapa[iso];
    if (Object.keys(mapa).length === 0) delete state.cuadrante.porAño[anio];
  } else {
    const v = Number(horas);
    if (!isFinite(v) || v < 0 || v > 24) return false;
    mapa[iso] = v;
  }
  saveState();
  if (typeof recalcular === 'function') recalcular();
  return true;
}
// Modal propio de horas (sustituye al prompt() nativo).
// Devuelve Promise<{action:'set'|'clear'|'cancel', valor?:number}>.
function pedirHoras(iso, sugerido, tieneOverride) {
  return new Promise(resolve => {
    const modal = document.getElementById('horas-modal');
    const input = document.getElementById('horas-input');
    const info  = document.getElementById('horas-info');
    const err   = document.getElementById('horas-error');
    const btnOk = document.getElementById('btn-horas-ok');
    const btnClear = document.getElementById('btn-horas-clear');
    if (!modal || !input || !info || !err || !btnOk || !btnClear) {
      // Fallback bruto si falta el HTML
      const r = prompt('Horas para ' + iso, String(sugerido));
      if (r === null) return resolve({ action: 'cancel' });
      if (r.trim() === '') return resolve({ action: 'clear' });
      const v = Number(r.replace(',', '.'));
      if (!isFinite(v) || v < 0 || v > 24) return resolve({ action: 'cancel' });
      return resolve({ action: 'set', valor: v });
    }
    const anteriorFocus = document.activeElement;
    info.textContent = iso + (tieneOverride ? ' · override actual' : ' · sin override');
    input.value = String(sugerido);
    err.style.display = 'none';
    err.textContent = '';
    btnClear.style.display = tieneOverride ? '' : 'none';
    const cerrar = (resultado) => {
      modal.setAttribute('aria-hidden', 'true');
      document.removeEventListener('keydown', onKey, true);
      modal.removeEventListener('click', onClick);
      btnOk.removeEventListener('click', onOk);
      btnClear.removeEventListener('click', onClear);
      if (anteriorFocus && typeof anteriorFocus.focus === 'function') {
        try { anteriorFocus.focus(); } catch (_) {}
      }
      resolve(resultado);
    };
    const validar = () => {
      const raw = input.value.trim().replace(',', '.');
      const v = Number(raw);
      if (raw === '' || !isFinite(v) || v < 0 || v > 24) {
        err.textContent = 'Introduce un número entre 0 y 24.';
        err.style.display = '';
        return null;
      }
      return v;
    };
    const onOk = () => {
      const v = validar();
      if (v === null) return;
      cerrar({ action: 'set', valor: v });
    };
    const onClear = () => cerrar({ action: 'clear' });
    const onClick = (e) => {
      if (e.target.closest('[data-horas-close]')) cerrar({ action: 'cancel' });
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); cerrar({ action: 'cancel' }); }
      else if (e.key === 'Enter') { e.preventDefault(); onOk(); }
    };
    btnOk.addEventListener('click', onOk);
    btnClear.addEventListener('click', onClear);
    modal.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey, true);
    modal.setAttribute('aria-hidden', 'false');
    // Foco y selección al abrir
    requestAnimationFrame(() => {
      input.focus();
      input.select();
    });
  });
}
// ============================================================
// CÁLCULO
// ============================================================
function _scheduleVigente(iso) {
  // Devuelve el ARRAY semanal vigente para una fecha ISO:
  // state.schedule (invierno) o state.scheduleSummer (verano) si toca.
  const invierno = Array.isArray(state.schedule) ? state.schedule : [];
  if (!state.veranoEnabled) return invierno;
  const desde = state.veranoDesde;
  const hasta = state.veranoHasta;
  if (typeof desde !== 'string' || typeof hasta !== 'string') return invierno;
  // Comparación lexicográfica válida con ISO yyyy-mm-dd
  if (iso >= desde && iso <= hasta && Array.isArray(state.scheduleSummer)) {
    return state.scheduleSummer;
  }
  return invierno;
}
function getScheduleForDate(iso) {
  // Devuelve la cfg del día de la semana para 'YYYY-MM-DD',
  // aplicando horario de verano si está activo y la fecha cae dentro del rango.
  const wd = weekdayIndex(new Date(
    Number(iso.slice(0,4)), Number(iso.slice(5,7)) - 1, Number(iso.slice(8,10))
  ));
  return _scheduleVigente(iso)[wd];
}
function recalcular() {
  // contadores del modal (siempre)
  document.getElementById('vacation-count').textContent = `${state.vacations.length} días`;
  const extraCountEl = document.getElementById('extra-count');
  if (extraCountEl) extraCountEl.textContent = `${(state.extraDays || []).length} días`;
  const personalCountEl = document.getElementById('personal-count');
  if (personalCountEl) personalCountEl.textContent = `${(state.personalDays || []).length} días`;
  // Si el usuario no ha tocado la configuración, usamos el horario por
  // defecto (L-V, 8 h/día = 40 h/semana) y calculamos igualmente.
  const festivos = applyAllFestivos();
  const vac = new Set(state.vacations);
  const extras = new Set(state.extraDays || []);
  const personals = new Set(state.personalDays || []);
  let diasLaborables = 0;
  let hNac = 0, hAuto = 0, hLocal = 0, hVac = 0, hExtra = 0, hPersonal = 0;
  let hTeoricas = 0; // suma total de días laborables NO festivos
  for (let m = 1; m <= 12; m++) {
    const total = daysInMonth(currentYear, m);
    for (let d = 1; d <= total; d++) {
      const iso = isoDate(currentYear, m, d);
      const h = horasDelDiaEfectivas(iso);
      if (h <= 0) continue;
      if (festivos.has(iso)) {
        // contar horas de festivo (para saber cuánto aporta cada tipo)
        const tipoF = clasificarFestivo(iso);
        if (tipoF === 'local') hLocal += h;
        else if (tipoF === 'nac') hNac += h;
        else hAuto += h; // auto + extra se agrupan en hAuto
        continue;
      }
      diasLaborables += 1;
      hTeoricas += h;
      if (vac.has(iso)) hVac += h;
      else if (extras.has(iso)) hExtra += h;
      else if (personals.has(iso)) hPersonal += h;
    }
  }
  // Base bruta = horas de todos los días laborables del año, contando
  // también los festivos (es decir: si no hubiera ningún festivo).
  // Sobre esa base restamos festivos, vacaciones y extras para que la
  // cascada del desglose cuadre visualmente.
  const base = hTeoricas + hNac + hAuto + hLocal;
  const efectivas = base - hNac - hAuto - hLocal - hVac - hExtra - hPersonal;
  // Tarjetas superiores (mantenemos compatibilidad)
  document.getElementById('total-laborables').textContent = diasLaborables;
  document.getElementById('total-horas-teoricas').textContent = fmtHoras(hTeoricas);
  document.getElementById('total-vacaciones-horas').textContent = fmtHoras(hVac);
  document.getElementById('total-horas-efectivas').textContent = fmtHoras(efectivas);
  // Tira de desglose
  const fmt = v => fmtHoras(v);
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('d-base', fmt(base));
  set('d-nac', fmt(hNac));
  set('d-auto', fmt(hAuto));
  set('d-local', fmt(hLocal));
  set('d-vac', fmt(hVac));
  set('d-extra', fmt(hExtra));
  set('d-personal', fmt(hPersonal));
  set('d-final', fmt(efectivas));
  // --- Diferencia con horas de convenio ---
  // Si el usuario ha puesto horas de convenio, comparamos con las
  // horas efectivas: convenio - efectivas.
  //  > 0 : trabajas MENOS que lo que marca el convenio -> a favor del trabajador
  //  < 0 : trabajas MÁS que el convenio              -> a favor de la empresa
  const inConv = document.getElementById('input-horas-convenio');
  if (inConv) {
    // Sincronizar el input con el estado SOLO si el usuario NO lo está editando.
    // Si lo está editando, no lo pisamos (para no comernos el "." o el ",").
    const currVal = state.horasConvenio == null ? '' : String(state.horasConvenio);
    if (document.activeElement !== inConv && inConv.value !== currVal) {
      inConv.value = currVal;
    }
  }
  const resBox = document.getElementById('convenio-result');
  const diffEl = document.getElementById('convenio-diff');
  const whoEl = document.getElementById('convenio-who');
  if (resBox && diffEl && whoEl) {
    resBox.classList.remove('positivo', 'negativo');
    if (state.horasConvenio == null || !isFinite(state.horasConvenio) || state.horasConvenio <= 0) {
      resBox.hidden = true;
      diffEl.textContent = '—';
      whoEl.textContent = '';
    } else {
      const diff = state.horasConvenio - efectivas; // número decimal
      resBox.hidden = false;
      // Redondeamos a minutos enteros para mostrar algo limpio.
      const totalMin = Math.round(Math.abs(diff) * 60);
      const hh = Math.floor(totalMin / 60);
      const mm = totalMin % 60;
      const signoTxt = diff > 0 ? '+' : (diff < 0 ? '−' : '');
      const cantidad = (hh === 0 ? `${mm} min` : (mm === 0 ? `${hh} h` : `${hh} h ${mm} min`));
      diffEl.textContent = diff === 0 ? '0 h' : `${signoTxt}${cantidad}`;
      if (diff > 0) {
        resBox.classList.add('positivo');
        whoEl.textContent = 'a favor del trabajador (trabajas menos que el convenio)';
      } else if (diff < 0) {
        resBox.classList.add('negativo');
        whoEl.textContent = 'a favor de la empresa (trabajas más que el convenio)';
      } else {
        whoEl.textContent = 'cuadra exactamente con el convenio';
      }
    }
  }
}
// ============================================================
// EVENTOS
// ============================================================
function attachEvents() {
  // --- Selector CCAA ---
  const selCCAA = document.getElementById('ccaa');
  selCCAA.value = state.ccaa;
  selCCAA.addEventListener('change', () => {
    state.ccaa = selCCAA.value;
    saveState();
    renderCalendar();
    recalcular();
    if (typeof renderFestivosPanel === 'function') renderFestivosPanel();
  });
  // --- Festivos locales ---
  ['local1','local2'].forEach(id => {
    const input = document.getElementById(id);
    input.value = state[id] || '';
    input.addEventListener('change', () => {
      state[id] = input.value;
      // si había vacaciones en esa fecha, las quitamos
      const fest = applyAllFestivos();
      state.vacations = state.vacations.filter(d => !fest.has(d));
      state.extraDays = (state.extraDays || []).filter(d => !fest.has(d));
      state.personalDays = (state.personalDays || []).filter(d => !fest.has(d));
      saveState();
      renderCalendar();
      recalcular();
    });
  });
  // --- Horario (delegación) ---
  document.getElementById('schedule-list').addEventListener('change', e => {
    const el = e.target;
    const idx = Number(el.dataset.idx);
    const role = el.dataset.role;
    if (isNaN(idx) || !role) return;
    state.scheduleConfigured = true;
    const lista = getActiveScheduleRef();
    if (role === 'enabled') lista[idx].enabled = el.checked;
    else if (role === 'split') lista[idx].split = el.checked;
    else if (['entrada1','salida1','entrada2','salida2'].includes(role)) {
      lista[idx][role] = el.value;
    }
    saveState();
    if (role === "enabled" || role === "split") renderScheduleList(); // solo cuando cambia la estructura de la fila
    recalcular();
  });
  // --- Pestañas invierno / verano ---
  document.querySelectorAll('.temp-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      state._tempActiva = btn.dataset.temp === 'verano' ? 'verano' : 'invierno';
      document.querySelectorAll('.temp-tab').forEach(b => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      renderScheduleList();
    });
  });
  // --- Config de verano: checkbox + rango ---
  const chkVerano = document.getElementById('verano-enabled');
  if (chkVerano) {
    chkVerano.addEventListener('change', () => {
      state.veranoEnabled = chkVerano.checked;
      saveState();
      refreshTempVeranoState();
      recalcular();
    });
  }
  const inDesde = document.getElementById('verano-desde');
  const inHasta = document.getElementById('verano-hasta');
  if (inDesde) {
    inDesde.addEventListener('change', () => {
      if (!inDesde.value) return;
      state.veranoDesde = inDesde.value;
      saveState();
      recalcular();
    });
  }
  if (inHasta) {
    inHasta.addEventListener('change', () => {
      if (!inHasta.value) return;
      state.veranoHasta = inHasta.value;
      saveState();
      recalcular();
    });
  }
  // --- Cuadrante diario: checkbox enabled + botón limpiar ---
  const chkCuad = document.getElementById('cuadrante-enabled');
  if (chkCuad) {
    chkCuad.addEventListener('change', () => {
      if (!state.cuadrante) state.cuadrante = { enabled: false, porAño: {} };
      state.cuadrante.enabled = chkCuad.checked;
      saveState();
      renderCuadranteInfo();
      recalcular();
    });
  }
  const btnLimpiarCuad = document.getElementById('btn-limpiar-cuadrante');
  if (btnLimpiarCuad) {
    btnLimpiarCuad.addEventListener('click', () => {
      if (!state.cuadrante || !state.cuadrante.porAño) return;
      const y = String(currentYear);
      if (!state.cuadrante.porAño[y]) return;
      const n = Object.keys(state.cuadrante.porAño[y]).length;
      if (n === 0) { alert('No hay días de cuadrante en ' + y + '.'); return; }
      if (!confirm('¿Borrar los ' + n + ' días de cuadrante de ' + y + '?')) return;
      delete state.cuadrante.porAño[y];
      saveState();
      renderCuadranteInfo();
      recalcular();
    });
  }
  // --- Botón: aplicar primer horario activo a todos los días laborables ---
  const btnAplicar = document.getElementById('btn-aplicar-todos');
  if (btnAplicar) {
    btnAplicar.addEventListener('click', () => {
      const lista = getActiveScheduleRef();
      const src = lista.find(d => d.enabled);
      if (!src) { alert('Marca al menos un día laborable primero.'); return; }
      const plantilla = {
        split: src.split,
        entrada1: src.entrada1,
        salida1: src.salida1,
        entrada2: src.entrada2,
        salida2: src.salida2,
      };
      lista.forEach(d => {
        if (d.enabled) Object.assign(d, plantilla);
      });
      state.scheduleConfigured = true;
      saveState();
      renderScheduleList();
      recalcular();
    });
  }
  // --- Calendario: toggle según modo activo ---
  // --- Calendario: selección múltiple + mini-menú ---
  const pendingDays = new Set();
  const dayMenu = document.getElementById('day-menu');
  const dayMenuTitle = dayMenu.querySelector('.day-menu-title');
  let lastAnchor = null;
  function closeDayMenu() {
    if (dayMenu.hidden) return;
    dayMenu.hidden = true;
    pendingDays.forEach(iso => {
      const el = document.querySelector(`.dia[data-date="${iso}"]`);
      if (el) el.classList.remove('seleccionado');
    });
    pendingDays.clear();
    lastAnchor = null;
  }
  function showDayMenu(anchorEl) {
    pendingDays.forEach(iso => {
      const el = document.querySelector(`.dia[data-date="${iso}"]`);
      if (el) el.classList.add('seleccionado');
    });
    dayMenuTitle.textContent = pendingDays.size === 1
      ? '1 día seleccionado'
      : `${pendingDays.size} días seleccionados`;
    dayMenu.hidden = false;
    const r = anchorEl.getBoundingClientRect();
    const mw = dayMenu.offsetWidth;
    const mh = dayMenu.offsetHeight;
    const gap = 40;            // ~1 cm por debajo de la fila
    const margin = 8;
    // Centrado horizontal respecto al día
    let left = r.left + r.width / 2 - mw / 2;
    if (left + mw > window.innerWidth - margin) left = window.innerWidth - mw - margin;
    if (left < margin) left = margin;
    // Preferencia: debajo del día. Si no cabe, encima.
    let top = r.bottom + gap;
    if (top + mh > window.innerHeight - margin) {
      top = r.top - mh - gap;
      if (top < margin) top = margin;
    }
    dayMenu.style.left = left + 'px';
    dayMenu.style.top = top + 'px';
    lastAnchor = anchorEl;
  }
  document.getElementById('meses-container').addEventListener('click', async e => {
    const el = e.target.closest('.dia');
    if (!el || el.classList.contains('vacio')) return;
    const iso = el.dataset.date;
    if (!iso) return;
    const fest = applyAllFestivos();
    if (fest.has(iso)) return;
    if (cuadranteActivo()) {
      const cfg = getScheduleForDate(iso);
      const base = cfg ? horasDia(cfg) : 0;
      const actual = getHorasCuadrante(iso);
      const sugerido = actual !== null ? actual : base;
      const tieneOverride = actual !== null;
      const res = await pedirHoras(iso, sugerido, tieneOverride);
      if (res.action === 'cancel') return;
      if (res.action === 'clear') {
        setHorasCuadrante(iso, null);
        renderCalendar();
        renderCuadranteInfo();
        return;
      }
      if (res.action === 'set') {
        setHorasCuadrante(iso, res.valor);
        renderCalendar();
        renderCuadranteInfo();
      }
      return;
    }
    if (pendingDays.has(iso)) {
      pendingDays.delete(iso);
      el.classList.remove('seleccionado');
      if (pendingDays.size === 0) {
        closeDayMenu();
      } else {
        showDayMenu(el);
      }
    } else {
      pendingDays.add(iso);
      showDayMenu(el);
    }
  });
  dayMenu.addEventListener('click', e => {
    const btn = e.target.closest('.day-menu-opt');
    if (!btn) return;
    const mode = btn.dataset.assign; // 'vacation' | 'extra' | 'personal' | 'none'
    if (pendingDays.size === 0) { closeDayMenu(); return; }
    if (mode === 'none') {
      state.vacations = state.vacations.filter(d => !pendingDays.has(d));
      state.extraDays = (state.extraDays || []).filter(d => !pendingDays.has(d));
      state.personalDays = (state.personalDays || []).filter(d => !pendingDays.has(d));
    } else {
      // exclusividad: sacar de las otras listas y añadir a la elegida
      pendingDays.forEach(iso => {
        state.vacations = state.vacations.filter(d => d !== iso);
        state.extraDays = (state.extraDays || []).filter(d => d !== iso);
        state.personalDays = (state.personalDays || []).filter(d => d !== iso);
      });
      const target = mode === 'vacation' ? state.vacations
                   : mode === 'extra'    ? (state.extraDays ||= [])
                   :                       (state.personalDays ||= []);
      pendingDays.forEach(iso => target.push(iso));
    }
    saveState();
    closeDayMenu();
    renderCalendar();
    recalcular();
  });
  // Cerrar el menú al clicar fuera (pero no sobre el propio menú ni sobre un día)
  document.addEventListener('click', e => {
    if (dayMenu.hidden) return;
    if (e.target.closest('#day-menu')) return;
    if (e.target.closest('.dia')) return; // los días los gestiona el handler de arriba
    closeDayMenu();
  });
  // Cerrar con Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !dayMenu.hidden) closeDayMenu();
  });
  // --- Borrar vacaciones ---
  document.getElementById('clear-vacations').addEventListener('click', () => {
    state.vacations = [];
    saveState();
    renderCalendar();
    recalcular();
  });
  // --- Borrar extras ---
  const clearExtras = document.getElementById('clear-extras');
  if (clearExtras) clearExtras.addEventListener('click', () => {
    state.extraDays = [];
    saveState();
    renderCalendar();
    recalcular();
  });
  // --- Borrar días personales ---
  const clearPersonal = document.getElementById('clear-personal');
  if (clearPersonal) clearPersonal.addEventListener('click', () => {
    state.personalDays = [];
    saveState();
    renderCalendar();
    recalcular();
  });
  // --- Horas de convenio (input del modal) ---
  const inputConvenio = document.getElementById("input-horas-convenio");
  if (inputConvenio) {
    inputConvenio.addEventListener("input", () => {
      const raw = inputConvenio.value.trim().replace(",", ".");
      if (raw === "") {
        state.horasConvenio = null;
      } else {
        const n = Number(raw);
        state.horasConvenio = (isFinite(n) && n > 0) ? n : null;
      }
      saveState();
      recalcular();
    });
  }
}

// ============================================================
// HELPERS · SEMANAS ISO Y RESUMEN DE RANGO
// ============================================================
// Semana ISO 8601: lunes=lunes, la semana 1 es la que contiene el
// primer jueves del año. Devuelve algo tipo '2027-W28'.
function getWeekKey(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const dayNum = (date.getUTCDay() + 6) % 7; // lunes=0 ... domingo=6
  date.setUTCDate(date.getUTCDate() - dayNum + 3); // jueves de esa semana
  const firstThursday = new Date(Date.UTC(date.getUTCFullYear(), 0, 4));
  const firstDayNum = (firstThursday.getUTCDay() + 6) % 7;
  firstThursday.setUTCDate(firstThursday.getUTCDate() - firstDayNum + 3);
  const week = 1 + Math.round((date - firstThursday) / (7 * 24 * 3600 * 1000));
  return `${date.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}
// Dado '2027-W28' devuelve { from: '2027-07-12', to: '2027-07-18' }.
function getISOWeekRange(weekKey) {
  const [yStr, wStr] = weekKey.split('-W');
  const year = Number(yStr);
  const week = Number(wStr);
  // Jueves de la semana 1
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4DayNum = (jan4.getUTCDay() + 6) % 7;
  const week1Monday = new Date(Date.UTC(year, 0, 4 - jan4DayNum));
  const monday = new Date(week1Monday.getTime() + (week - 1) * 7 * 24 * 3600 * 1000);
  const sunday = new Date(monday.getTime() + 6 * 24 * 3600 * 1000);
  const fmt = d => d.toISOString().slice(0, 10);
  return { from: fmt(monday), to: fmt(sunday) };
}
// Resumen de un rango de fechas [from, to] (ambas inclusive, 'YYYY-MM-DD').
// Reutiliza la lógica de horas ya existente (state.schedule + horasDia).
function computeStats(from, to) {
  // Clampeamos el rango al año de la app (2027). La app NO modela
  // 2026 ni 2028, así que días sueltos "colados" en semanas a
  // caballo se ignoran. Sin esto, la semana del 1-ene mostraría
  // 4 días laborables de dic-2026 que no existen para esta app.
  const yFrom = from.slice(0, 4);
  const yTo   = to.slice(0, 4);
  if (yFrom < String(currentYear)) from = `${currentYear}-01-01`;
  if (yTo   > String(currentYear)) to   = `${currentYear}-12-31`;
  if (from > to) {
    return {
      diasLab: 0, hTeoricas: 0, hEfectivas: 0,
      nFestivos: 0, nVac: 0, nExtras: 0, nPersonal: 0,
      festivosDias: [], outsideYear: true
    };
  }
  const festivos = applyAllFestivos();
  const vac = new Set(state.vacations);
  const extras = new Set(state.extraDays || []);
  const personals = new Set(state.personalDays || []);
  const [y1, m1, d1] = from.split('-').map(Number);
  const [y2, m2, d2] = to.split('-').map(Number);
  const start = new Date(y1, m1 - 1, d1);
  const end   = new Date(y2, m2 - 1, d2);
  const isoLocal = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  let diasLab = 0;
  let hTeoricas = 0;
  let hEfectivas = 0;
  let nFestivos = 0;
  let nVac = 0;
  let nExtras = 0;
  let nPersonal = 0;
  const festivosDias = [];
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const iso = isoLocal(d);
    const h = horasDelDiaEfectivas(iso);
    if (h <= 0) continue;
    if (festivos.has(iso)) {
      nFestivos += 1;
      festivosDias.push(d.getDate());
      continue;
    }
    diasLab += 1;
    hTeoricas += h;
    if (vac.has(iso)) { nVac += 1; }
    else if (extras.has(iso)) { nExtras += 1; }
    else if (personals.has(iso)) { nPersonal += 1; }
    else { hEfectivas += h; }
  }
  return {
    diasLab, hTeoricas, hEfectivas,
    nFestivos, nVac, nExtras, nPersonal,
    festivosDias, outsideYear: false
  };
}


// ============================================================
// TOOLTIP DE RESUMEN POR HOVER (semana / mes)
// ============================================================
function attachTooltips() {
  // En móvil/táctil: no hay hover real, salimos.
  if (window.matchMedia('(hover: none)').matches) return;
  const cont = document.getElementById('meses-container');
  if (!cont) return;
  // Creamos el tooltip una sola vez y lo reutilizamos siempre.
  const tt = document.createElement('div');
  tt.className = 'tt-card';
  tt.setAttribute('role', 'tooltip');
  tt.setAttribute('aria-hidden', 'true');
  document.body.appendChild(tt);
  let currentWeekKey = null;
  let hideTimer = null;
  function buildContent(weekKey) {
    const { from, to } = getISOWeekRange(weekKey);
    const s = computeStats(from, to);
    const wNum = Number(weekKey.split('-W')[1]);
    // Mostramos rangos bonitos: "12–18 jul"
    const MESES_CORTOS = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
    const dFrom = new Date(from + 'T00:00:00');
    const dTo = new Date(to + 'T00:00:00');
    const rango = `${dFrom.getDate()}–${dTo.getDate()} ${MESES_CORTOS[dTo.getMonth()]}`;
    const fmtH = v => fmtHoras(v);
    const filas = [
      ['Laborables', String(s.diasLab)],
      ['Festivos', s.nFestivos ? `${s.nFestivos} (día ${s.festivosDias.join(', ')})` : '—'],
      ['Horas teóricas', fmtH(s.hTeoricas)],
      ['Horas efectivas', fmtH(s.hEfectivas)],
    ];
    if (s.nVac)      filas.push(['Vacaciones',      `${s.nVac} día${s.nVac === 1 ? '' : 's'}`]);
    if (s.nExtras)   filas.push(['Extras',          `${s.nExtras} día${s.nExtras === 1 ? '' : 's'}`]);
    if (s.nPersonal) filas.push(['Días personales', `${s.nPersonal} día${s.nPersonal === 1 ? '' : 's'}`]);
    return `
      <div class="tt-title">Semana ${wNum} · ${rango}</div>
      <div class="tt-sep"></div>
      ${filas.map(([k, v]) => `<div class="tt-row"><span class="tt-dim">${k}</span><span class="tt-val">${v}</span></div>`).join('')}
    `;
  }
  function positionTooltip(anchorRect) {
    // Anclamos el tooltip encima del día que estamos mirando.
    const rect = tt.getBoundingClientRect();
    let top = anchorRect.top - rect.height - 8;
    let left = anchorRect.left + anchorRect.width / 2 - rect.width / 2;
    // Si se sale por arriba, lo ponemos debajo.
    if (top < 8) top = anchorRect.bottom + 8;
    // Reajustamos para que no se salga por los lados.
    const pad = 8;
    if (left < pad) left = pad;
    if (left + rect.width > window.innerWidth - pad) left = window.innerWidth - rect.width - pad;
    tt.style.top = top + 'px';
    tt.style.left = left + 'px';
  }
  function showForLabel(labelEl) {
    const weekKey = labelEl.dataset.week;
    if (!weekKey) return;
    if (weekKey === currentWeekKey) {
      positionTooltip(labelEl.getBoundingClientRect());
      return;
    }
    currentWeekKey = weekKey;
    tt.innerHTML = buildContent(weekKey);
    tt.classList.add('tt-visible');
    tt.setAttribute('aria-hidden', 'false');
    positionTooltip(labelEl.getBoundingClientRect());
  }
  function scheduleHide() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      currentWeekKey = null;
      tt.classList.remove('tt-visible');
      tt.setAttribute('aria-hidden', 'true');
    }, 80);
  }
  cont.addEventListener('mouseover', e => {
    const label = e.target.closest('.semana-label[data-week]');
    if (!label || !cont.contains(label)) { scheduleHide(); return; }
    clearTimeout(hideTimer);
    showForLabel(label);
  });
  cont.addEventListener('mouseout', e => {
    const label = e.target.closest('.semana-label[data-week]');
    if (!label) return;
    const to = e.relatedTarget;
    if (to && to.closest && to.closest('.semana-label[data-week]')) return;
    scheduleHide();
  });
  // Foco por teclado (accesibilidad): Enter/mouse.
  cont.addEventListener('focusin', e => {
    const label = e.target.closest('.semana-label[data-week]');
    if (label) { clearTimeout(hideTimer); showForLabel(label); }
  });
  cont.addEventListener('focusout', e => {
    const label = e.target.closest('.semana-label[data-week]');
    if (label) scheduleHide();
  });
  // Al hacer scroll o resize, ocultamos (evita tooltip "flotando" mal).
  window.addEventListener('scroll', scheduleHide, { passive: true });
  window.addEventListener('resize', scheduleHide);
}

// ============================================================
// PERFILES GUARDADOS
// ============================================================
function loadSavedProfiles() {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}
function saveSavedProfiles(list) {
  try { localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(list)); } catch {}
}
function makeId() {
  return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
function snapshotActiveState(nombre) {
  // Clon profundo simple: state solo tiene primitivos y arrays.
  const copy = JSON.parse(JSON.stringify(state));
  return { id: makeId(), nombre, data: copy };
}
function applyProfileToActive(profile) {
  if (!profile || !profile.data) return;
  // Normalizamos igual que loadState para no romper nada.
  const def = defaultState();
  const d = profile.data;
  const sched = Array.isArray(d.schedule) ? d.schedule : def.schedule;
  const configured = d.scheduleConfigured === true;
  let hc = d.horasConvenio;
  if (hc === '' || hc === undefined) hc = null;
  else if (typeof hc === 'string') hc = Number(hc);
  if (hc !== null && (!isFinite(hc) || hc < 0)) hc = null;
  state = {
    ...def,
    ...d,
    schedule: sched,
    scheduleConfigured: configured,
    horasConvenio: hc,
    vacations: Array.isArray(d.vacations) ? d.vacations.slice() : [],
    extraDays: Array.isArray(d.extraDays) ? d.extraDays.slice() : [],
    personalDays: Array.isArray(d.personalDays) ? d.personalDays.slice() : [],
    festivosQuitados: Array.isArray(d.festivosQuitados) ? d.festivosQuitados.filter(x => typeof x === 'string') : [],
    festivosExtra: Array.isArray(d.festivosExtra) ? d.festivosExtra.filter(x => x && typeof x.fecha === 'string').map(x => ({ fecha: x.fecha, nombre: String(x.nombre || 'Festivo') })) : [],
    aplicarCompensacionFestivos: d.aplicarCompensacionFestivos !== false,
    diasCompensacion: (d.diasCompensacion && typeof d.diasCompensacion === "object") ? d.diasCompensacion : {},
  };
  state._tempActiva = 'invierno';
  saveState();
  syncInputsFromState();
  // Refrescar visualmente las pestañas del modal-horario también,
  // por si estaba abierto o se abrirá en la misma sesión.
  document.querySelectorAll('.temp-tab').forEach(b => {
    const on = b.dataset.temp === 'invierno';
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  renderScheduleList();
  renderCalendar();
  recalcular();
  if (typeof renderFestivosPanel === 'function') renderFestivosPanel();
  if (typeof renderCompensasPanel === 'function') renderCompensasPanel();
}
function syncInputsFromState() {
  const selCCAA = document.getElementById('ccaa');
  if (selCCAA) selCCAA.value = state.ccaa;
  const l1 = document.getElementById('local1');
  if (l1) l1.value = state.local1 || '';
  const l2 = document.getElementById('local2');
  if (l2) l2.value = state.local2 || '';
  const inConv = document.getElementById('input-horas-convenio');
  if (inConv) inConv.value = (state.horasConvenio === null || state.horasConvenio === undefined) ? '' : String(state.horasConvenio);
}
function refreshProfilesSelect() {
  const sel = document.getElementById('saved-profiles');
  if (!sel) return;
  const currentId = sel.value;
  const profiles = loadSavedProfiles();
  sel.innerHTML = '<option value="">— sin guardar —</option>'
    + profiles.map(p => {
        const esc = String(p.nombre).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
        return `<option value="${p.id}">${esc}</option>`;
      }).join('');
  // Restaurar selección si aún existe
  if (currentId && profiles.some(p => p.id === currentId)) sel.value = currentId;
  updateProfileButtons();
}
function updateProfileButtons() {
  const sel = document.getElementById('saved-profiles');
  const btnUpd = document.getElementById('btn-profile-update');
  const btnDel = document.getElementById('btn-profile-delete');
  const hasSel = sel && sel.value !== '';
  if (btnUpd) btnUpd.disabled = !hasSel;
  if (btnDel) btnDel.disabled = !hasSel;
}
function attachProfilesEvents() {
  const sel = document.getElementById('saved-profiles');
  const btnSave = document.getElementById('btn-profile-save');
  const btnUpd = document.getElementById('btn-profile-update');
  const btnDel = document.getElementById('btn-profile-delete');
  if (!sel || !btnSave || !btnUpd || !btnDel) return;
  refreshProfilesSelect();
  sel.addEventListener('change', () => {
    updateProfileButtons();
    if (!sel.value) return; // "sin guardar" no hace nada
    const profiles = loadSavedProfiles();
    const prof = profiles.find(p => p.id === sel.value);
    if (prof) applyProfileToActive(prof);
  });
  btnSave.addEventListener('click', () => {
    const nombre = prompt('Nombre del calendario a guardar:', '');
    if (nombre === null) return;
    const limpio = nombre.trim();
    if (!limpio) { alert('El nombre no puede estar vacío.'); return; }
    const profiles = loadSavedProfiles();
    if (profiles.some(p => p.nombre.toLowerCase() === limpio.toLowerCase())) {
      if (!confirm(`Ya existe un calendario llamado "${limpio}". ¿Sobrescribirlo?`)) return;
      const idx = profiles.findIndex(p => p.nombre.toLowerCase() === limpio.toLowerCase());
      const newProf = snapshotActiveState(limpio);
      profiles[idx] = newProf;
      saveSavedProfiles(profiles);
      refreshProfilesSelect();
      sel.value = newProf.id;
      updateProfileButtons();
      return;
    }
    const newProf = snapshotActiveState(limpio);
    profiles.push(newProf);
    saveSavedProfiles(profiles);
    refreshProfilesSelect();
    sel.value = newProf.id;
    updateProfileButtons();
  });
  btnUpd.addEventListener('click', () => {
    if (!sel.value) return;
    const profiles = loadSavedProfiles();
    const idx = profiles.findIndex(p => p.id === sel.value);
    if (idx === -1) return;
    if (!confirm(`¿Actualizar el calendario "${profiles[idx].nombre}" con los datos actuales?`)) return;
    const newProf = snapshotActiveState(profiles[idx].nombre);
    newProf.id = profiles[idx].id; // conservar id
    profiles[idx] = newProf;
    saveSavedProfiles(profiles);
    refreshProfilesSelect();
    sel.value = newProf.id;
    updateProfileButtons();
  });
  btnDel.addEventListener('click', () => {
    if (!sel.value) return;
    const profiles = loadSavedProfiles();
    const idx = profiles.findIndex(p => p.id === sel.value);
    if (idx === -1) return;
    if (!confirm(`¿Eliminar el calendario "${profiles[idx].nombre}"? Esta acción no se puede deshacer.`)) return;
    profiles.splice(idx, 1);
    saveSavedProfiles(profiles);
    sel.value = '';
    refreshProfilesSelect();
  });
}

// ============================================================
// INICIO
// ============================================================
/* ============================================================
   NAVEGACIÓN DE AÑO (calendario multianual)
   ============================================================ */
const YEAR_MIN = 2026;
const YEAR_MAX = 2030;
function setCurrentYear(y) {
  const n = Number(y);
  if (!Number.isInteger(n)) return;
  const clamped = Math.max(YEAR_MIN, Math.min(YEAR_MAX, n));
  if (clamped === currentYear) {
    // Igualmente sincronizamos el select por si acaso
    const sel = document.getElementById('year-select');
    if (sel) sel.value = String(clamped);
    return;
  }
  currentYear = clamped;
  // Persistir en el estado para recordar el año
  if (typeof state === 'object' && state) state.festivosYear = clamped;
  try { saveState(state); } catch (_) { /* noop */ }
  // Sincronizar select
  const sel = document.getElementById('year-select');
  if (sel && sel.value !== String(clamped)) sel.value = String(clamped);
  // Repintar calendario (renderCalendar ya aplica applyAllFestivos)
  if (typeof renderCalendar === 'function') renderCalendar();
  // Acoplar editor de festivos: si está abierto, saltar al año
  const modalEd = document.getElementById('modal-editor-festivos');
  if (modalEd && modalEd.getAttribute('aria-hidden') === 'false') {
    if (typeof renderFestEditor === 'function') renderFestEditor();
  }
  // Repintar panel de compensaciones para el año nuevo
  if (typeof renderCompensasPanel === 'function') renderCompensasPanel();
}
function attachYearNavEvents() {
  const sel = document.getElementById('year-select');
  if (sel) sel.addEventListener('change', (e) => setCurrentYear(e.target.value));
  const prev = document.getElementById('btn-year-prev');
  const next = document.getElementById('btn-year-next');
  if (prev) prev.addEventListener('click', () => setCurrentYear(currentYear - 1));
  if (next) next.addEventListener('click', () => setCurrentYear(currentYear + 1));
}

document.addEventListener('DOMContentLoaded', () => {

  // Sincronizar año recordado en el estado
  if (Number.isInteger(state.festivosYear)) {
    const y = Math.max(YEAR_MIN, Math.min(YEAR_MAX, state.festivosYear));
    currentYear = y;
    const sel = document.getElementById('year-select');
    if (sel) sel.value = String(y);
  }
  attachYearNavEvents();
  renderScheduleList();
  refrescarTodo();
  attachEvents();
  attachModalEvents();
  attachTooltips();
  attachProfilesEvents();
  attachImportExportEvents();
  attachFestivosPanelEvents();
  renderFestivosPanel();
  attachFestEditorEvents();
  renderFestEditor();
});
// ============================================================
// EXPORTAR / IMPORTAR
// ============================================================
const EXPORT_VERSION = 1;
const EXPORT_APP = 'calendario-laboral-es';
function exportAll() {
  const payload = {
    app: EXPORT_APP,
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    state: JSON.parse(JSON.stringify(state)),
    profiles: loadSavedProfiles(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const hoy = new Date();
  const pad = n => String(n).padStart(2, '0');
  const fname = `calendario-laboral-${hoy.getFullYear()}-${pad(hoy.getMonth()+1)}-${pad(hoy.getDate())}.json`;
  const a = document.createElement('a');
  a.href = url;
  a.download = fname;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function validateImportedPayload(payload) {
  if (!payload || typeof payload !== 'object') return 'El archivo no contiene un objeto JSON válido.';
  if (payload.app !== EXPORT_APP) return 'El archivo no parece ser un calendario de esta aplicación.';
  if (!payload.state || typeof payload.state !== 'object') return 'El archivo no contiene datos de calendario (falta "state").';
  if (!Array.isArray(payload.state.schedule)) return 'El horario de invierno no tiene el formato esperado.';
  if (payload.profiles !== undefined && !Array.isArray(payload.profiles)) return 'La lista de calendarios guardados está corrupta.';
  return null;
}
function importFromFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    let payload;
    try {
      payload = JSON.parse(String(reader.result));
    } catch (e) {
      alert('El archivo no es un JSON válido: ' + e.message);
      return;
    }
    const err = validateImportedPayload(payload);
    if (err) { alert('No se puede importar:\n\n' + err); return; }
    const modo = prompt(
      '¿Cómo quieres importar este calendario?\n\n' +
      '  Escribe "1" = Reemplazar el calendario actual\n' +
      '  Escribe "2" = Añadirlo como calendario guardado (sin tocar el actual)\n' +
      '  Cancelar = no hacer nada',
      '1'
    );
    if (modo === null) return;
    const m = modo.trim();
    if (m === '1') {
      if (!confirm('Vas a REEMPLAZAR tu calendario actual con el importado. ¿Continuar?')) return;
      applyProfileToActive({ data: payload.state });
      // También traemos los perfiles guardados si vienen y el usuario ya los tiene vacíos o confirma
      if (Array.isArray(payload.profiles) && payload.profiles.length) {
        const existentes = loadSavedProfiles();
        if (existentes.length === 0) {
          saveSavedProfiles(payload.profiles);
        } else {
          if (confirm(`El archivo trae ${payload.profiles.length} calendario(s) guardado(s) y ya tienes ${existentes.length}. ¿Añadir los del archivo a los tuyos?`)) {
            const map = new Map(existentes.map(p => [p.id, p]));
            for (const p of payload.profiles) {
              if (p && p.id && !map.has(p.id)) map.set(p.id, p);
            }
            saveSavedProfiles(Array.from(map.values()));
          }
        }
        refreshProfilesSelect();
      }
      alert('Calendario importado correctamente.');
      return;
    }
    if (m === '2') {
      const nombre = prompt('Nombre para el calendario importado:', 'Importado');
      if (nombre === null) return;
      const limpio = nombre.trim();
      if (!limpio) { alert('El nombre no puede estar vacío.'); return; }
      const profiles = loadSavedProfiles();
      const nuevo = { id: makeId(), nombre: limpio, data: JSON.parse(JSON.stringify(payload.state)) };
      profiles.push(nuevo);
      saveSavedProfiles(profiles);
      refreshProfilesSelect();
      const sel = document.getElementById('saved-profiles');
      if (sel) { sel.value = nuevo.id; updateProfileButtons(); }
      alert('Calendario guardado como "' + limpio + '".');
      return;
    }
    alert('Opción no reconocida. No se ha importado nada.');
  };
  reader.onerror = () => alert('Error al leer el archivo.');
  reader.readAsText(file);
}
function attachImportExportEvents() {
  const btnExp = document.getElementById('btn-export');
  const btnImp = document.getElementById('btn-import');
  const fileIn = document.getElementById('file-import');
  if (btnExp) btnExp.addEventListener('click', exportAll);
  if (btnImp && fileIn) {
    btnImp.addEventListener('click', () => fileIn.click());
    fileIn.addEventListener('change', () => {
      if (fileIn.files && fileIn.files[0]) {
        importFromFile(fileIn.files[0]);
        fileIn.value = ''; // permitir reimportar el mismo archivo
      }
    });
  }
}
// ============================================================
// PANEL DE GESTIÓN DE FESTIVOS (quitar/restaurar + extras)
// ============================================================
function fechaCortaEs(iso) {
  // 'YYYY-MM-DD' -> 'DD/MM'
  if (typeof iso !== 'string' || iso.length < 10) return iso || '';
  return iso.slice(8, 10) + '/' + iso.slice(5, 7);
}
function nombreFestivo(iso) {
  return (FESTIVOS_NOMBRES && FESTIVOS_NOMBRES[iso]) || 'Festivo';
}
function listaFestivosVisibles() {
  // Devuelve [{iso, tipo, nombre}] de nacionales + autonómicos de la CCAA.
  const out = [];
  FESTIVOS_NACIONALES.forEach(iso => {
    out.push({ iso, tipo: 'nac', nombre: nombreFestivo(iso) });
  });
  if (state.ccaa && Array.isArray(FESTIVOS_AUTONOMICOS[state.ccaa])) {
    FESTIVOS_AUTONOMICOS[state.ccaa].forEach(iso => {
      if (!out.some(f => f.iso === iso)) {
        out.push({ iso, tipo: 'auto', nombre: nombreFestivo(iso) });
      }
    });
  }
  // Orden cronológico
  out.sort((a, b) => a.iso.localeCompare(b.iso));
  return out;
}
function renderFestivosPanel() {
  const cont = document.getElementById('lista-festivos');
  if (cont) {
    cont.innerHTML = '';
    const quitados = new Set(Array.isArray(state.festivosQuitados) ? state.festivosQuitados : []);
    const festivos = listaFestivosVisibles();
    if (festivos.length === 0) {
      const p = document.createElement('p');
      p.className = 'field-hint';
      p.textContent = 'Elige primero tu comunidad autónoma.';
      cont.appendChild(p);
    } else {
      festivos.forEach(f => {
        const activo = !quitados.has(f.iso);
        const row = document.createElement('label');
        row.className = 'festivo-item' + (activo ? '' : ' quitado');
        row.dataset.fecha = f.iso;
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = activo;
        cb.dataset.fecha = f.iso;
        const fecha = document.createElement('span');
        fecha.className = 'fi-fecha';
        fecha.textContent = fechaCortaEs(f.iso);
        const nombre = document.createElement('span');
        nombre.className = 'fi-nombre';
        nombre.textContent = f.nombre;
        const tipo = document.createElement('span');
        tipo.className = 'fi-tipo tipo-' + f.tipo;
        tipo.textContent = f.tipo === 'nac' ? 'NAC' : 'AUT';
        row.appendChild(cb);
        row.appendChild(fecha);
        row.appendChild(nombre);
        row.appendChild(tipo);
        cont.appendChild(row);
      });
    }
  }
  renderExtrasPanel();
}
function renderExtrasPanel() {
  const cont = document.getElementById('lista-extras');
  if (!cont) return;
  cont.innerHTML = '';
  const extras = Array.isArray(state.festivosExtra) ? state.festivosExtra.slice() : [];
  extras.sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
  if (extras.length === 0) return;
  extras.forEach(f => {
    const row = document.createElement('div');
    row.className = 'extra-item';
    const fecha = document.createElement('span');
    fecha.className = 'fi-fecha';
    fecha.textContent = fechaCortaEs(f.fecha);
    const nombre = document.createElement('span');
    nombre.className = 'fi-nombre';
    nombre.textContent = f.nombre || 'Festivo extra';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-del-extra';
    btn.title = 'Quitar este festivo extra';
    btn.textContent = '×';
    btn.dataset.fecha = f.fecha;
    row.appendChild(fecha);
    row.appendChild(nombre);
    row.appendChild(btn);
    cont.appendChild(row);
  });
}
function refrescarTodo() {
  saveState();
  if (typeof renderCalendar === 'function') renderCalendar();
  if (typeof recalcular === 'function') recalcular();
  if (typeof renderCompensasPanel === "function") renderCompensasPanel();
}
function attachFestivosPanelEvents() {
  const cont = document.getElementById('lista-festivos');
  if (cont) {
    cont.addEventListener('change', (ev) => {
      const t = ev.target;
      if (!t || t.tagName !== 'INPUT' || t.type !== 'checkbox') return;
      const iso = t.dataset.fecha;
      if (!iso) return;
      const quitados = new Set(Array.isArray(state.festivosQuitados) ? state.festivosQuitados : []);
      if (t.checked) quitados.delete(iso);
      else quitados.add(iso);
      state.festivosQuitados = Array.from(quitados);
      refrescarTodo();
      renderFestivosPanel();
    });
  }
  const btnRest = document.getElementById('btn-restaurar-festivos');
  if (btnRest) {
    btnRest.addEventListener('click', () => {
      if (!Array.isArray(state.festivosQuitados) || state.festivosQuitados.length === 0) return;
      state.festivosQuitados = [];
      refrescarTodo();
      renderFestivosPanel();
    });
  }
  const btnAdd = document.getElementById('btn-add-extra');
  if (btnAdd) {
    btnAdd.addEventListener('click', () => {
      const inputF = document.getElementById('extra-fecha');
      const inputN = document.getElementById('extra-nombre');
      const fecha = inputF ? String(inputF.value || '').trim() : '';
      const nombre = inputN ? String(inputN.value || '').trim() : '';
      if (!/^2027-\d{2}-\d{2}$/.test(fecha)) {
        alert('Elige una fecha válida de 2027.');
        return;
      }
      if (FESTIVOS_NACIONALES.includes(fecha) && !(Array.isArray(state.festivosQuitados) && state.festivosQuitados.includes(fecha))) {
        alert('Esa fecha ya es festivo nacional. Si quieres otro motivo, quítalo primero en la lista.');
        return;
      }
      const extras = Array.isArray(state.festivosExtra) ? state.festivosExtra : [];
      if (extras.some(f => f.fecha === fecha)) {
        alert('Ya has añadido un festivo extra en esa fecha.');
        return;
      }
      state.festivosExtra = extras.concat([{ fecha, nombre: nombre || 'Festivo extra' }]);
      if (inputF) inputF.value = '';
      if (inputN) inputN.value = '';
      refrescarTodo();
      renderFestivosPanel();
    });
  }
  const contExtras = document.getElementById('lista-extras');
  if (contExtras) {
    contExtras.addEventListener('click', (ev) => {
      const t = ev.target;
      if (!t || !t.classList || !t.classList.contains('btn-del-extra')) return;
      const fecha = t.dataset.fecha;
      if (!fecha) return;
      state.festivosExtra = (Array.isArray(state.festivosExtra) ? state.festivosExtra : [])
        .filter(f => f.fecha !== fecha);
      refrescarTodo();
      renderFestivosPanel();
    });
  }
}
// ============================================================
// PANEL VISUAL: FESTIVOS SOLAPADOS CON DESCANSO SEMANAL
// ============================================================
// Muestra, para el año activo, cuántos festivos han caído en día de
// descanso semanal (sábado o domingo) y cuántos días adicionales de
// descanso corresponden a disfrutar en los 14 días siguientes a cada
// festivo causante (doctrina TS + SAN sector Contact Center, abril-2026).
// ============================================================
// COMPENSACIÓN POR FESTIVO SOLAPADO CON DESCANSO SEMANAL
// (doctrina STS 570/2022, 372/2025 y SAN abr-2026 Contact Center)
// ------------------------------------------------------------
// Regla: si un festivo cae en un día NO laborable según el horario
// (típicamente sábado o domingo), se compensa con un día laborable
// dentro de los 14 días naturales siguientes al festivo.
// ============================================================
// Caché por año para no recalcular en cada render.
let _compensasCache = { year: null, sig: null, map: new Map() };
// Devuelve el array de configuración semanal a usar para una fecha ISO,
// teniendo en cuenta horario de verano si está activado y la fecha cae
// dentro de su ventana.
function _scheduleParaFecha(iso) {
  // Alias histórico: devuelve el array semanal vigente para la fecha.
  // Se mantiene para no tocar llamadas existentes; delega en _scheduleVigente.
  return _scheduleVigente(iso);
}
// Índice de día de la semana para fecha ISO (0=lunes … 6=domingo).
function _idxDiaISO(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const jsDay = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=domingo
  return (jsDay + 6) % 7; // 0=lunes
}
// ¿Es día laborable según el horario vigente para esa fecha?
function _esLaborable(iso) {
  // Un día es laborable si sus horas efectivas (cuadrante si aplica,
  // si no horario semanal) son > 0.
  return horasDelDiaEfectivas(iso) > 0;
}
// Suma n días a una fecha ISO.
function _addDias(iso, n) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + n);
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}
// Clave de firma para invalidar la caché cuando cambia algo relevante.
function _firmaCompensas() {
  try {
    // Claves de diasCompensacion ordenadas para que la firma sea estable
    const dc = state.diasCompensacion && typeof state.diasCompensacion === 'object'
      ? Object.keys(state.diasCompensacion).sort().map(k => [k, state.diasCompensacion[k]])
      : [];
    const base = {
      y: currentYear,
      cc: state.ccaa,
      q: state.festivosQuitados,
      ex: (state.festivosExtra || []).map(f => f.fecha).sort(),
      nac: (state.festivosNacionales || []).map(f => f.fecha).sort(),
      aut: (state.festivosAutonomicos && state.festivosAutonomicos[state.ccaa]
              ? state.festivosAutonomicos[state.ccaa].map(f => f.fecha).sort() : []),
      loc: (state.festivosLocales || []).map(f => f.fecha).sort(),
      sch: state.schedule,
      schS: state.scheduleSummer,
      vEn: state.veranoEnabled === true,
      vD: state.veranoDesde,
      vH: state.veranoHasta,
      // Factores que condicionan los días "ocupados" en el cálculo
      vac: (state.vacations || []).slice().sort(),
      exd: (state.extraDays || []).slice().sort(),
      per: (state.personalDays || []).slice().sort(),
      // Ajustes manuales de compensación
      dc,
      // Flag de activación
      ac: state.aplicarCompensacionFestivos,
    };
    return JSON.stringify(base);
  } catch { return String(Date.now()); }
}
// Calcula el mapa festivo → día compensatorio para el año actual.
// Solo considera festivos que caen en día NO laborable (según horario).
// El día compensatorio es el primer día laborable libre dentro de los
// 14 días siguientes al festivo, excluyendo otros festivos y otros días
// ya asignados como compensación.
function calcularCompensacionesFestivos() {
  const festivos = applyAllFestivos(); // Set de ISO del año actual
  const festivosList = Array.from(festivos).sort();
  // Días ya ocupados por vacaciones / extras / personales → no se proponen.
  const ocupados = new Set();
  (state.vacations || []).forEach(iso => ocupados.add(iso));
  (state.extraDays || []).forEach(iso => ocupados.add(iso));
  (state.personalDays || []).forEach(iso => ocupados.add(iso));
  // Respetar ajustes manuales previos si los hay.
  const manuales = (state.diasCompensacion && typeof state.diasCompensacion === 'object')
    ? state.diasCompensacion : {};
  const manualValues = new Set(Object.values(manuales));
  // Días ya asignados como compensación en esta pasada (evita que dos
  // festivos solapados caigan en el mismo día compensado).
  const asignados = new Set(manualValues);
  const map = new Map();
  for (const fIso of festivosList) {
    if (_esLaborable(fIso)) continue; // festivo en día laborable: no compensa
    // Si hay ajuste manual explícito, tiene prioridad absoluta.
    if (manuales[fIso]) {
      map.set(fIso, manuales[fIso]);
      continue;
    }
    // Buscar primer día laborable libre en los 14 días siguientes.
    let elegido = null;
    for (let k = 1; k <= 14; k++) {
      const cand = _addDias(fIso, k);
      if (!cand.startsWith(String(currentYear) + '-')) continue;
      if (festivos.has(cand)) continue;              // no proponer otro festivo
      if (!_esLaborable(cand)) continue;             // debe ser laborable
      if (ocupados.has(cand)) continue;              // no chocar con vacaciones/extras
      if (asignados.has(cand)) continue;             // ya cogido por otro festivo
      elegido = cand;
      break;
    }
    if (elegido) {
      map.set(fIso, elegido);
      asignados.add(elegido);
    }
  }
  return map;
}
// Devuelve el Map de compensaciones del año, usando caché.
function compensacionesDelAño() {
  const firma = _firmaCompensas();
  if (_compensasCache.year === currentYear && _compensasCache.sig === firma) {
    return _compensasCache.map;
  }
  const map = calcularCompensacionesFestivos();
  _compensasCache = { year: currentYear, sig: firma, map };
  return map;
}
// Dado un día compensatorio (ISO), devuelve el festivo que lo origina.
function festivoOrigenDeCompensa(iso) {
  if (!iso) return null;
  const map = compensacionesDelAño();
  for (const [f, c] of map.entries()) {
    if (c === iso) return f;
  }
  return null;
}
// Permite fijar manualmente la compensación de un festivo.
// Pasar null para borrar el ajuste manual (vuelve al cálculo automático).
function setDiasCompensacion(festivoIso, compensaIso) {
  if (!festivoIso) return;
  if (!state.diasCompensacion || typeof state.diasCompensacion !== 'object') {
    state.diasCompensacion = {};
  }
  if (compensaIso === null || compensaIso === undefined) {
    delete state.diasCompensacion[festivoIso];
  } else {
    state.diasCompensacion[festivoIso] = compensaIso;
  }
  _compensasCache = { year: null, sig: null, map: new Map() };
  saveState();
}
function renderCompensasPanel() {
  const cont = document.getElementById('compensas-panel');
  if (!cont) return;
  // Si el usuario ha desactivado la compensación, no mostramos panel.
  if (state.aplicarCompensacionFestivos === false) {
    cont.innerHTML = '';
    return;
  }
  const map = compensacionesDelAño();
  const total = map.size;
  // Días de descanso únicos (puede haber 2 festivos que compartan día
  // si el usuario los ha fijado manualmente así). No contamos entradas,
  // contamos días reales.
  const diasUnicos = new Set(map.values()).size;
  if (total === 0) {
    cont.innerHTML = '';
    return;
  }
  const fmtDia = (iso) => {
    if (!iso) return '';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  };
  const items = Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  cont.innerHTML = '';
  const h3 = document.createElement('h3');
  h3.textContent = `Festivos solapados con descanso semanal · ${currentYear}`;
  cont.appendChild(h3);
  const p = document.createElement('p');
  p.className = 'cp-resumen';
  p.innerHTML = `<strong>${total} festivo${total === 1 ? '' : 's'} solapado${total === 1 ? '' : 's'}</strong> ` +
    `→ <strong>${diasUnicos} día${diasUnicos === 1 ? '' : 's'} de descanso</strong> ` +
    `en los 14 días siguientes a cada uno.`;
  cont.appendChild(p);
  const ul = document.createElement('ul');
  ul.className = 'cp-lista';
  items.forEach(([festivoIso, compensaIso]) => {
    const li = document.createElement('li');
    li.innerHTML =
      `<span class="cp-festivo">Festivo ${fmtDia(festivoIso)}</span>` +
      `<span class="cp-flecha">→</span>` +
      `<span class="cp-compensa">${fmtDia(compensaIso)}</span>`;
    ul.appendChild(li);
  });
  cont.appendChild(ul);
  const nota = document.createElement('p');
  nota.className = 'cp-nota';
  nota.textContent = 'Los días con "+" son los descansos compensatorios propuestos. Ajústalos a tu convenio.';
  cont.appendChild(nota);
}

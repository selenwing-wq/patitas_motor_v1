const Recepcion = require('./Recepcion');
const Editor = require('./Editor');
const { cargarDatos } = require('./datos');

const DURACION = 20; // minutos por atención, un solo consultorio

// Horas en minutos desde las 8:00 (8:00 = 0).
const hm = (h, m) => (h - 8) * 60 + m;
const formato = (min) => {
  const total = 8 * 60 + min;
  return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
};

const LLEGADAS = [
  { mascota: 'Toby',   tipo: 'General',  horaLlegada: hm(8, 0),  motivo: 'Control de vacunas' },
  { mascota: 'Max',    tipo: 'General',  horaLlegada: hm(8, 5),  motivo: 'Revisión de piel' },
  { mascota: 'Luna',   tipo: 'Urgencia', horaLlegada: hm(8, 10), motivo: 'Intoxicación' },
  { mascota: 'Simón',  tipo: 'General',  horaLlegada: hm(8, 20), motivo: 'Corte de uñas' },
  { mascota: 'Kira',   tipo: 'Urgencia', horaLlegada: hm(8, 25), motivo: 'Herida en pata' },
  { mascota: 'Nala',   tipo: 'General',  horaLlegada: hm(8, 40), motivo: 'Desparasitación' },
  { mascota: 'Rocky',  tipo: 'Urgencia', horaLlegada: hm(9, 0),  motivo: 'Dificultad para respirar' },
];

// Simulación por eventos. Una llegada en el mismo minuto en que el consultorio
// se libera cuenta como ya llegada (se registra antes de llamar).
// opciones.alTerminar(atencion, turno): se llama al terminar cada atención (para registrarla en el historial).
function simular(llegadas, opciones = {}) {
  const recepcion = new Recepcion();
  const atenciones = [];
  let reloj = 0;
  let i = 0; // siguiente llegada por registrar

  while (i < llegadas.length || recepcion.hayEspera()) {
    // 1. Registrar todas las llegadas hasta el instante actual
    while (i < llegadas.length && llegadas[i].horaLlegada <= reloj) {
      recepcion.registrarLlegada(llegadas[i]);
      i++;
    }
    // 2. Si no hay nadie esperando, el consultorio queda libre hasta la próxima llegada
    if (!recepcion.hayEspera()) {
      reloj = llegadas[i].horaLlegada;
      continue;
    }
    // 3. Consultorio libre y hay alguien: llamar al siguiente
    const turno = recepcion.llamarSiguiente();
    atenciones.push({
      mascota: turno.mascota,
      tipo: turno.tipo,
      llegada: turno.horaLlegada,
      inicio: reloj,
      espera: reloj - turno.horaLlegada,
    });
    reloj += DURACION;
    if (opciones.alTerminar) opciones.alTerminar(atenciones[atenciones.length - 1], turno);
  }
  return atenciones;
}

function promedioEspera(atenciones, tipo) {
  let suma = 0, cantidad = 0;
  for (const a of atenciones) {
    if (a.tipo === tipo) { suma += a.espera; cantidad++; }
  }
  return cantidad === 0 ? 0 : suma / cantidad;
}

// Llamar al siguiente con la sala vacía: avisa y no falla.
function llamarConSeguridad(recepcion, log = console.log) {
  const turno = recepcion.llamarSiguiente();
  if (turno === null) log('  Sala de espera vacía: no hay a quién llamar.');
  return turno;
}

// Mañana completa: recepción + historiales + Editor (deshacer/rehacer).
// Error simulado: la atención de Kira se registra por equivocación en el historial de Luna.
function simularMananaCompleta({ silencioso = false } = {}) {
  const log = silencioso ? () => {} : console.log;
  const registro = cargarDatos(); // Lola, Toby y Mía ya traen su historial previo
  const editor = new Editor(registro);

  const alTerminar = (a, turno) => {
    const atencion = { fecha: `sáb ${formato(a.inicio)}`, motivo: turno.motivo, tipo: turno.tipo, esperaMin: a.espera };

    if (a.mascota === 'Kira') {
      editor.agregar('Luna', atencion); // la recepcionista se equivoca de mascota
      log(`  [${formato(a.inicio + DURACION)}] Error: la atención de Kira quedó en el historial de Luna.`);
      const ultima = editor.paraDeshacer.verTope();
      if (ultima.mascota !== a.mascota) { // detección: la última acción no es de la mascota atendida
        editor.deshacer();
        log('  [corrección] Se detectó el error y se deshizo la última acción.');
      }
    }
    editor.agregar(a.mascota, atencion);
  };

  const atenciones = simular(LLEGADAS, { alTerminar });
  log(''); // salto de línea

  // Sala vacía al final de la mañana
  const vacia = new Recepcion();
  log('Intento de llamar al siguiente con la sala vacía:');
  llamarConSeguridad(vacia, log);

  return { atenciones, registro, editor };
}

// Tabla de atención (orden, horas y esperas) con los dos promedios.
function imprimirReporte(atenciones, salida = console.log) {
  salida('Orden | Mascota | Tipo     | Llegada | Atención | Espera');
  atenciones.forEach((a, k) => {
    salida(
      `${String(k + 1).padStart(5)} | ${a.mascota.padEnd(7)} | ${a.tipo.padEnd(8)} | ${formato(a.llegada)}   | ${formato(a.inicio)}    | ${a.espera} min`
    );
  });
  salida(`\nEspera promedio urgencias: ${promedioEspera(atenciones, 'Urgencia').toFixed(2)} min`);
  salida(`Espera promedio generales: ${promedioEspera(atenciones, 'General').toFixed(2)} min`);
}

if (require.main === module) {
  console.log('=== Patitas: mañana completa (20 min por atención, 1 consultorio) ===\n');
  console.log('Registro de atenciones al terminar cada una:');
  const { atenciones, registro } = simularMananaCompleta();

  console.log('\n--- Reporte de atención ---');
  imprimirReporte(atenciones);

  console.log('\n--- Historiales de las mascotas atendidas ---');
  for (const a of atenciones) {
    const historial = registro.obtenerHistorial(a.mascota);
    console.log(`\n${a.mascota} (${historial.obtenerTamanio()} ${historial.obtenerTamanio() === 1 ? 'atención' : 'atenciones'})`);
    historial.recorrer((d) => console.log(`  ${d.fecha} | ${d.motivo}`));
  }
}

module.exports = { simular, simularMananaCompleta, llamarConSeguridad, imprimirReporte, promedioEspera, LLEGADAS, formato };

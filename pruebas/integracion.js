const assert = require('assert');
const Recepcion = require('../src/dominio/Recepcion');
const { simularMananaCompleta, llamarConSeguridad, promedioEspera } = require('../src/dominio/simulacion');

const { atenciones, registro, editor } = simularMananaCompleta({ silencioso: true });

// Orden y esperas de la mañana (igual que el cálculo manual del MiniReto 6)
assert.deepStrictEqual(
  atenciones.map((a) => [a.mascota, a.inicio, a.espera]),
  [['Toby', 0, 0], ['Luna', 20, 10], ['Kira', 40, 15], ['Rocky', 60, 0], ['Max', 80, 75], ['Simón', 100, 80], ['Nala', 120, 80]]
);
assert.ok(Math.abs(promedioEspera(atenciones, 'Urgencia') - 25 / 3) < 1e-9);
assert.strictEqual(promedioEspera(atenciones, 'General'), 58.75);
console.log('OK  orden, esperas y promedios de la mañana');

// Las siete atenciones quedaron en los historiales correctos, tras corregir el error
const motivos = (m) => registro.obtenerHistorial(m).aArreglo().map((d) => d.motivo);
assert.deepStrictEqual(motivos('Luna'), ['Intoxicación'], 'Luna solo tiene su atención (la de Kira se deshizo)');
assert.deepStrictEqual(motivos('Kira'), ['Herida en pata']);
assert.deepStrictEqual(motivos('Rocky'), ['Dificultad para respirar']);
assert.deepStrictEqual(motivos('Max'), ['Revisión de piel']);
assert.deepStrictEqual(motivos('Simón'), ['Corte de uñas']);
assert.deepStrictEqual(motivos('Nala'), ['Desparasitación']);
assert.deepStrictEqual(motivos('Toby'), ['Consulta por cojera', 'Radiografía de pata', 'Vacunación anual', 'Control de vacunas']);
// Mascotas que no vinieron: sin cambios
assert.strictEqual(registro.obtenerHistorial('Lola').obtenerTamanio(), 3);
assert.strictEqual(registro.obtenerHistorial('Mía').obtenerTamanio(), 2);
for (const m of registro.obtenerMascotas()) {
  const h = registro.obtenerHistorial(m);
  let real = 0, ult = null, x = h.cabeza;
  while (x !== null) { real++; ult = x; x = x.siguiente; }
  assert.strictEqual(real, h.tamanio, `${m}: tamanio`);
  assert.strictEqual(h.cola, ult, `${m}: cola`);
}
console.log('OK  las siete atenciones están en los historiales correctos y las listas son coherentes');

// Estado de las pilas tras corregir el error: 7 acciones vigentes, nada por rehacer
assert.strictEqual(editor.paraDeshacer.tamanio(), 7);
assert.ok(editor.paraRehacer.estaVacia());
console.log('OK  pilas: 7 acciones para deshacer, 0 para rehacer');

// Sala vacía: mensaje y sin error
const mensajes = [];
assert.strictEqual(llamarConSeguridad(new Recepcion(), (m) => mensajes.push(m)), null);
assert.strictEqual(mensajes.length, 1);
const r = new Recepcion();
assert.strictEqual(r.llamarSiguiente(), null);
console.log('OK  llamar con la sala vacía avisa y no falla');

console.log('\nTodas las pruebas pasaron.');

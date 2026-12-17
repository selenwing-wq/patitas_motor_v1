const assert = require('assert');
const Recepcion = require('../src/dominio/Recepcion');
const { simular, promedioEspera, LLEGADAS } = require('../src/dominio/simulacion');

// --- Recepcion: prioridad y FIFO ---
const r = new Recepcion();
assert.strictEqual(r.llamarSiguiente(), null);
const t = (mascota, tipo) => ({ mascota, tipo, horaLlegada: 0 });
['G1', 'G2'].forEach((m) => r.registrarLlegada(t(m, 'General')));
['U1', 'U2'].forEach((m) => r.registrarLlegada(t(m, 'Urgencia')));
const salida = [];
while (r.hayEspera()) salida.push(r.llamarSiguiente().mascota);
assert.deepStrictEqual(salida, ['U1', 'U2', 'G1', 'G2']);
console.log('OK  Recepcion: urgencias primero, FIFO dentro de cada tipo');

// --- Simulación vs cálculo manual de la bitácora ---
const esperado = [
  ['Toby', 0, 0], ['Luna', 20, 10], ['Kira', 40, 15], ['Rocky', 60, 0],
  ['Max', 80, 75], ['Simón', 100, 80], ['Nala', 120, 80],
]; // [mascota, minuto de inicio, espera]
const res = simular(LLEGADAS);
assert.deepStrictEqual(res.map((a) => [a.mascota, a.inicio, a.espera]), esperado);
console.log('OK  simulación coincide con el cálculo manual');

// --- Propiedades pedidas ---
res.forEach((a) => assert.ok(a.inicio >= a.llegada, 'nadie antes de llegar'));
res.forEach((a, k) => {
  if (a.tipo === 'General') {
    // ninguna urgencia llegada y todavía sin atender en ese instante
    const hayUrgenciaEsperando = res.some((u) => u.tipo === 'Urgencia' && u.llegada <= a.inicio && u.inicio > a.inicio);
    assert.ok(!hayUrgenciaEsperando, `general ${a.mascota} atendida con urgencia esperando`);
  }
});
for (const tipo of ['Urgencia', 'General']) {
  const lista = res.filter((a) => a.tipo === tipo);
  for (let k = 1; k < lista.length; k++) assert.ok(lista[k - 1].llegada <= lista[k].llegada && lista[k - 1].inicio < lista[k].inicio);
}
console.log('OK  propiedades: no antes de llegar, urgencias primero, orden dentro de cada tipo');

assert.ok(Math.abs(promedioEspera(res, 'Urgencia') - 25 / 3) < 1e-9);
assert.strictEqual(promedioEspera(res, 'General'), 58.75);
console.log('OK  promedios: urgencias 8,33 min; generales 58,75 min');

// Hueco: consultorio libre sin nadie esperando
const hueco = simular([
  { mascota: 'A', tipo: 'General', horaLlegada: 0 },
  { mascota: 'B', tipo: 'General', horaLlegada: 100 },
]);
assert.deepStrictEqual(hueco.map((a) => [a.inicio, a.espera]), [[0, 0], [100, 0]]);
console.log('OK  el consultorio espera si no hay nadie');
console.log('\nTodas las pruebas pasaron.');

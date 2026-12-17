const assert = require('assert');
const ListaEnlazada = require('../src/estructuras/ListaEnlazada');
const { cargarDatos } = require('../src/dominio/datos');

const registro = cargarDatos();

for (const mascota of registro.obtenerMascotas()) {
  const h = registro.obtenerHistorial(mascota);

  // tamaño: recursivo vs contador y vs conteo iterativo
  let conteo = 0; h.recorrer(() => conteo++);
  assert.strictEqual(h.tamanioRecursivo(), h.obtenerTamanio());
  assert.strictEqual(h.tamanioRecursivo(), conteo);

  // costo: recursivo vs iterativo
  assert.strictEqual(h.costoTotalRecursivo(), registro.costoTotal(mascota));

  // búsqueda: existente, inexistente, primero, último
  const esVacuna = (a) => a.motivo.toLowerCase().includes('vacunación');
  assert.strictEqual(h.buscarRecursivo(esVacuna), h.buscar(esVacuna));
  const primero = h.cabeza.dato, ultimo = h.cola.dato;
  assert.strictEqual(h.buscarRecursivo((a) => a === primero), primero);
  assert.strictEqual(h.buscarRecursivo((a) => a === ultimo), ultimo);
  assert.strictEqual(h.buscarRecursivo((a) => a.motivo === 'Peluquería'), null);

  // al revés: igual a la lista al derecho invertida
  const salida = [];
  h.imprimirAlReves((d) => salida.push(d));
  assert.deepStrictEqual(salida, h.aArreglo().reverse());

  console.log(`OK  ${mascota}: ${conteo} atenciones, costo ${registro.costoTotal(mascota)}, recursivas = iterativas`);
}

// Resultados esperados concretos
assert.strictEqual(registro.obtenerHistorial('Lola').costoTotalRecursivo(), 275000);
assert.strictEqual(registro.obtenerHistorial('Toby').costoTotalRecursivo(), 265000);
assert.strictEqual(registro.obtenerHistorial('Mía').costoTotalRecursivo(), 280000);
assert.strictEqual(registro.obtenerHistorial('Mía').buscarRecursivo((a) => a.motivo.includes('Vacunación')), null);

// Lista vacía
const vacia = new ListaEnlazada();
assert.strictEqual(vacia.tamanioRecursivo(), 0);
assert.strictEqual(vacia.costoTotalRecursivo(), 0);
assert.strictEqual(vacia.buscarRecursivo(() => true), null);
let llamadas = 0; vacia.imprimirAlReves(() => llamadas++);
assert.strictEqual(llamadas, 0);
console.log('OK  lista vacía: 0, 0, null y sin salida');

// Las recursivas no modifican la lista
const lola = registro.obtenerHistorial('Lola');
const antes = lola.aArreglo();
lola.tamanioRecursivo(); lola.costoTotalRecursivo(); lola.imprimirAlReves(() => {});
assert.deepStrictEqual(lola.aArreglo(), antes);

console.log('\nImpresión de ejemplo: historial de Lola, de lo más reciente a lo más antiguo');
lola.imprimirAlReves();
console.log('\nTodas las pruebas pasaron.');

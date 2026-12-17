const assert = require('assert');
const ListaEnlazada = require('../src/estructuras/ListaEnlazada');

function verificar(lista, esperado, etiqueta) {
  assert.deepStrictEqual(lista.aArreglo(), esperado, `${etiqueta}: datos`);
  assert.strictEqual(lista.tamanio, esperado.length, `${etiqueta}: tamanio`);
  let real = 0, ultimo = null, a = lista.cabeza;
  while (a !== null) { real++; ultimo = a; a = a.siguiente; }
  assert.strictEqual(real, lista.tamanio, `${etiqueta}: nodos reales`);
  assert.strictEqual(lista.cola, ultimo, `${etiqueta}: cola`);
  if (ultimo) assert.strictEqual(lista.cola.siguiente, null, `${etiqueta}: cola.siguiente null`);
  else assert.strictEqual(lista.cabeza, null, `${etiqueta}: cabeza null`);
  console.log(`OK  ${etiqueta}:`, JSON.stringify(esperado));
}
const es = (x) => (d) => d === x;
const crear = (...xs) => { const l = new ListaEnlazada(); xs.forEach((x) => l.agregarAlFinal(x)); return l; };

let l;

// 1. Eliminar en lista vacía
l = new ListaEnlazada();
assert.strictEqual(l.eliminar(es('A')), null);
verificar(l, [], '1. eliminar en vacía');

// 2. Eliminar el único nodo
l = crear('A');
assert.strictEqual(l.eliminar(es('A')), 'A');
verificar(l, [], '2. eliminar único nodo');
assert.strictEqual(l.cabeza, null); assert.strictEqual(l.cola, null);

// 3. Eliminar la cabeza
l = crear('A', 'B', 'C');
assert.strictEqual(l.eliminar(es('A')), 'A');
verificar(l, ['B', 'C'], '3. eliminar cabeza');

// 4. Eliminar la cola
l = crear('A', 'B', 'C');
assert.strictEqual(l.eliminar(es('C')), 'C');
verificar(l, ['A', 'B'], '4. eliminar cola');
assert.strictEqual(l.cola.dato, 'B');

// 5. Eliminar algo que no existe
l = crear('A', 'B', 'C');
assert.strictEqual(l.eliminar(es('Z')), null);
verificar(l, ['A', 'B', 'C'], '5. eliminar inexistente');

// 6. Insertar después de la cola
l = crear('A', 'B');
assert.strictEqual(l.insertarDespuesDe(es('B'), 'C'), true);
verificar(l, ['A', 'B', 'C'], '6. insertar después de la cola');
assert.strictEqual(l.cola.dato, 'C');

// Extras: intermedio, insertar en medio, buscar, duplicados
l = crear('A', 'B', 'C');
assert.strictEqual(l.eliminar(es('B')), 'B');
verificar(l, ['A', 'C'], 'extra: eliminar intermedio');

l = crear('A', 'C');
assert.strictEqual(l.insertarDespuesDe(es('A'), 'B'), true);
verificar(l, ['A', 'B', 'C'], 'extra: insertar en medio');
assert.strictEqual(l.insertarDespuesDe(es('Z'), 'Y'), false);
verificar(l, ['A', 'B', 'C'], 'extra: insertar tras inexistente');
assert.strictEqual(new ListaEnlazada().insertarDespuesDe(es('A'), 'X'), false);

l = crear('A', 'B', 'B', 'C');
assert.strictEqual(l.eliminar(es('B')), 'B');
verificar(l, ['A', 'B', 'C'], 'extra: duplicado elimina solo el primero');

assert.strictEqual(l.buscar(es('C')), 'C');
assert.strictEqual(l.buscar(es('Z')), null);
assert.strictEqual(new ListaEnlazada().buscar(es('A')), null);

// Caso Patitas: atenciones como objetos
const h = new ListaEnlazada();
h.agregarAlFinal({ fecha: '02/02', motivo: 'Vacunación' });
h.agregarAlFinal({ fecha: '20/05', motivo: 'Limpieza dental' });
h.insertarDespuesDe((a) => a.fecha === '02/02', { fecha: '15/03', motivo: 'Control de peso' });
assert.deepStrictEqual(h.aArreglo().map((a) => a.fecha), ['02/02', '15/03', '20/05']);
assert.strictEqual(h.buscar((a) => a.motivo === 'Vacunación').fecha, '02/02');
console.log('OK  caso Patitas con objetos');

console.log('\nTodas las pruebas pasaron.');

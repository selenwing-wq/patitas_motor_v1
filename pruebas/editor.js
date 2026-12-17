const assert = require('assert');
const RegistroClinico = require('../src/dominio/RegistroClinico');
const Editor = require('../src/dominio/Editor');

const reg = new RegistroClinico();
const ed = new Editor(reg);
const A = { fecha: '02/02', motivo: 'A', veterinario: 'Dra. Ríos', costo: 85000 };
const B = { fecha: '15/03', motivo: 'B', veterinario: 'Dr. Gómez', costo: 40000 };
const C = { fecha: '20/05', motivo: 'C', veterinario: 'Dra. Ríos', costo: 150000 };
const MASCOTA = 'Lola';

const nombre = (a) => (a.tipo === 'agregar' ? '+' : '−') + a.atencion.motivo;
const hist = () => {
  const h = reg.obtenerHistorial(MASCOTA);
  return h ? h.aArreglo().map((d) => d.motivo) : [];
};
const filas = [];

function paso(n, descripcion, esperado, accion, resultadoEsperado) {
  const res = accion();
  if (resultadoEsperado !== undefined) assert.strictEqual(res, resultadoEsperado, `paso ${n}: resultado`);
  const h = reg.obtenerHistorial(MASCOTA);
  assert.deepStrictEqual(hist(), esperado, `paso ${n}: historial`);
  if (h) { // coherencia de la lista
    assert.strictEqual(h.tamanio, esperado.length);
    let real = 0, ult = null, x = h.cabeza;
    while (x !== null) { real++; ult = x; x = x.siguiente; }
    assert.strictEqual(real, h.tamanio);
    assert.strictEqual(h.cola, ult);
  }
  const fila = { n, descripcion, historial: `[${hist().join(', ')}]`,
    deshacer: `[${ed.paraDeshacer.aArreglo().map(nombre).join(', ')}]`,
    rehacer: `[${ed.paraRehacer.aArreglo().map(nombre).join(', ')}]` };
  filas.push(fila);
  console.log(`${n}. ${descripcion.padEnd(12)} historial ${fila.historial.padEnd(10)} deshacer ${fila.deshacer.padEnd(12)} rehacer ${fila.rehacer}`);
}

console.log('(las pilas se muestran de fondo → tope)\n');
// Pilas vacías no producen errores
assert.strictEqual(ed.deshacer(), false);
assert.strictEqual(ed.rehacer(), false);

paso(1, 'agregar A', ['A'], () => ed.agregar(MASCOTA, A));
paso(2, 'agregar B', ['A', 'B'], () => ed.agregar(MASCOTA, B));
paso(3, 'eliminar A', ['B'], () => ed.eliminar(MASCOTA, (d) => d === A), A);
paso(4, 'deshacer', ['A', 'B'], () => ed.deshacer(), true);   // A vuelve a su lugar (al inicio)
paso(5, 'deshacer', ['A'], () => ed.deshacer(), true);        // se quita B
paso(6, 'rehacer', ['A', 'B'], () => ed.rehacer(), true);     // vuelve B
paso(7, 'agregar C', ['A', 'B', 'C'], () => ed.agregar(MASCOTA, C)); // vacía rehacer
paso(8, 'rehacer', ['A', 'B', 'C'], () => ed.rehacer(), false); // no hace nada

// Casos adicionales
// eliminar algo inexistente: no cambia nada ni registra acción
const antes = ed.paraDeshacer.tamanio();
assert.strictEqual(ed.eliminar(MASCOTA, (d) => d.motivo === 'Z'), null);
assert.strictEqual(ed.eliminar('Fantasma', () => true), null);
assert.strictEqual(ed.paraDeshacer.tamanio(), antes);
assert.deepStrictEqual(hist(), ['A', 'B', 'C']);

// eliminar nodo intermedio y la cola, y deshacer cada uno en su posición
ed.eliminar(MASCOTA, (d) => d === B);
assert.deepStrictEqual(hist(), ['A', 'C']);
ed.deshacer();
assert.deepStrictEqual(hist(), ['A', 'B', 'C']);
ed.eliminar(MASCOTA, (d) => d === C);
assert.deepStrictEqual(hist(), ['A', 'B']);
assert.strictEqual(reg.obtenerHistorial(MASCOTA).cola.siguiente, null);
ed.deshacer();
assert.deepStrictEqual(hist(), ['A', 'B', 'C']);
assert.strictEqual(reg.obtenerHistorial(MASCOTA).cola.dato, C);

// deshacer todo y más: sin errores
while (ed.deshacer());
assert.deepStrictEqual(hist(), []);
assert.strictEqual(ed.deshacer(), false);
// Al rehacer todo también se repite el "eliminar C" que había quedado pendiente en la pila de rehacer.
while (ed.rehacer());
assert.deepStrictEqual(hist(), ['A', 'B']);
assert.strictEqual(ed.rehacer(), false);
console.log('\nOK  casos adicionales: inexistente, intermedio, cola, vaciar todo y rehacer todo');
console.log('Todas las pruebas pasaron.');

if (process.argv.includes('--markdown')) {
  console.log('\n| Paso | Acción | Historial | Pila deshacer | Pila rehacer |\n|---|---|---|---|---|');
  filas.forEach((f) => console.log(`| ${f.n} | ${f.descripcion} | ${f.historial} | ${f.deshacer} | ${f.rehacer} |`));
}

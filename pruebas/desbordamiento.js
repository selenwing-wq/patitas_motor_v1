const assert = require('assert');
const ListaEnlazada = require('../src/estructuras/ListaEnlazada');

function crearLista(n) {
  const l = new ListaEnlazada();
  for (let i = 0; i < n; i++) {
    l.agregarAlFinal({ fecha: 'dd/mm', motivo: 'Atención ' + i, veterinario: 'Dra. Ríos', costo: 1000 });
  }
  return l;
}

function funciona(l, metodo) {
  try { l[metodo](); return true; } catch (e) { if (e instanceof RangeError) return false; throw e; }
}

const N = 100000;
const lista = crearLista(N);
console.log(`Node ${process.version}, lista de ${N} atenciones (tamaño real: ${lista.obtenerTamanio()})\n`);

// 1. Versión recursiva con 100.000 nodos
try {
  const r = lista.tamanioRecursivo();
  console.log('tamanioRecursivo() devolvió', r, '(no se desbordó en esta configuración)');
} catch (e) {
  assert.ok(e instanceof RangeError);
  console.log(`tamanioRecursivo() con ${N} nodos → ${e.name}: ${e.message}`);
}

// 2. Versión iterativa con 100.000 y con 1.000.000 nodos
let suma = 0; lista.recorrer((d) => { suma += d.costo; });
assert.strictEqual(suma, 100000 * 1000);
assert.strictEqual(lista.obtenerTamanio(), N);
const millon = crearLista(1000000);
let cuenta = 0; millon.recorrer(() => cuenta++);
assert.strictEqual(cuenta, 1000000);
console.log(`Versiones iterativas: OK con ${N} y con 1.000.000 nodos (memoria constante)`);

// 3. La lista sigue intacta después del error
assert.strictEqual(lista.obtenerTamanio(), N);
assert.strictEqual(lista.cola.siguiente, null);

// 4. Límite aproximado de profundidad en esta máquina (búsqueda binaria)
let bajo = 100, alto = N; // bajo funciona, alto no
assert.ok(funciona(crearLista(bajo), 'tamanioRecursivo'));
while (alto - bajo > 100) {
  const medio = Math.floor((bajo + alto) / 2);
  if (funciona(crearLista(medio), 'tamanioRecursivo')) bajo = medio; else alto = medio;
}
console.log(`Límite aproximado de tamanioRecursivo() aquí: entre ${bajo} y ${alto} nodos`);
console.log('(el valor exacto depende de la versión de Node y del tamaño de cada marco de la pila)');

// 5. Las otras recursivas fallan igual
for (const m of ['costoTotalRecursivo', 'buscarRecursivo', 'imprimirAlReves']) {
  const l = crearLista(N);
  let fallo = false;
  try { m === 'buscarRecursivo' ? l.buscarRecursivo(() => false) : m === 'imprimirAlReves' ? l.imprimirAlReves(() => {}) : l[m](); }
  catch (e) { fallo = e instanceof RangeError; }
  console.log(`${m}() con ${N} nodos: ${fallo ? 'RangeError' : 'sin error'}`);
}
console.log('\nPrueba terminada.');

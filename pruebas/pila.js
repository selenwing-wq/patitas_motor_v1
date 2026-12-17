const assert = require('assert');
const Pila = require('../src/estructuras/Pila');

const p = new Pila();
assert.strictEqual(p.desapilar(), null);
assert.strictEqual(p.verTope(), null);
assert.ok(p.estaVacia());
[1, 2, 3].forEach((x) => p.apilar(x));
assert.strictEqual(p.tamanio(), 3);
assert.strictEqual(p.verTope(), 3);
assert.strictEqual(p.tamanio(), 3, 'verTope no saca');
assert.deepStrictEqual([p.desapilar(), p.desapilar(), p.desapilar()], [3, 2, 1]); // LIFO
assert.ok(p.estaVacia());
assert.strictEqual(p.desapilar(), null);
assert.strictEqual(p.tope, null);
p.apilar(9); p.vaciar();
assert.ok(p.estaVacia() && p.tamanio() === 0);
console.log('OK  Pila: LIFO, vacía sin errores, vaciar');

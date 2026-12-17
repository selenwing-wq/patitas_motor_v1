const assert = require('assert');
const Cola = require('../src/estructuras/Cola');

function verificar(cola, esperadoTamanio, etiqueta) {
  assert.strictEqual(cola.tamanio(), esperadoTamanio, `${etiqueta}: tamanio`);
  assert.strictEqual(cola.estaVacia(), esperadoTamanio === 0, `${etiqueta}: estaVacia`);
  let real = 0, ultimo = null, a = cola.frente;
  while (a !== null) { real++; ultimo = a; a = a.siguiente; }
  assert.strictEqual(real, esperadoTamanio, `${etiqueta}: nodos reales`);
  assert.strictEqual(cola.final, ultimo, `${etiqueta}: final`);
  if (esperadoTamanio === 0) {
    assert.strictEqual(cola.frente, null);
    assert.strictEqual(cola.final, null);
  }
  console.log(`OK  ${etiqueta} (tamaño ${esperadoTamanio})`);
}

const turno = (mascota, tutor, horaLlegada, motivo) => ({ mascota, tutor, horaLlegada, motivo });
const turnos = [
  turno('Lola', 'Ana Gómez', '08:00', 'Control de peso'),
  turno('Toby', 'Carlos Ruiz', '08:10', 'Vacunación'),
  turno('Mía', 'Sofía Mejía', '08:15', 'Control posquirúrgico'),
  turno('Rocky', 'Pedro Díaz', '08:25', 'Revisión de piel'),
  turno('Nina', 'Laura Vélez', '08:30', 'Desparasitación'),
];

const c = new Cola();

// Cola vacía
assert.strictEqual(c.desencolar(), null);
assert.strictEqual(c.verFrente(), null);
verificar(c, 0, 'desencolar en vacía devuelve null');

// Encolar cinco turnos
turnos.forEach((t, i) => {
  c.encolar(t);
  verificar(c, i + 1, `encolar ${t.mascota}`);
  assert.strictEqual(c.verFrente(), turnos[0], 'el frente sigue siendo el primero');
  assert.strictEqual(c.final.dato, t, 'el final es el último encolado');
});

// verFrente no saca
assert.strictEqual(c.verFrente().mascota, 'Lola');
verificar(c, 5, 'verFrente no modifica');

// Salen en orden de llegada
const orden = [];
while (!c.estaVacia()) {
  orden.push(c.desencolar().mascota);
  verificar(c, 5 - orden.length, `desencolar → ${orden[orden.length - 1]}`);
}
assert.deepStrictEqual(orden, ['Lola', 'Toby', 'Mía', 'Rocky', 'Nina']);

// Vacía otra vez, y reutilizable
assert.strictEqual(c.desencolar(), null);
verificar(c, 0, 'desencolar tras vaciar');
c.encolar(turnos[0]);
verificar(c, 1, 'reutilizar tras vaciar');
assert.strictEqual(c.frente, c.final);

console.log('\nOrden de salida:', orden.join(' → '));
console.log('Todas las pruebas pasaron.');

const assert = require('assert');
const { catalogo, contarServicios, listarCatalogo, profundidad } = require('../src/dominio/catalogo');

const sub = (nombre) => catalogo.subcategorias.find((c) => c.nombre === nombre);

// --- Catálogo original ---
assert.strictEqual(contarServicios(catalogo), 9);
assert.strictEqual(contarServicios(sub('Consultas')), 4);
assert.strictEqual(contarServicios(sub('Cirugías')), 3);
assert.strictEqual(contarServicios(sub('Vacunas')), 2);
assert.strictEqual(profundidad(catalogo), 3);
assert.strictEqual(profundidad(sub('Consultas')), 2);
assert.strictEqual(profundidad(sub('Cirugías')), 2);
assert.strictEqual(profundidad(sub('Vacunas')), 1);
console.log('OK  original: 9 servicios y 3 niveles');

// Categoría vacía y hoja
const vacia = { nombre: 'Vacía', servicios: [], subcategorias: [] };
assert.strictEqual(contarServicios(vacia), 0);
assert.strictEqual(profundidad(vacia), 1);
console.log('OK  categoría vacía: 0 servicios, 1 nivel');

// --- Listado con sangría ---
const lineas = [];
listarCatalogo(catalogo, 0, (l) => lineas.push(l));
assert.deepStrictEqual(lineas, [
  'Patitas',
  '  Consultas',
  '    Consulta general - $60.000',
  '    Consulta a domicilio - $90.000',
  '    Especializada',
  '      Dermatología - $110.000',
  '      Cardiología - $130.000',
  '  Cirugías',
  '    Esterilización',
  '      Gata - $280.000',
  '      Perra - $350.000',
  '    Limpieza dental',
  '      Con anestesia - $150.000',
  '  Vacunas',
  '    Rabia - $45.000',
  '    Triple felina - $85.000',
]);
console.log('OK  listado con la jerarquía y la sangría correctas');

// --- Agregar una subcategoría nueva sin cambiar el código de las funciones ---
const ampliado = structuredClone(catalogo); // copia: el catálogo original no se toca
const especializada = ampliado.subcategorias[0].subcategorias[0];
especializada.subcategorias.push({
  nombre: 'Oftalmología', // ejemplo para la prueba; el precio es ilustrativo
  servicios: [{ nombre: 'Examen de la vista', precio: 120000 }],
  subcategorias: [],
});
assert.strictEqual(contarServicios(ampliado), 10);
assert.strictEqual(profundidad(ampliado), 4);
assert.strictEqual(contarServicios(especializada), 3);
const lineas2 = [];
listarCatalogo(ampliado, 0, (l) => lineas2.push(l));
assert.strictEqual(lineas2.length, lineas.length + 2);
assert.ok(lineas2.includes('      Oftalmología'));
assert.ok(lineas2.includes('        Examen de la vista - $120.000'));
console.log('OK  con Oftalmología: 10 servicios y 4 niveles, listado actualizado');

// El original no cambió
assert.strictEqual(contarServicios(catalogo), 9);
assert.strictEqual(profundidad(catalogo), 3);
console.log('OK  el catálogo original sigue igual');

console.log('\nTodas las pruebas pasaron.');

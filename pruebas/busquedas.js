const assert = require('assert');
const {
  catalogo, buscarServicio, rutaDeServicio, sumarPrecios, precioPaquete, serviciosEnRango,
} = require('../src/dominio/catalogo');

const sub = (nombre) => catalogo.subcategorias.find((c) => c.nombre === nombre);
const vacia = { nombre: 'Vacía', servicios: [], subcategorias: [] };

// --- buscarServicio: nivel superior (Rabia), el más profundo (Dermatología) e inexistente ---
assert.deepStrictEqual(buscarServicio(catalogo, 'Rabia'), { nombre: 'Rabia', precio: 45000 });
assert.deepStrictEqual(buscarServicio(catalogo, 'Dermatología'), { nombre: 'Dermatología', precio: 110000 });
assert.deepStrictEqual(buscarServicio(catalogo, 'Gata'), { nombre: 'Gata', precio: 280000 });
assert.strictEqual(buscarServicio(catalogo, 'Peluquería'), null);
assert.strictEqual(buscarServicio(vacia, 'Gata'), null);
console.log('OK  buscarServicio: nivel superior, profundo, inexistente y categoría vacía');

// Retorno temprano: la rama hermana posterior no debe ni abrirse
let ramaVisitada = false;
const trampa = {
  nombre: 'Raíz', servicios: [],
  subcategorias: [
    { nombre: 'A', servicios: [{ nombre: 'Buscado', precio: 1 }], subcategorias: [] },
    { nombre: 'B', get servicios() { ramaVisitada = true; return []; }, subcategorias: [] },
  ],
};
assert.strictEqual(buscarServicio(trampa, 'Buscado').precio, 1);
assert.strictEqual(ramaVisitada, false, 'siguió buscando después de encontrar');
buscarServicio(trampa, 'No existe');
assert.strictEqual(ramaVisitada, true, 'si no existe, sí debe recorrer todo');
console.log('OK  buscarServicio se detiene al encontrar el servicio');

// --- rutaDeServicio ---
assert.deepStrictEqual(rutaDeServicio(catalogo, 'Gata'), ['Patitas', 'Cirugías', 'Esterilización', 'Gata']);
assert.deepStrictEqual(rutaDeServicio(catalogo, 'Rabia'), ['Patitas', 'Vacunas', 'Rabia']);
assert.deepStrictEqual(rutaDeServicio(catalogo, 'Dermatología'), ['Patitas', 'Consultas', 'Especializada', 'Dermatología']);
assert.strictEqual(rutaDeServicio(catalogo, 'Peluquería'), null);
assert.strictEqual(rutaDeServicio(vacia, 'Gata'), null);
assert.deepStrictEqual(rutaDeServicio(sub('Cirugías'), 'Gata'), ['Cirugías', 'Esterilización', 'Gata']);
console.log('OK  rutaDeServicio: rutas completas y null');

// --- precioPaquete ---
assert.strictEqual(sumarPrecios(sub('Cirugías')), 780000);
assert.strictEqual(precioPaquete(sub('Cirugías')), 702000);
assert.strictEqual(precioPaquete(sub('Vacunas')), 117000);
assert.strictEqual(precioPaquete(sub('Consultas').subcategorias[0]), 216000); // Especializada
assert.strictEqual(precioPaquete(catalogo), 1170000);
assert.strictEqual(precioPaquete(vacia), 0);
console.log('OK  precioPaquete: Cirugías $780.000 → $702.000 con 10 % de descuento');

// --- El error común: descuento en cada llamada recursiva (solo para demostrarlo) ---
function paqueteIncorrecto(categoria) {
  let total = 0;
  for (const s of categoria.servicios) total += s.precio;
  for (const sub of categoria.subcategorias) total += paqueteIncorrecto(sub);
  return total * 0.9; // ← descuento repetido en cada nivel
}
assert.strictEqual(Math.round(paqueteIncorrecto(sub('Cirugías'))), 631800);
assert.strictEqual(Math.round(paqueteIncorrecto(catalogo)), 970380);
assert.notStrictEqual(Math.round(paqueteIncorrecto(sub('Cirugías'))), precioPaquete(sub('Cirugías')));
console.log('OK  versión incorrecta: Cirugías da $631.800 (no $702.000) y Patitas $970.380 (no $1.170.000)');

// --- serviciosEnRango ---
const nombres = (lista) => lista.map((s) => s.nombre);
assert.deepStrictEqual(
  nombres(serviciosEnRango(catalogo, 80000, 150000)),
  ['Consulta a domicilio', 'Dermatología', 'Cardiología', 'Con anestesia', 'Triple felina']
);
assert.deepStrictEqual(nombres(serviciosEnRango(catalogo, 45000, 45000)), ['Rabia']); // límites incluidos
assert.deepStrictEqual(serviciosEnRango(catalogo, 1000000, 2000000), []);
assert.deepStrictEqual(serviciosEnRango(catalogo, 150000, 80000), []); // rango invertido
assert.deepStrictEqual(serviciosEnRango(vacia, 0, 999999), []);
console.log('OK  serviciosEnRango(80.000–150.000): los cinco servicios correctos');

console.log('\nTodas las pruebas pasaron.');

// Pruebas finales de Patitas v1.0: node pruebas/todo.js
// Para cada estructura: al menos un caso normal y un caso borde. Termina con código 1 si algo falla.
const assert = require('assert');
const Nodo = require('../src/estructuras/Nodo');
const ListaEnlazada = require('../src/estructuras/ListaEnlazada');
const Cola = require('../src/estructuras/Cola');
const Pila = require('../src/estructuras/Pila');
const RegistroClinico = require('../src/dominio/RegistroClinico');
const Recepcion = require('../src/dominio/Recepcion');
const Editor = require('../src/dominio/Editor');
const { cargarDatos } = require('../src/dominio/datos');
const { simular, simularMananaCompleta, llamarConSeguridad, promedioEspera, LLEGADAS } = require('../src/dominio/simulacion');
const { catalogo, contarServicios, profundidad, buscarServicio, rutaDeServicio, precioPaquete, serviciosEnRango } =
  require('../src/dominio/catalogo');

let ok = 0, fallas = 0;
function prueba(nombre, fn) {
  try { fn(); ok++; console.log(`OK     ${nombre}`); }
  catch (e) { fallas++; console.log(`FALLA  ${nombre}\n         → ${e.message.split('\n')[0]}`); }
}
const seccion = (t) => console.log(`\n${t}`);
const es = (x) => (d) => d === x;
const lista = (...xs) => { const l = new ListaEnlazada(); xs.forEach((x) => l.agregarAlFinal(x)); return l; };

// ------------------------------------------------------------------
seccion('Nodo');
prueba('Nodo: guarda el dato y empieza sin siguiente (normal)', () => {
  const n = new Nodo({ motivo: 'Vacuna' });
  assert.strictEqual(n.dato.motivo, 'Vacuna');
  assert.strictEqual(n.siguiente, null);
});
prueba('Nodo: dos nodos enlazados a mano se recorren (borde: el último apunta a null)', () => {
  const a = new Nodo(1), b = new Nodo(2); a.siguiente = b;
  assert.strictEqual(a.siguiente.dato, 2);
  assert.strictEqual(b.siguiente, null);
});

seccion('ListaEnlazada');
prueba('ListaEnlazada: agregar al final y al inicio mantiene el orden (normal)', () => {
  const l = lista('B', 'C'); l.agregarAlInicio('A');
  assert.deepStrictEqual(l.aArreglo(), ['A', 'B', 'C']);
  assert.strictEqual(l.obtenerTamanio(), 3);
  assert.strictEqual(l.cola.dato, 'C');
});
prueba('ListaEnlazada: el primer elemento es cabeza y cola a la vez (borde: lista vacía)', () => {
  const l = new ListaEnlazada();
  assert.ok(l.estaVacia());
  l.agregarAlFinal('A');
  assert.strictEqual(l.cabeza, l.cola);
});
prueba('ListaEnlazada: insertar en medio y buscar (normal)', () => {
  const l = lista('A', 'C'); l.insertarDespuesDe(es('A'), 'B');
  assert.deepStrictEqual(l.aArreglo(), ['A', 'B', 'C']);
  assert.strictEqual(l.buscar(es('C')), 'C');
});
prueba('ListaEnlazada: eliminar la cola actualiza la cola (borde)', () => {
  const l = lista('A', 'B', 'C');
  assert.strictEqual(l.eliminar(es('C')), 'C');
  assert.strictEqual(l.cola.dato, 'B');
  assert.strictEqual(l.cola.siguiente, null);
  assert.strictEqual(l.obtenerTamanio(), 2);
});
prueba('ListaEnlazada: eliminar el único nodo la deja vacía (borde)', () => {
  const l = lista('A');
  assert.strictEqual(l.eliminar(es('A')), 'A');
  assert.ok(l.estaVacia() && l.cabeza === null && l.cola === null);
});
prueba('ListaEnlazada: eliminar algo inexistente o en lista vacía devuelve null (borde)', () => {
  const l = lista('A');
  assert.strictEqual(l.eliminar(es('Z')), null);
  assert.strictEqual(new ListaEnlazada().eliminar(es('A')), null);
  assert.deepStrictEqual(l.aArreglo(), ['A']);
});
prueba('ListaEnlazada: versiones recursivas igual que las iterativas (normal)', () => {
  const l = lista({ costo: 10 }, { costo: 20 }, { costo: 30 });
  assert.strictEqual(l.tamanioRecursivo(), 3);
  assert.strictEqual(l.costoTotalRecursivo(), 60);
  const salida = []; l.imprimirAlReves((d) => salida.push(d.costo));
  assert.deepStrictEqual(salida, [30, 20, 10]);
});
prueba('ListaEnlazada: 100.000 nodos desbordan la pila recursiva, la iterativa no (borde)', () => {
  const l = new ListaEnlazada();
  for (let i = 0; i < 100000; i++) l.agregarAlFinal({ costo: 1 });
  assert.throws(() => l.tamanioRecursivo(), RangeError);
  let n = 0; l.recorrer(() => n++);
  assert.strictEqual(n, 100000);
});

seccion('Cola');
prueba('Cola: sale en el orden de llegada (normal)', () => {
  const c = new Cola(); ['A', 'B', 'C'].forEach((x) => c.encolar(x));
  assert.strictEqual(c.verFrente(), 'A');
  assert.deepStrictEqual([c.desencolar(), c.desencolar(), c.desencolar()], ['A', 'B', 'C']);
});
prueba('Cola: desencolar en cola vacía devuelve null y deja frente y final en null (borde)', () => {
  const c = new Cola();
  assert.strictEqual(c.desencolar(), null);
  c.encolar('A'); c.desencolar();
  assert.ok(c.estaVacia() && c.frente === null && c.final === null && c.tamanio() === 0);
  c.encolar('B');
  assert.strictEqual(c.verFrente(), 'B');
});

seccion('Pila');
prueba('Pila: sale en orden inverso, LIFO (normal)', () => {
  const p = new Pila(); [1, 2, 3].forEach((x) => p.apilar(x));
  assert.strictEqual(p.verTope(), 3);
  assert.deepStrictEqual([p.desapilar(), p.desapilar(), p.desapilar()], [3, 2, 1]);
});
prueba('Pila: desapilar en pila vacía devuelve null y vaciar la deja vacía (borde)', () => {
  const p = new Pila();
  assert.strictEqual(p.desapilar(), null);
  assert.strictEqual(p.verTope(), null);
  p.apilar(1); p.apilar(2); p.vaciar();
  assert.ok(p.estaVacia() && p.tamanio() === 0);
});

seccion('RegistroClinico');
prueba('RegistroClinico: un historial por mascota, en orden (normal)', () => {
  const r = cargarDatos();
  assert.deepStrictEqual(r.obtenerMascotas(), ['Lola', 'Toby', 'Mía']);
  assert.strictEqual(r.costoTotal('Lola'), 275000);
  assert.strictEqual(r.costoTotal('Toby'), 265000);
  assert.strictEqual(r.costoTotal('Mía'), 280000);
  assert.strictEqual(r.buscarVacunacion('Lola').fecha, '02/02');
});
prueba('RegistroClinico: mascota sin vacunación o inexistente no falla (borde)', () => {
  const r = cargarDatos();
  assert.strictEqual(r.buscarVacunacion('Mía'), null);
  assert.strictEqual(r.obtenerHistorial('Fantasma'), null);
  assert.strictEqual(r.costoTotal('Fantasma'), 0);
});

seccion('Recepcion');
prueba('Recepcion: urgencias antes que generales, FIFO en cada tipo (normal)', () => {
  const r = new Recepcion();
  r.registrarLlegada({ mascota: 'G1', tipo: 'General' });
  r.registrarLlegada({ mascota: 'U1', tipo: 'Urgencia' });
  r.registrarLlegada({ mascota: 'G2', tipo: 'General' });
  r.registrarLlegada({ mascota: 'U2', tipo: 'Urgencia' });
  const orden = []; while (r.hayEspera()) orden.push(r.llamarSiguiente().mascota);
  assert.deepStrictEqual(orden, ['U1', 'U2', 'G1', 'G2']);
});
prueba('Recepcion: llamar con la sala vacía avisa y devuelve null (borde)', () => {
  const msgs = [];
  assert.strictEqual(llamarConSeguridad(new Recepcion(), (m) => msgs.push(m)), null);
  assert.strictEqual(msgs.length, 1);
});
prueba('Simulación: orden y esperas de la mañana del sábado (normal)', () => {
  const res = simular(LLEGADAS);
  assert.deepStrictEqual(res.map((a) => a.mascota), ['Toby', 'Luna', 'Kira', 'Rocky', 'Max', 'Simón', 'Nala']);
  assert.deepStrictEqual(res.map((a) => a.espera), [0, 10, 15, 0, 75, 80, 80]);
  assert.strictEqual(promedioEspera(res, 'General'), 58.75);
});
prueba('Simulación: el consultorio espera si nadie ha llegado (borde)', () => {
  const res = simular([{ mascota: 'A', tipo: 'General', horaLlegada: 0 }, { mascota: 'B', tipo: 'General', horaLlegada: 100 }]);
  assert.deepStrictEqual(res.map((a) => [a.inicio, a.espera]), [[0, 0], [100, 0]]);
});

seccion('Editor (deshacer y rehacer)');
prueba('Editor: agregar, eliminar, deshacer y rehacer (normal)', () => {
  const r = new RegistroClinico(), e = new Editor(r);
  const A = { m: 'A' }, B = { m: 'B' };
  e.agregar('Lola', A); e.agregar('Lola', B);
  e.eliminar('Lola', (d) => d === A);
  assert.deepStrictEqual(r.obtenerHistorial('Lola').aArreglo(), [B]);
  e.deshacer(); // A vuelve a su lugar, al inicio
  assert.deepStrictEqual(r.obtenerHistorial('Lola').aArreglo(), [A, B]);
  e.rehacer();
  assert.deepStrictEqual(r.obtenerHistorial('Lola').aArreglo(), [B]);
});
prueba('Editor: una acción nueva vacía rehacer y las pilas vacías no fallan (borde)', () => {
  const r = new RegistroClinico(), e = new Editor(r);
  assert.strictEqual(e.deshacer(), false);
  assert.strictEqual(e.rehacer(), false);
  e.agregar('Lola', 'A'); e.agregar('Lola', 'B'); e.deshacer();
  assert.strictEqual(e.paraRehacer.tamanio(), 1);
  e.agregar('Lola', 'C');
  assert.ok(e.paraRehacer.estaVacia());
  assert.strictEqual(e.rehacer(), false);
  assert.deepStrictEqual(r.obtenerHistorial('Lola').aArreglo(), ['A', 'C']);
});
prueba('Mañana completa: las siete atenciones quedan en su mascota tras corregir el error (normal)', () => {
  const { registro, editor } = simularMananaCompleta({ silencioso: true });
  const motivos = (m) => registro.obtenerHistorial(m).aArreglo().map((d) => d.motivo);
  assert.deepStrictEqual(motivos('Luna'), ['Intoxicación']);
  assert.deepStrictEqual(motivos('Kira'), ['Herida en pata']);
  assert.strictEqual(registro.obtenerHistorial('Toby').obtenerTamanio(), 4);
  assert.strictEqual(editor.paraDeshacer.tamanio(), 7);
});

seccion('Catálogo (recursión)');
prueba('Catálogo: contar, profundidad, ruta y paquete (normal)', () => {
  assert.strictEqual(contarServicios(catalogo), 9);
  assert.strictEqual(profundidad(catalogo), 3);
  assert.deepStrictEqual(rutaDeServicio(catalogo, 'Gata'), ['Patitas', 'Cirugías', 'Esterilización', 'Gata']);
  assert.strictEqual(buscarServicio(catalogo, 'Rabia').precio, 45000);
  const cirugias = catalogo.subcategorias.find((c) => c.nombre === 'Cirugías');
  assert.strictEqual(precioPaquete(cirugias), 702000);
});
prueba('Catálogo: servicios en rango (normal)', () => {
  assert.strictEqual(serviciosEnRango(catalogo, 80000, 150000).length, 5);
});
prueba('Catálogo: servicio inexistente y categoría vacía (borde)', () => {
  const vacia = { nombre: 'V', servicios: [], subcategorias: [] };
  assert.strictEqual(buscarServicio(catalogo, 'Peluquería'), null);
  assert.strictEqual(rutaDeServicio(catalogo, 'Peluquería'), null);
  assert.strictEqual(contarServicios(vacia), 0);
  assert.strictEqual(profundidad(vacia), 1);
  assert.strictEqual(precioPaquete(vacia), 0);
  assert.deepStrictEqual(serviciosEnRango(vacia, 0, 1e9), []);
});
prueba('Catálogo: una subcategoría nueva se cuenta sin cambiar el código (borde)', () => {
  const c = structuredClone(catalogo);
  c.subcategorias[0].subcategorias[0].subcategorias.push(
    { nombre: 'Oftalmología', servicios: [{ nombre: 'Examen', precio: 1 }], subcategorias: [] });
  assert.strictEqual(contarServicios(c), 10);
  assert.strictEqual(profundidad(c), 4);
  assert.strictEqual(contarServicios(catalogo), 9);
});

// ------------------------------------------------------------------
console.log(`\n${ok} pruebas OK, ${fallas} con FALLA`);
console.log(fallas === 0 ? 'RESULTADO: TODO OK' : 'RESULTADO: HAY FALLAS');
process.exit(fallas === 0 ? 0 : 1);

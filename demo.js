// Demostración de Patitas v1.0: node demo.js
const { catalogo, contarServicios, listarCatalogo, profundidad, buscarServicio, rutaDeServicio,
  precioPaquete, serviciosEnRango } = require('./src/dominio/catalogo');
const { simularMananaCompleta, imprimirReporte } = require('./src/dominio/simulacion');
const RegistroClinico = require('./src/dominio/RegistroClinico');
const Editor = require('./src/dominio/Editor');

const pesos = (n) => '$' + n.toLocaleString('es-CO');
const titulo = (n, texto) => console.log(`\n${'='.repeat(66)}\n${n}. ${texto}\n${'='.repeat(66)}`);

console.log('PATITAS v1.0 · Motor de historiales, recepción y catálogo');

// ---------------------------------------------------------------- 1
titulo(1, 'Catálogo de servicios (recursión sobre categorías anidadas)');
listarCatalogo(catalogo);
console.log(`\nServicios en total: ${contarServicios(catalogo)} · Niveles de profundidad: ${profundidad(catalogo)}`);

// ---------------------------------------------------------------- 2
titulo(2, 'Simulación de la mañana: urgencias primero (colas FIFO)');
console.log('Cada atención dura 20 minutos y hay un solo consultorio.\n');
console.log('Registro de atenciones al terminar cada una:');
const { atenciones, registro, editor } = simularMananaCompleta();
console.log('\n--- Reporte de atención ---');
imprimirReporte(atenciones);

// ---------------------------------------------------------------- 3
titulo(3, 'Corrección con deshacer y rehacer (dos pilas)');
const tam = (m) => registro.obtenerHistorial(m).obtenerTamanio();
console.log(`Al terminar la mañana: ${editor.paraDeshacer.tamanio()} acciones para deshacer y ${editor.paraRehacer.tamanio()} para rehacer.`);
console.log('(El error de Kira en el historial de Luna ya se corrigió con deshacer, en la sección 2.)\n');

const errada = { fecha: 'sáb 09:00', motivo: 'Dificultad para respirar', tipo: 'Urgencia', esperaMin: 0 };
editor.agregar('Max', errada);
console.log(`1. La recepcionista registra por error la atención de Rocky en Max → Max tiene ${tam('Max')} atenciones`);
editor.deshacer();
console.log(`2. deshacer()  → Max tiene ${tam('Max')}; la acción queda en rehacer (${editor.paraRehacer.tamanio()} pendiente)`);
editor.rehacer();
console.log(`3. rehacer()   → Max vuelve a tener ${tam('Max')} (había deshecho de más)`);
editor.deshacer();
console.log(`4. deshacer()  → Max tiene ${tam('Max')}, la correcta`);

const nuevo = new Editor(new RegistroClinico());
console.log(`\nCon las pilas vacías no hay errores: deshacer() → ${nuevo.deshacer()}, rehacer() → ${nuevo.rehacer()}`);

// ---------------------------------------------------------------- 4
titulo(4, 'Historiales finales (listas enlazadas)');
for (const mascota of registro.obtenerMascotas()) {
  const h = registro.obtenerHistorial(mascota);
  console.log(`\n${mascota} · ${h.obtenerTamanio()} ${h.obtenerTamanio() === 1 ? 'atención' : 'atenciones'}`);
  h.recorrer((d) => console.log(`  ${d.fecha} | ${d.motivo}` + (d.costo !== undefined ? ` | ${pesos(d.costo)}` : '')));
}
console.log('\nToby, de la atención más reciente a la más antigua (recursión sobre la lista):');
registro.obtenerHistorial('Toby').imprimirAlReves((d) => console.log(`  ${d.fecha} | ${d.motivo}`));

// ---------------------------------------------------------------- 5
titulo(5, 'Búsqueda de un servicio: ruta, precio y paquete');
const servicio = buscarServicio(catalogo, 'Gata');
const ruta = rutaDeServicio(catalogo, 'Gata');
console.log(`Servicio "Gata": ${pesos(servicio.precio)}`);
console.log(`Ruta: ${ruta.join(' › ')}`);

const cirugias = catalogo.subcategorias.find((c) => c.nombre === 'Cirugías');
console.log(`\nPaquete completo de Cirugías (10 % de descuento sobre el total): ${pesos(precioPaquete(cirugias))}`);
console.log(`Paquete completo de todo el catálogo: ${pesos(precioPaquete(catalogo))}`);

console.log('\nServicios entre $80.000 y $150.000:');
serviciosEnRango(catalogo, 80000, 150000).forEach((s) => console.log(`  ${s.nombre} - ${pesos(s.precio)}`));

console.log(`\nBuscar "Peluquería": ${rutaDeServicio(catalogo, 'Peluquería') === null ? 'no existe en el catálogo' : 'encontrado'}`);
console.log('\nFin de la demostración.');

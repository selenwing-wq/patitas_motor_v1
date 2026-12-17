const { cargarDatos } = require('./datos');

const pesos = (n) => '$' + n.toLocaleString('es-CO');
const registro = cargarDatos();

console.log('=== Patitas: reporte de historiales ===');
for (const mascota of registro.obtenerMascotas()) {
  const historial = registro.obtenerHistorial(mascota);
  console.log(`\n${mascota}`);
  historial.recorrer((a) => {
    console.log(`  ${a.fecha} | ${a.motivo} | ${a.veterinario} | ${pesos(a.costo)}`);
  });
  console.log(`  Atenciones: ${historial.obtenerTamanio()}`);
  console.log(`  Costo total: ${pesos(registro.costoTotal(mascota))}`);
  const vac = registro.buscarVacunacion(mascota);
  console.log(`  Última vacunación: ${vac ? vac.fecha : 'sin registro'}`);
}

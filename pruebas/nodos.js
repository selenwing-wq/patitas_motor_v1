const Nodo = require('../src/estructuras/Nodo');

const formatoPesos = (n) => '$' + n.toLocaleString('es-CO');

// Atenciones de Lola, gata de 4 años
const vacunacion = { fecha: '02/02', motivo: 'Vacunación',     veterinario: 'Dra. Ríos',  costo: 85000 };
const control    = { fecha: '15/03', motivo: 'Control de peso', veterinario: 'Dr. Gómez',  costo: 40000 };
const limpieza   = { fecha: '20/05', motivo: 'Limpieza dental', veterinario: 'Dra. Ríos',  costo: 150000 };

// Un nodo por atención
const nodo1 = new Nodo(vacunacion);
const nodo2 = new Nodo(control);
const nodo3 = new Nodo(limpieza);

// Enlace manual en orden cronológico: nodo1 -> nodo2 -> nodo3 -> null
nodo1.siguiente = nodo2;
nodo2.siguiente = nodo3;
const cabeza = nodo1;

// Recorrido 1: imprimir cada atención
function imprimirHistorial(inicio) {
  let actual = inicio;
  while (actual !== null) {
    const a = actual.dato;
    console.log(`${a.fecha} | ${a.motivo} | ${a.veterinario} | ${formatoPesos(a.costo)}`);
    actual = actual.siguiente;
  }
}

// Recorrido 2: costo total
function costoTotal(inicio) {
  let total = 0;
  let actual = inicio;
  while (actual !== null) {
    total += actual.dato.costo;
    actual = actual.siguiente;
  }
  return total;
}

console.log('=== Historial clínico de Lola ===');
imprimirHistorial(cabeza);
console.log('Costo total:', formatoPesos(costoTotal(cabeza)));

// Experimento: "perder" un enlace a propósito
console.log('\n=== Enlace perdido: cabeza.siguiente = null ===');
cabeza.siguiente = null;
imprimirHistorial(cabeza);
console.log('Costo total:', formatoPesos(costoTotal(cabeza)));

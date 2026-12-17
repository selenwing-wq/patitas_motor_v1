const Cola = require('../src/estructuras/Cola');

const N = 100000;
const turno = (i) => ({ mascota: 'M' + i, tutor: 'T' + i, horaLlegada: '08:00', motivo: 'Control' });

function medir(nombre, fn) {
  const t0 = process.hrtime.bigint();
  fn();
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  console.log(`${nombre}: ${ms.toFixed(2)} ms`);
  return ms;
}

console.log(`Node ${process.version}, ${N} turnos\n`);
for (let ronda = 1; ronda <= 3; ronda++) {
  console.log(`-- Ronda ${ronda}`);
  const cola = new Cola();
  medir('Cola (nodos)  encolar   ', () => { for (let i = 0; i < N; i++) cola.encolar(turno(i)); });
  medir('Cola (nodos)  desencolar', () => { while (!cola.estaVacia()) cola.desencolar(); });
  const arr = [];
  medir('Arreglo push  encolar   ', () => { for (let i = 0; i < N; i++) arr.push(turno(i)); });
  medir('Arreglo shift desencolar', () => { while (arr.length > 0) arr.shift(); });
}

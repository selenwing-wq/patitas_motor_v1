const Cola = require('../estructuras/Cola');

// Recepción con dos colas: urgencias (prioridad) y generales.
// Dentro de cada cola se respeta el orden de llegada (FIFO).
class Recepcion {
  constructor() {
    this.urgencias = new Cola();
    this.generales = new Cola();
  }

  // turno: { mascota, tipo: 'Urgencia' | 'General', horaLlegada, motivo, ... }
  registrarLlegada(turno) {
    if (turno.tipo === 'Urgencia') this.urgencias.encolar(turno);
    else this.generales.encolar(turno);
  }

  // Urgencias primero; si no hay, la primera consulta general; si no hay nadie, null.
  llamarSiguiente() {
    if (!this.urgencias.estaVacia()) return this.urgencias.desencolar();
    return this.generales.desencolar();
  }

  hayEspera() {
    return !this.urgencias.estaVacia() || !this.generales.estaVacia();
  }

  cuantosEsperan() {
    return this.urgencias.tamanio() + this.generales.tamanio();
  }
}

module.exports = Recepcion;

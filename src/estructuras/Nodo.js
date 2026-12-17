// Nodo: la pieza mínima de una lista enlazada.
// Guarda una atención clínica (dato) y la referencia al nodo que sigue (siguiente).
class Nodo {
  constructor(dato) {
    this.dato = dato;      // { fecha, motivo, veterinario, costo }
    this.siguiente = null; // null = no hay más nodos después de este
  }
}

module.exports = Nodo;

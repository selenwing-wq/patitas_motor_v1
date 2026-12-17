const ListaEnlazada = require('../estructuras/ListaEnlazada');

// Guarda un historial (ListaEnlazada) por mascota, indexado por nombre en un Map.
class RegistroClinico {
  constructor() {
    this.historiales = new Map();
  }

  // Crea el historial si no existe y agrega la atención al final (O(1)).
  registrarAtencion(mascota, atencion) {
    if (!this.historiales.has(mascota)) {
      this.historiales.set(mascota, new ListaEnlazada());
    }
    this.historiales.get(mascota).agregarAlFinal(atencion);
  }

  obtenerHistorial(mascota) {
    return this.historiales.get(mascota) || null;
  }

  obtenerMascotas() {
    return [...this.historiales.keys()];
  }

  // Suma el costo recorriendo la lista (O(n)).
  costoTotal(mascota) {
    const h = this.obtenerHistorial(mascota);
    let total = 0;
    if (h) h.recorrer((a) => { total += a.costo; });
    return total;
  }

  // Primera atención de vacunación según el orden de la lista (usa buscar).
  buscarVacunacion(mascota) {
    const h = this.obtenerHistorial(mascota);
    if (!h) return null;
    return h.buscar((a) => a.motivo.toLowerCase().includes('vacunación'));
  }
}

module.exports = RegistroClinico;

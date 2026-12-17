const Pila = require('../estructuras/Pila');

// Envuelve a RegistroClinico y registra cada acción para poder deshacerla y rehacerla.
// Una acción es un objeto: { tipo, mascota, atencion, anterior }
//  - tipo 'agregar':  se añadió `atencion` al final. Revertir = quitarla.
//  - tipo 'eliminar': se quitó `atencion`, que iba justo después de `anterior`
//                     (null si era la primera). Revertir = volver a ponerla ahí.
// Las atenciones se identifican por referencia (===), no por contenido.
class Editor {
  constructor(registro) {
    this.registro = registro;
    this.paraDeshacer = new Pila();
    this.paraRehacer = new Pila();
  }

  agregar(mascota, atencion) {
    this._aplicarAgregar(mascota, atencion);
    this.paraDeshacer.apilar({ tipo: 'agregar', mascota, atencion, anterior: null });
    this.paraRehacer.vaciar(); // acción nueva: ya no se puede rehacer lo anterior
  }

  // Elimina la primera atención que cumple la condición. Devuelve el dato o null si no existe.
  eliminar(mascota, condicion) {
    const historial = this.registro.obtenerHistorial(mascota);
    if (!historial) return null;

    // Se recuerda quién iba antes para poder devolverla a su sitio.
    let previo = null, anterior = null, encontrada = null, hallada = false;
    historial.recorrer((d) => {
      if (hallada) return;
      if (condicion(d)) { encontrada = d; anterior = previo; hallada = true; }
      previo = d;
    });
    if (!hallada) return null; // nada cambia: no se registra acción

    this._aplicarEliminar(mascota, encontrada);
    this.paraDeshacer.apilar({ tipo: 'eliminar', mascota, atencion: encontrada, anterior });
    this.paraRehacer.vaciar();
    return encontrada;
  }

  // Devuelve true si deshizo algo, false si no había nada que deshacer.
  deshacer() {
    const accion = this.paraDeshacer.desapilar();
    if (accion === null) return false;
    if (accion.tipo === 'agregar') this._aplicarEliminar(accion.mascota, accion.atencion);
    else this._aplicarReinsertar(accion);
    this.paraRehacer.apilar(accion);
    return true;
  }

  // Devuelve true si rehízo algo, false si no había nada que rehacer.
  rehacer() {
    const accion = this.paraRehacer.desapilar();
    if (accion === null) return false;
    if (accion.tipo === 'agregar') this._aplicarAgregar(accion.mascota, accion.atencion);
    else this._aplicarEliminar(accion.mascota, accion.atencion);
    this.paraDeshacer.apilar(accion);
    return true;
  }

  // --- operaciones sobre el registro (no tocan las pilas) ---
  _aplicarAgregar(mascota, atencion) {
    this.registro.registrarAtencion(mascota, atencion);
  }

  _aplicarEliminar(mascota, atencion) {
    this.registro.obtenerHistorial(mascota).eliminar((d) => d === atencion);
  }

  _aplicarReinsertar({ mascota, atencion, anterior }) {
    const historial = this.registro.obtenerHistorial(mascota);
    if (anterior === null) historial.agregarAlInicio(atencion);
    else historial.insertarDespuesDe((d) => d === anterior, atencion);
  }
}

module.exports = Editor;

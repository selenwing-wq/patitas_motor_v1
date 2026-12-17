const Nodo = require('./Nodo');

// Lista enlazada simple con referencias a cabeza y cola.
class ListaEnlazada {
  constructor() {
    this.cabeza = null;
    this.cola = null;
    this.tamanio = 0;
  }

  // O(1): no recorre, solo usa la cola.
  agregarAlFinal(dato) {
    const nuevo = new Nodo(dato);
    if (this.cabeza === null) {
      this.cabeza = nuevo;
      this.cola = nuevo;
    } else {
      this.cola.siguiente = nuevo;
      this.cola = nuevo;
    }
    this.tamanio++;
  }

  // O(1): solo toca la cabeza.
  agregarAlInicio(dato) {
    const nuevo = new Nodo(dato);
    if (this.cabeza === null) {
      this.cabeza = nuevo;
      this.cola = nuevo;
    } else {
      nuevo.siguiente = this.cabeza;
      this.cabeza = nuevo;
    }
    this.tamanio++;
  }

  // O(n): visita cada nodo una vez.
  recorrer(callback) {
    let actual = this.cabeza;
    while (actual !== null) {
      callback(actual.dato);
      actual = actual.siguiente;
    }
  }

  // O(n)
  aArreglo() {
    const resultado = [];
    this.recorrer((dato) => resultado.push(dato));
    return resultado;
  }

  // O(n): devuelve el primer dato que cumple la condición, o null.
  buscar(condicion) {
    let actual = this.cabeza;
    while (actual !== null) {
      if (condicion(actual.dato)) return actual.dato;
      actual = actual.siguiente;
    }
    return null;
  }

  // O(n) para encontrar el nodo, O(1) para insertar.
  // Devuelve true si insertó, false si no encontró el nodo.
  insertarDespuesDe(condicion, dato) {
    let actual = this.cabeza;
    while (actual !== null && !condicion(actual.dato)) {
      actual = actual.siguiente;
    }
    if (actual === null) return false;

    const nuevo = new Nodo(dato);
    nuevo.siguiente = actual.siguiente; // primero enlazar el nuevo con lo que sigue
    actual.siguiente = nuevo;           // luego enlazar el anterior con el nuevo
    if (actual === this.cola) this.cola = nuevo;
    this.tamanio++;
    return true;
  }

  // O(n): elimina el primer nodo que cumple la condición y devuelve su dato, o null.
  eliminar(condicion) {
    let anterior = null;
    let actual = this.cabeza;
    while (actual !== null && !condicion(actual.dato)) {
      anterior = actual;
      actual = actual.siguiente;
    }
    if (actual === null) return null; // lista vacía o no existe

    if (anterior === null) {
      this.cabeza = actual.siguiente;   // eliminar la cabeza
    } else {
      anterior.siguiente = actual.siguiente; // intermedio o cola
    }
    if (actual === this.cola) this.cola = anterior; // si era la cola (null si quedó vacía)

    actual.siguiente = null;
    this.tamanio--;
    return actual.dato;
  }

  // ---------- MiniReto 11: versiones recursivas ----------
  // Una lista es "un nodo seguido de otra lista más pequeña". Caso base: nodo === null.
  // Cada llamada deja un marco en la pila de llamadas: tiempo O(n) y memoria O(n).

  // Cuenta los nodos. Combinación: 1 + tamaño del resto.
  tamanioRecursivo() {
    const contar = (nodo) => (nodo === null ? 0 : 1 + contar(nodo.siguiente));
    return contar(this.cabeza);
  }

  // Suma el costo de las atenciones (asume que cada dato tiene `costo`). Combinación: costo del nodo + costo del resto.
  costoTotalRecursivo() {
    const sumar = (nodo) => (nodo === null ? 0 : nodo.dato.costo + sumar(nodo.siguiente));
    return sumar(this.cabeza);
  }

  // Primer dato que cumple la condición, o null. Retorno temprano: si el nodo cumple, no se sigue.
  buscarRecursivo(condicion) {
    const buscar = (nodo) => {
      if (nodo === null) return null;
      if (condicion(nodo.dato)) return nodo.dato;
      return buscar(nodo.siguiente);
    };
    return buscar(this.cabeza);
  }

  // De la atención más reciente a la más antigua, sin arreglos ni pilas explícitas.
  // La clave: se llama primero a la recursión y se imprime DESPUÉS de que regresa.
  // El último nodo es el primero en imprimir porque su marco en la pila de llamadas es el primero en terminar.
  imprimirAlReves(salida = (d) => console.log(`${d.fecha} | ${d.motivo} | ${d.veterinario} | $${d.costo.toLocaleString('es-CO')}`)) {
    const imprimir = (nodo) => {
      if (nodo === null) return;
      imprimir(nodo.siguiente); // primero baja hasta el final...
      salida(nodo.dato);        // ...y al volver, imprime desde el último hacia el primero
    };
    imprimir(this.cabeza);
  }

  // O(1)
  estaVacia() {
    return this.cabeza === null;
  }

  // O(1)
  obtenerTamanio() {
    return this.tamanio;
  }
}

module.exports = ListaEnlazada;

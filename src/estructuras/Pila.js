const Nodo = require('./Nodo');

// Pila LIFO con nodos: se apila y se desapila siempre por el tope.
// Se eligió nodos (no arreglo) porque así todas las operaciones son O(1) en el peor caso
// (push/pop de un arreglo es O(1) solo amortizado) y vaciar() es O(1): basta con soltar el tope.
class Pila {
  constructor() {
    this.tope = null;
    this.cantidad = 0;
  }

  // O(1)
  apilar(dato) {
    const nuevo = new Nodo(dato);
    nuevo.siguiente = this.tope;
    this.tope = nuevo;
    this.cantidad++;
  }

  // O(1): devuelve null si la pila está vacía.
  desapilar() {
    if (this.tope === null) return null;
    const saliente = this.tope;
    this.tope = saliente.siguiente;
    saliente.siguiente = null;
    this.cantidad--;
    return saliente.dato;
  }

  // O(1)
  verTope() {
    return this.tope === null ? null : this.tope.dato;
  }

  // O(1)
  estaVacia() {
    return this.tope === null;
  }

  // O(1)
  tamanio() {
    return this.cantidad;
  }

  // O(1): descarta todos los nodos soltando la referencia al tope.
  vaciar() {
    this.tope = null;
    this.cantidad = 0;
  }

  // O(n): solo para depurar y para las trazas. Orden: fondo → tope.
  aArreglo() {
    const r = [];
    let a = this.tope;
    while (a !== null) { r.push(a.dato); a = a.siguiente; }
    return r.reverse();
  }
}

module.exports = Pila;

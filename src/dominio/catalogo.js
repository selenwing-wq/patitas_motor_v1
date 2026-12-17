// Catálogo de servicios de Patitas: categorías dentro de categorías.
// Cada categoría tiene: nombre, servicios [{ nombre, precio }] y subcategorias [categoría].
const catalogo = {
  nombre: 'Patitas',
  servicios: [],
  subcategorias: [
    {
      nombre: 'Consultas',
      servicios: [
        { nombre: 'Consulta general', precio: 60000 },
        { nombre: 'Consulta a domicilio', precio: 90000 },
      ],
      subcategorias: [
        {
          nombre: 'Especializada',
          servicios: [
            { nombre: 'Dermatología', precio: 110000 },
            { nombre: 'Cardiología', precio: 130000 },
          ],
          subcategorias: [],
        },
      ],
    },
    {
      nombre: 'Cirugías',
      servicios: [],
      subcategorias: [
        {
          nombre: 'Esterilización',
          servicios: [
            { nombre: 'Gata', precio: 280000 },
            { nombre: 'Perra', precio: 350000 },
          ],
          subcategorias: [],
        },
        {
          nombre: 'Limpieza dental',
          servicios: [{ nombre: 'Con anestesia', precio: 150000 }],
          subcategorias: [],
        },
      ],
    },
    {
      nombre: 'Vacunas',
      servicios: [
        { nombre: 'Rabia', precio: 45000 },
        { nombre: 'Triple felina', precio: 85000 },
      ],
      subcategorias: [],
    },
  ],
};

const pesos = (n) => '$' + n.toLocaleString('es-CO');

// Cuenta los servicios de la categoría y de todas sus subcategorías.
// Caso base (implícito): sin subcategorías, el ciclo no se ejecuta y devuelve solo sus servicios.
// Reducción: cada subcategoría es un catálogo más pequeño.
// Combinación: servicios propios + suma de lo que devuelve cada subcategoría.
function contarServicios(categoria) {
  let total = categoria.servicios.length;
  for (const sub of categoria.subcategorias) {
    total += contarServicios(sub);
  }
  return total;
}

// Imprime el catálogo con sangría de 2 espacios por nivel (nivel 0 = la categoría recibida).
// `salida` permite capturar las líneas en las pruebas (por defecto, console.log).
// Caso base (implícito): sin subcategorías solo imprime su nombre y sus servicios.
function listarCatalogo(categoria, nivel = 0, salida = console.log) {
  salida(' '.repeat(nivel * 2) + categoria.nombre);
  for (const s of categoria.servicios) {
    salida(' '.repeat((nivel + 1) * 2) + `${s.nombre} - ${pesos(s.precio)}`);
  }
  for (const sub of categoria.subcategorias) {
    listarCatalogo(sub, nivel + 1, salida);
  }
}

// Número de niveles del catálogo (la categoría recibida cuenta como el nivel 1).
// Caso base (implícito): sin subcategorías, la profundidad es 1.
// Reducción: cada subcategoría. Combinación: 1 + la mayor profundidad entre las subcategorías.
function profundidad(categoria) {
  let masProfunda = 0;
  for (const sub of categoria.subcategorias) {
    masProfunda = Math.max(masProfunda, profundidad(sub));
  }
  return 1 + masProfunda;
}

// ---------- MiniReto 10: búsquedas, rutas y paquetes ----------

const DESCUENTO_PAQUETE = 0.10;

// Devuelve el primer servicio con ese nombre, o null. Se detiene al encontrarlo (retorno temprano).
// Caso base: el servicio está en `servicios` de esta categoría → se devuelve; o no hay más subcategorías → null.
// Reducción: cada subcategoría. Combinación: el primer resultado que no sea null.
function buscarServicio(categoria, nombre) {
  for (const s of categoria.servicios) {
    if (s.nombre === nombre) return s;
  }
  for (const sub of categoria.subcategorias) {
    const encontrado = buscarServicio(sub, nombre);
    if (encontrado !== null) return encontrado; // no se siguen revisando las demás ramas
  }
  return null;
}

// Devuelve la ruta completa hasta el servicio (["Patitas", "Cirugías", "Esterilización", "Gata"]) o null.
// Caso base: el servicio está en esta categoría → [categoria.nombre, nombre].
// Reducción: cada subcategoría. Combinación: si la subcategoría halló la ruta, se le antepone este nombre.
function rutaDeServicio(categoria, nombre) {
  for (const s of categoria.servicios) {
    if (s.nombre === nombre) return [categoria.nombre, s.nombre];
  }
  for (const sub of categoria.subcategorias) {
    const ruta = rutaDeServicio(sub, nombre);
    if (ruta !== null) return [categoria.nombre, ...ruta];
  }
  return null;
}

// Auxiliar recursiva: suma de los precios de la categoría y de todas sus subcategorías (sin descuento).
function sumarPrecios(categoria) {
  let total = 0;
  for (const s of categoria.servicios) total += s.precio;
  for (const sub of categoria.subcategorias) total += sumarPrecios(sub);
  return total;
}

// Principal: el descuento se aplica UNA sola vez, sobre el total ya sumado.
function precioPaquete(categoria) {
  return Math.round(sumarPrecios(categoria) * (1 - DESCUENTO_PAQUETE));
}

// Auxiliar recursiva: agrega a `resultado` los servicios con precio entre min y max (ambos incluidos).
function recolectarEnRango(categoria, min, max, resultado) {
  for (const s of categoria.servicios) {
    if (s.precio >= min && s.precio <= max) resultado.push(s);
  }
  for (const sub of categoria.subcategorias) {
    recolectarEnRango(sub, min, max, resultado);
  }
}

// Principal: devuelve todos los servicios con precio entre min y max, a cualquier nivel.
function serviciosEnRango(categoria, min, max) {
  const resultado = [];
  recolectarEnRango(categoria, min, max, resultado);
  return resultado;
}

module.exports = {
  catalogo, contarServicios, listarCatalogo, profundidad,
  buscarServicio, rutaDeServicio, sumarPrecios, precioPaquete, serviciosEnRango,
};

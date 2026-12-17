# patitas-motor · v1.0

Motor del nuevo sistema de **Patitas**, clínica veterinaria de barrio en Envigado (perros y gatos).
Reemplaza el papel con historiales clínicos que no se pierden, una sala de espera que atiende urgencias primero,
un botón de deshacer/rehacer para la recepcionista y un catálogo de servicios con precios de paquete.

Construido por Nodo Digital. **Todas las estructuras de datos están implementadas desde cero**, sin librerías externas:
solo Node.js y su módulo `assert` para las pruebas.

## Cómo ejecutarlo

Requiere [Node.js](https://nodejs.org) (probado con la versión 22). No hay nada que instalar.

```
git clone https://github.com/<usuario>/patitas-motor.git
cd patitas-motor

node demo.js            # demostración completa, cinco secciones
node pruebas/todo.js    # pruebas finales: muestra OK o FALLA en cada una
```

### Qué muestra `node demo.js`
1. **Catálogo de servicios**, con su jerarquía, número de servicios y profundidad.
2. **Simulación de la mañana** con urgencias primero y reporte de esperas.
3. **Corrección con deshacer y rehacer.**
4. **Historiales finales** de las mascotas.
5. **Búsqueda de un servicio**: ruta, precio y precio de paquete.

### Otros comandos
```
node src/dominio/simulacion.js   # solo la simulación de la mañana
node src/dominio/reporte.js      # reporte de historiales de Lola, Toby y Mía
```
En `pruebas/` hay un script por cada MiniReto (por ejemplo `node pruebas/cola.js`) y `pruebas/desbordamiento.js`, que provoca a propósito un `RangeError`.

## Organización

```
patitas-motor/
├── demo.js                  demostración final
├── bitacora.md              diagramas, trazas, mediciones y decisiones de cada MiniReto
├── src/
│   ├── estructuras/         estructuras de datos genéricas, sin nada de veterinaria
│   │   ├── Nodo.js
│   │   ├── ListaEnlazada.js
│   │   ├── Cola.js
│   │   └── Pila.js
│   └── dominio/             lo que sabe de la clínica, construido sobre las estructuras
│       ├── RegistroClinico.js
│       ├── Recepcion.js
│       ├── Editor.js
│       ├── catalogo.js
│       ├── datos.js         historiales digitalizados
│       ├── simulacion.js    simulación de la mañana
│       └── reporte.js       reporte de historiales
└── pruebas/
    ├── todo.js              pruebas finales
    └── ...                  una prueba por MiniReto
```

## Estructuras implementadas y su uso en Patitas

| Estructura | Principio | Para qué se usa en Patitas |
|---|---|---|
| `Nodo` | Pieza básica: un dato y un enlace al siguiente | Base de la lista, la cola y la pila |
| `ListaEnlazada` | Secuencial, con `cabeza` y `cola` | Historial clínico de cada mascota, en orden cronológico |
| `Cola` | FIFO (el primero en entrar, el primero en salir) | Sala de espera: se atiende en orden de llegada |
| `Pila` | LIFO (el último en entrar, el primero en salir) | Acciones para deshacer y para rehacer |
| `RegistroClinico` | `Map` de mascota a lista | Un historial por mascota, buscado por nombre |
| `Recepcion` | Dos colas con prioridad | Urgencias antes que consultas generales; orden de llegada dentro de cada tipo |
| `Editor` | Dos pilas sobre el registro | Revierte y repite las acciones de la recepcionista |
| `catalogo` | Recursión sobre categorías anidadas | Contar, listar, buscar con su ruta y calcular paquetes |

### Cómo se usan (ejemplos cortos)

```js
const RegistroClinico = require('./src/dominio/RegistroClinico');
const Editor = require('./src/dominio/Editor');

const registro = new RegistroClinico();
const editor = new Editor(registro);

const vacuna = { fecha: '02/02', motivo: 'Vacunación anual', veterinario: 'Dra. Ríos', costo: 85000 };
editor.agregar('Lola', vacuna);          // la atención queda al final del historial de Lola
editor.deshacer();                       // se quita
editor.rehacer();                        // vuelve
registro.obtenerHistorial('Lola').recorrer((a) => console.log(a.motivo));
```

```js
const Recepcion = require('./src/dominio/Recepcion');
const r = new Recepcion();
r.registrarLlegada({ mascota: 'Toby', tipo: 'General' });
r.registrarLlegada({ mascota: 'Luna', tipo: 'Urgencia' });
r.llamarSiguiente().mascota;             // 'Luna': la urgencia pasa primero
r.llamarSiguiente().mascota;             // 'Toby'
r.llamarSiguiente();                     // null: la sala está vacía, no hay error
```

## Reglas y límites que conviene conocer

- **Las atenciones se identifican por referencia** (`===`) al deshacer y rehacer, no por su contenido. Si dos atenciones tienen los mismos datos, son distintas para el Editor.
- **Las versiones recursivas de la lista** (`tamanioRecursivo`, `costoTotalRecursivo`, `buscarRecursivo`, `imprimirAlReves`) fallan con `RangeError` en listas de más de unos 11.000 nodos. El motor usa las versiones iterativas, salvo `imprimirAlReves` (un historial real tiene decenas de atenciones). Ver la bitácora, MiniReto 11.
- **`buscarVacunacion`** devuelve la primera vacunación del historial, no la más reciente. Hoy coincide porque cada mascota tiene una sola.
- **Las atenciones de la simulación** no guardan costo ni veterinario, porque la tabla de la mañana no los trae.
- **Si se deshace la primera atención** de una mascota nueva, queda su historial vacío en el registro.

## Complejidad de las operaciones

n = número de elementos de la estructura. «O(1) prom.» = tiempo constante en promedio (búsqueda en `Map`).

### `ListaEnlazada` (`src/estructuras/ListaEnlazada.js`)

| Operación | Tiempo | Memoria extra |
|---|---|---|
| `agregarAlInicio(dato)` | O(1) | O(1) |
| `agregarAlFinal(dato)` | O(1) | O(1) |
| `recorrer(callback)` | O(n) | O(1) |
| `aArreglo()` | O(n) | O(n) (el arreglo que devuelve) |
| `buscar(condicion)` | O(n) | O(1) |
| `insertarDespuesDe(condicion, dato)` | O(n) (buscar el nodo; el enlace es O(1)) | O(1) |
| `eliminar(condicion)` | O(n) (buscar el nodo con su anterior; el desenlace es O(1)) | O(1) |
| `estaVacia()`, `obtenerTamanio()` | O(1) | O(1) |
| `tamanioRecursivo()`, `costoTotalRecursivo()`, `buscarRecursivo()`, `imprimirAlReves()` | O(n) | **O(n)** (pila de llamadas) |

### `Cola` (`src/estructuras/Cola.js`)

| Operación | Tiempo | Memoria extra |
|---|---|---|
| `encolar(dato)`, `desencolar()`, `verFrente()`, `estaVacia()`, `tamanio()` | O(1) | O(1) |

### `Pila` (`src/estructuras/Pila.js`)

| Operación | Tiempo | Memoria extra |
|---|---|---|
| `apilar(dato)`, `desapilar()`, `verTope()`, `estaVacia()`, `tamanio()`, `vaciar()` | O(1) | O(1) |
| `aArreglo()` (solo para depurar) | O(n) | O(n) |

### `RegistroClinico` (`src/dominio/RegistroClinico.js`)

| Operación | Tiempo | Memoria extra |
|---|---|---|
| `registrarAtencion(mascota, atencion)` | O(1) prom. | O(1) |
| `obtenerHistorial(mascota)` | O(1) prom. | O(1) |
| `obtenerMascotas()` | O(m), m = mascotas | O(m) |
| `costoTotal(mascota)` | O(n), n = atenciones de la mascota | O(1) |
| `buscarVacunacion(mascota)` | O(n) | O(1) |

### `Recepcion` (`src/dominio/Recepcion.js`)

| Operación | Tiempo | Memoria extra |
|---|---|---|
| `registrarLlegada(turno)`, `llamarSiguiente()`, `hayEspera()`, `cuantosEsperan()` | O(1) | O(1) |

### `Editor` (`src/dominio/Editor.js`)

El manejo de las pilas es O(1); el costo lineal viene de buscar en la lista del historial.

| Operación | Tiempo | Memoria extra |
|---|---|---|
| `agregar(mascota, atencion)` | O(1) prom. | O(1) |
| `eliminar(mascota, condicion)` | O(n) | O(1) |
| `deshacer()` de un agregar | O(n) (hay que buscar y quitar la atención) | O(1) |
| `deshacer()` de un eliminar | O(n) (hay que buscar la atención anterior) | O(1) |
| `rehacer()` de un agregar | O(1) | O(1) |
| `rehacer()` de un eliminar | O(n) | O(1) |

### `catalogo` (`src/dominio/catalogo.js`), n = categorías + servicios, p = profundidad

| Función | Tiempo | Memoria extra |
|---|---|---|
| `contarServicios`, `listarCatalogo`, `profundidad`, `precioPaquete` | O(n) | O(p) (pila de llamadas) |
| `buscarServicio`, `rutaDeServicio` | O(n) en el peor caso (se detienen al encontrar) | O(p) |
| `serviciosEnRango` | O(n) | O(p) + el arreglo con los resultados |

### Simulación (`src/dominio/simulacion.js`)

Con s atenciones, la simulación usa colas y registra cada atención en O(1) amortizado, para un total de **O(s)** más el costo de deshacer cuando hay una corrección (O(n) del historial afectado).

# Bitácora – patitas-motor

## MiniReto 1: el nodo

### Diagrama de nodos y flechas (historial de Lola)

```
 cabeza
   │
   ▼
┌──────────────────────┬───┐    ┌──────────────────────┬───┐    ┌──────────────────────┬──────┐
│ 02/02 Vacunación     │ ──┼───►│ 15/03 Control peso   │ ──┼───►│ 20/05 Limpieza dental│ null │
│ Dra. Ríos  $85.000   │   │    │ Dr. Gómez  $40.000   │   │    │ Dra. Ríos  $150.000  │      │
└──────────────────────┴───┘    └──────────────────────┴───┘    └──────────────────────┴──────┘
        dato      siguiente            dato      siguiente             dato         siguiente
```

El recorrido empieza en `cabeza` y avanza con `actual = actual.siguiente` hasta que `actual === null`.

### Enlace perdido a propósito

Asigné `cabeza.siguiente = null`:

```
 cabeza
   │
   ▼
┌──────────────────┬──────┐      ┌────────────┬───┐   ┌────────────┬──────┐
│ 02/02 Vacunación │ null │      │ Control    │ ─►│───│ Limpieza   │ null │   (nadie apunta aquí)
└──────────────────┴──────┘      └────────────┴───┘   └────────────┴──────┘
```

**Qué ocurre:** el recorrido imprime solo la vacunación y el costo total baja a $85.000.

**Por qué:** el ciclo `while (actual !== null)` solo puede llegar a los nodos siguiendo flechas desde `cabeza`.
Al cortar la primera flecha, el control y la limpieza siguen existiendo en memoria (mientras alguna variable los
referencie), pero ya no son alcanzables desde la cabeza. Si ninguna variable los referenciara, JavaScript los
borraría de la memoria y la información se perdería para siempre.
Es exactamente lo que le pasa a Patitas cuando alguien saca una hoja de la carpeta: sin el enlace no se sabe qué pasó después.
Por eso, al insertar o eliminar, el orden de las asignaciones de `siguiente` es crítico.

---

## MiniReto 2: la lista enlazada

### Dibujos previos: qué referencias cambian

Notación: `cabeza → [A|•]→[B|•]→null`, `cola` apunta al último nodo.

**agregarAlFinal(X)**

1. Lista vacía (cabeza = null, cola = null):
```
antes:    cabeza → null      cola → null
después:  cabeza → [X|null]  cola → [X|null]      (mismo nodo)
cambian: cabeza, cola
```
2. Lista con un nodo (A):
```
antes:    cabeza → [A|null]  cola → [A]
después:  cabeza → [A|•]→[X|null]   cola → [X]
cambian: A.siguiente (= X), cola      (cabeza NO cambia)
```
3. Lista con varios nodos (A, B, C):
```
antes:    cabeza → [A]→[B]→[C|null]   cola → [C]
después:  cabeza → [A]→[B]→[C|•]→[X|null]   cola → [X]
cambian: C.siguiente (= X), cola
```

**agregarAlInicio(X)**

4. Lista vacía: igual que al final; cabeza y cola apuntan a X.
5. Lista con un nodo (A):
```
antes:    cabeza → [A|null]  cola → [A]
después:  cabeza → [X|•]→[A|null]   cola → [A]
cambian: X.siguiente (= A), cabeza      (cola NO cambia)
```
6. Lista con varios nodos (A, B, C):
```
después:  cabeza → [X|•]→[A]→[B]→[C|null]   cola → [C]
cambian: X.siguiente (= cabeza anterior), cabeza
```

Regla importante en el inicio: primero `nuevo.siguiente = cabeza` y después `cabeza = nuevo`; al revés se pierde la lista.

### Complejidad

| Método | Complejidad | Por qué |
|---|---|---|
| agregarAlFinal | O(1) | usa `cola`, sin ciclo |
| agregarAlInicio | O(1) | usa `cabeza`, sin ciclo |
| recorrer(callback) | O(n) | visita cada nodo una vez |
| aArreglo | O(n) | usa recorrer |
| estaVacia | O(1) | compara cabeza con null |
| obtenerTamanio | O(1) | lee el contador `tamanio` |

---

## MiniReto 3: corregir el historial

Se recorre con dos referencias: `anterior` (nodo previo) y `actual` (nodo candidato).

### Dibujos previos: eliminar

**Caso 1 – eliminar la cabeza (A):** no hay `anterior` (es null).
```
antes:    cabeza → [A]→[B]→[C|null]   cola → [C]
después:  cabeza → [B]→[C|null]       cola → [C]
cambia: cabeza = A.siguiente           (cola no cambia)
```

**Caso 2 – eliminar un nodo intermedio (B):**
```
antes:    [A]→[B]→[C]
          anterior=A, actual=B
después:  [A]→[C]       (A.siguiente = B.siguiente)
cambia: A.siguiente     (cabeza y cola no cambian)
```

**Caso 3 – eliminar la cola (C):**
```
antes:    cabeza → [A]→[B]→[C|null]   cola → [C]
          anterior=B, actual=C
después:  cabeza → [A]→[B|null]       cola → [B]
cambian: B.siguiente = null, cola = anterior
```

**Casos especiales:** lista vacía → no hay nada que eliminar, devuelve null.
Único nodo → es cabeza y cola a la vez: cabeza = null y cola = anterior (null).

### Insertar después de un nodo
```
antes:    [A]→[C]                 (insertar B después de A)
paso 1:   B.siguiente = A.siguiente   (B → C)
paso 2:   A.siguiente = B             (A → B)
después:  [A]→[B]→[C]
```
Si A era la cola, además `cola = B`. El orden importa: si se hace A.siguiente = B primero, se pierde la referencia a C.

### Complejidad

| Método | Complejidad | Por qué |
|---|---|---|
| buscar | O(n) | en el peor caso recorre toda la lista |
| insertarDespuesDe | O(n) | buscar el nodo es O(n); el enlace en sí es O(1) |
| eliminar | O(n) | buscar el nodo con su anterior es O(n); el desenlace es O(1) |

### ¿Por qué eliminar la cola exige recorrer la lista?

En una lista simplemente enlazada cada nodo solo conoce al siguiente, nunca al anterior. Para eliminar la cola hay que
hacer que el penúltimo nodo apunte a null y que `cola` apunte a él, pero `cola` no sabe quién es su anterior. La única
forma de encontrarlo es partir de la cabeza y avanzar hasta el nodo cuyo `siguiente` es la cola: O(n).
Con una lista doblemente enlazada (cada nodo con `anterior`) sería O(1).

---

## MiniReto 4: Patitas v0.1

`RegistroClinico` usa composición: un `Map` (nombre de mascota → `ListaEnlazada`). `registrarAtencion` crea el historial si no existe y agrega al final en O(1).

### Lista enlazada vs. arreglo

n = número de elementos. Lista con `cabeza` y `cola`; arreglo de JavaScript.

| Operación | Lista enlazada | Arreglo | Comentario |
|---|---|---|---|
| Agregar al final | O(1) | O(1) amortizado | la lista usa `cola`; el arreglo a veces debe crecer y copiar |
| Agregar al inicio | O(1) | O(n) | el arreglo desplaza todos los elementos (`unshift`) |
| Acceder a la atención número k | O(n) | O(1) | la lista debe avanzar k nodos; el arreglo salta por índice |
| Buscar | O(n) | O(n) | ambos recorren en el peor caso |
| Eliminar la primera | O(1) | O(n) | la lista solo mueve `cabeza`; el arreglo desplaza todo (`shift`) |

Nota: "eliminar la primera atención" (la cabeza) es O(1) en la lista. En cambio, `eliminar(condicion)`, que busca primero, es O(n).

**Conclusión:** la lista gana donde se inserta o se quita en los extremos (agregar atenciones nuevas, digitalizar las antiguas); el arreglo gana en acceso directo por posición. Un historial clínico crece sobre todo por el final y se lee de principio a fin, por eso la lista encaja bien.

### Limitación conocida
`buscarVacunacion` usa `buscar`, que devuelve la **primera** coincidencia. Con la lista en orden cronológico, eso es la vacunación más antigua; hoy coincide con la última porque cada mascota tiene una sola. Si hubiera varias, habría que quedarse con la última coincidencia al recorrer.

---

# Día 2 · Sesión 8: pilas y colas

## MiniReto 5: la sala de espera (Cola)

### Dibujo previo: frente y final

Notación: `frente` es por donde sale el turno, `final` es por donde entra.

```
Cola vacía:             frente → null          final → null

encolar(Lola):          frente → [Lola|null]   final → [Lola]       (mismo nodo)

encolar(Toby):          frente → [Lola|•]→[Toby|null]   final → [Toby]
                        cambian: final.siguiente (Lola.siguiente = Toby), final

encolar(Mía):           frente → [Lola]→[Toby]→[Mía|null]   final → [Mía]

desencolar() → Lola:    frente → [Toby]→[Mía|null]          final → [Mía]
                        cambia: frente = frente.siguiente    (final no cambia)
```

Caso borde: si al desencolar `frente` queda en null, la cola quedó vacía y también hay que poner `final = null`. Si se olvida, `final` apunta a un nodo que ya salió y el siguiente `encolar` lo enlaza a una cadena que nadie recorre.

### Comparación: Cola de nodos vs. arreglo (push / shift)

Medición con `node pruebas/comparacion.js` (Node v22, 100.000 turnos, tres rondas; tiempos de la ronda 3, las otras fueron muy parecidas):

| Operación (100.000 turnos) | Cola de nodos | Arreglo (push / shift) |
|---|---|---|
| Encolar todos | ≈ 21 ms | ≈ 9 ms |
| Desencolar todos | ≈ 2 ms | ≈ 767 ms |

Los tiempos cambian de un computador a otro; lo que importa es la proporción. Corre el script en tu máquina y reemplaza estos valores por los tuyos.

### Complejidad

| Operación | Cola de nodos | Arreglo |
|---|---|---|
| encolar | O(1) | `push`: O(1) amortizado |
| desencolar | O(1) | `shift`: O(n) |
| verFrente | O(1) | O(1) (`arr[0]`) |
| estaVacia | O(1) | O(1) |
| tamanio | O(1) | O(1) |

### Explicación de la diferencia

- **Desencolar:** en la cola de nodos solo se mueve `frente` al siguiente nodo, sin importar cuántos turnos haya. `shift()` en un arreglo debe reubicar los n−1 elementos restantes una posición a la izquierda (el motor de JavaScript aplica algunos atajos con arreglos pequeños, pero con arreglos grandes el costo lineal se nota). Con 100.000 turnos la diferencia fue de unas 380 veces a favor de la cola.
- **Encolar:** aquí el arreglo salió más rápido en la medición, aunque ambos son O(1). Cada `encolar` de la cola crea un objeto `Nodo` nuevo, y `push` solo escribe en un espacio ya reservado. Es un costo constante más grande, pero no crece con n.
- **Conclusión:** para una sala de espera, donde se llama al siguiente constantemente, la cola de nodos evita el `shift()` costoso. Con pocos turnos (una clínica de barrio) cualquiera de las dos funciona; la cola de nodos es la que escala bien.

---

## MiniReto 6: urgencias primero

Regla: urgencias antes que generales; dentro de cada tipo, orden de llegada. Un consultorio, 20 minutos por atención.
Horas en minutos desde las 8:00 (8:00 = 0, 9:00 = 60).

Llegadas: Toby G 0 · Max G 5 · Luna U 10 · Simón G 20 · Kira U 25 · Nala G 40 · Rocky U 60.

**Decisión sobre empates:** si alguien llega justo en el minuto en que el consultorio se libera, cuenta como ya llegado (por eso Rocky, que llega a las 9:00 cuando se libera el consultorio, pasa antes que Max).

### Cálculo manual (antes de programar)

| Minuto | Consultorio libre | En espera (U = urgencias, G = generales) | Se llama a | Inicio | Termina |
|---|---|---|---|---|---|
| 0 (8:00) | sí | G: Toby (solo ha llegado él) | Toby | 8:00 | 8:20 |
| 20 (8:20) | sí | U: Luna · G: Max, Simón (llega justo a las 8:20) | Luna (urgencia) | 8:20 | 8:40 |
| 40 (8:40) | sí | U: Kira · G: Max, Simón, Nala (llega a las 8:40) | Kira (urgencia) | 8:40 | 9:00 |
| 60 (9:00) | sí | U: Rocky (llega a las 9:00) · G: Max, Simón, Nala | Rocky (urgencia) | 9:00 | 9:20 |
| 80 (9:20) | sí | G: Max, Simón, Nala | Max | 9:20 | 9:40 |
| 100 (9:40) | sí | G: Simón, Nala | Simón | 9:40 | 10:00 |
| 120 (10:00) | sí | G: Nala | Nala | 10:00 | 10:20 |

Estado de las colas (frente → final) justo antes de cada llamada:
```
8:00   urgencias: []              generales: [Toby]
8:20   urgencias: [Luna]          generales: [Max, Simón]
8:40   urgencias: [Kira]          generales: [Max, Simón, Nala]
9:00   urgencias: [Rocky]         generales: [Max, Simón, Nala]
9:20   urgencias: []              generales: [Max, Simón, Nala]
9:40   urgencias: []              generales: [Simón, Nala]
10:00  urgencias: []              generales: [Nala]
```

### Resultado manual

| Mascota | Tipo | Llegada | Atención | Espera |
|---|---|---|---|---|
| Toby | General | 8:00 | 8:00 | 0 |
| Luna | Urgencia | 8:10 | 8:20 | 10 |
| Kira | Urgencia | 8:25 | 8:40 | 15 |
| Rocky | Urgencia | 9:00 | 9:00 | 0 |
| Max | General | 8:05 | 9:20 | 75 |
| Simón | General | 8:20 | 9:40 | 80 |
| Nala | General | 8:40 | 10:00 | 80 |

- Promedio urgencias: (10 + 15 + 0) / 3 = **8,33 min**
- Promedio generales: (0 + 75 + 80 + 80) / 4 = **58,75 min**

### Comparación con el programa

`node src/simulacion.js` produjo el mismo orden, las mismas horas de atención, las mismas esperas y los mismos promedios. La prueba `pruebas/simulacion.js` lo verifica con `assert`. Esta vez no hubo diferencias entre el cálculo manual y el programa, así que no hay error que documentar.

Un punto donde sí habría diferencia: si el programa registrara las llegadas *después* de llamar (en vez de antes), Rocky (9:00) no estaría en la cola cuando se libera el consultorio, y se atendería a Max a las 9:00. Por eso el paso 1 del ciclo registra primero las llegadas hasta el instante actual y recién después llama al siguiente.

### Observación

Los generales esperan casi 7 veces más que las urgencias (58,75 vs. 8,33 min). Es el costo de la política de prioridad: Max, Simón y Nala fueron adelantados por tres urgencias. Si siguen llegando urgencias sin pausa, las consultas generales podrían esperar indefinidamente (inanición).

---

## MiniReto 7: deshacer y rehacer con pilas

### Pila: ¿nodos o arreglo?

Construí `Pila` con **nodos** (reutiliza `Nodo`): `apilar` enlaza un nodo nuevo delante del tope y `desapilar` mueve el tope al siguiente. Razones:
- Todas las operaciones son O(1) en el peor caso. `push`/`pop` de un arreglo son O(1) solo de forma amortizada (a veces el arreglo debe crecer y copiarse).
- `vaciar()` (necesario para la regla "acción nueva borra rehacer") es O(1): basta con soltar el tope. En un arreglo habría que reasignar o truncar.
- Con un arreglo habría sido igual de válido para pilas pequeñas; el costo de los nodos es un objeto extra por elemento.

| Método | Complejidad |
|---|---|
| apilar, desapilar, verTope, estaVacia, tamanio, vaciar | O(1) |
| aArreglo (solo para depurar y trazas) | O(n) |

### Dibujo: una pila (tope a la izquierda)
```
apilar(+A), apilar(+B), apilar(−A):
   tope → [−A|•]→[+B|•]→[+A|null]

desapilar() → −A:
   tope → [+B|•]→[+A|null]     (solo cambia tope)
```

### Acciones reversibles

Cada acción es un objeto `{ tipo, mascota, atencion, anterior }`:

| Acción | Se aplica | Se revierte |
|---|---|---|
| agregar | añadir `atencion` al final | eliminar `atencion` |
| eliminar | quitar `atencion` | volver a ponerla justo después de `anterior` (al inicio si `anterior` es null) |

`anterior` se calcula *antes* de eliminar. Sin ese dato, deshacer una eliminación pondría la atención al final y el historial no quedaría "exactamente como estaba". Las atenciones se identifican por referencia (`===`), así que dos atenciones con el mismo contenido no se confunden.

Flujo: acción nueva → apila en *deshacer* y **vacía** *rehacer*. `deshacer()`: desapila de *deshacer*, revierte, apila en *rehacer*. `rehacer()`: desapila de *rehacer*, reaplica, apila en *deshacer*. Con una pila vacía devuelven `false` sin error.

### Traza de la secuencia (pilas de fondo → tope; + = agregar, − = eliminar)

Salida de `node pruebas/editor.js --markdown`:

| Paso | Acción | Historial | Pila deshacer | Pila rehacer |
|---|---|---|---|---|
| 1 | agregar A | [A] | [+A] | [] |
| 2 | agregar B | [A, B] | [+A, +B] | [] |
| 3 | eliminar A | [B] | [+A, +B, −A] | [] |
| 4 | deshacer | [A, B] | [+A, +B] | [−A] |
| 5 | deshacer | [A] | [+A] | [−A, +B] |
| 6 | rehacer | [A, B] | [+A, +B] | [−A] |
| 7 | agregar C | [A, B, C] | [+A, +B, +C] | [] |
| 8 | rehacer | [A, B, C] | [+A, +B, +C] | [] |

Puntos clave:
- **Paso 4:** deshacer "eliminar A" devuelve A al *inicio*, donde estaba (`anterior = null`).
- **Paso 5:** deshacer "agregar B" quita B; en *rehacer* B queda encima de −A (último deshecho, primero en rehacerse: LIFO).
- **Paso 7:** la acción nueva (agregar C) vacía *rehacer*: el `−A` pendiente se pierde.
- **Paso 8:** rehacer no hace nada (devuelve `false`) y el historial no cambia.

Después de cada paso la prueba verifica el historial, `tamanio`, el conteo real de nodos y `cola`.

### Casos adicionales probados
Eliminar algo inexistente (no cambia nada ni registra acción), eliminar un nodo intermedio y la cola y deshacerlos en su posición (la cola vuelve a ser C), deshacer y rehacer todo, y deshacer/rehacer con pilas vacías.

### Error propio durante las pruebas
- **Síntoma:** la prueba "deshacer todo y rehacer todo" falló: esperaba `[A, B, C]` y la lista quedó en `[A, B]`.
- **Hipótesis:** el Editor repetía mal alguna acción.
- **Causa:** el error estaba en mi expectativa. Antes de ese punto había un `−C` pendiente en *rehacer*; al deshacer todo, ese `−C` quedó al fondo de *rehacer* y, al rehacer todo, se aplicó al final (+A, +B, +C, −C).
- **Corrección:** cambié la expectativa a `[A, B]` y dejé un comentario explicándolo. El Editor era correcto.

### Limitación conocida
Si se deshace la primera atención de una mascota nueva, el historial queda como lista vacía dentro del registro (la mascota sigue apareciendo, con 0 atenciones).

---

## MiniReto 8: Patitas v0.2, la recepción completa

### Integración

`simular` recorre el tiempo de la mañana y, al terminar cada atención, llama a `alTerminar`. Esa función registra la atención en el historial de la mascota a través del `Editor`. Así se integran:

```
llegadas → Recepcion (2 Colas) → atención (20 min) → Editor (2 Pilas) → RegistroClinico (Map) → ListaEnlazada (historial)
```

Los historiales de Lola, Toby y Mía se cargan desde `datos.js`; Toby ya tenía tres atenciones y recibe una cuarta.
Las atenciones nuevas guardan `fecha` (sáb + hora), `motivo`, `tipo` y `esperaMin`. No guardan `costo` ni `veterinario` porque la tabla de la mañana no los trae.

### Cálculo manual

Es el del MiniReto 6 (misma mañana, mismas reglas). El resultado del programa coincide: orden Toby, Luna, Kira, Rocky, Max, Simón, Nala; esperas 0, 10, 15, 0, 75, 80, 80; promedios 8,33 min (urgencias) y 58,75 min (generales). La prueba `pruebas/integracion.js` lo verifica.

### Traza del error y su corrección

La recepcionista registra la atención de Kira (terminó a las 9:00) en el historial de Luna por error.

| Paso | Acción | Historial de Luna | Historial de Kira | Pila deshacer (fondo → tope) | Pila rehacer |
|---|---|---|---|---|---|
| antes | (ya registradas Toby, Luna) | [Intoxicación] | — | [+Toby, +Luna] | [] |
| 1 | agregar('Luna', atención de Kira) por error | [Intoxicación, Herida en pata] | — | [+Toby, +Luna, +Luna*] | [] |
| 2 | detectar: `verTope()` es de Luna, no de Kira | igual | — | igual | [] |
| 3 | deshacer() | [Intoxicación] | — | [+Toby, +Luna] | [+Luna*] |
| 4 | agregar('Kira', atención correcta) | [Intoxicación] | [Herida en pata] | [+Toby, +Luna, +Kira] | [] ← se vacía |

\* `+Luna*` es la acción errónea (la atención de Kira registrada en Luna).

La detección es automática: se mira el tope de la pila de deshacer y se compara su mascota con la que se atendió. Al final de la mañana hay 7 acciones en *deshacer* y 0 en *rehacer*.
El error se simula sobre Kira, y no sobre la primera mascota, para que Luna ya tenga historial y no quede una lista vacía al deshacer (limitación anotada en el MiniReto 7).

### Trazas de las colas

Las trazas minuto a minuto de `urgencias` y `generales` están en el MiniReto 6. En la simulación completa el estado de las colas es el mismo.

### Sala vacía

`llamarConSeguridad(recepcion)` llama al siguiente y, si recibe `null`, imprime "Sala de espera vacía: no hay a quién llamar." y devuelve `null`. La simulación la prueba al final de la mañana. `Recepcion.llamarSiguiente()` ya devolvía `null` con las dos colas vacías, así que no hay riesgo de error.

### Tabla de estructuras del motor

n = elementos de la estructura.

| Estructura | Principio | Uso en Patitas | Operaciones principales y complejidad |
|---|---|---|---|
| `Nodo` | (pieza básica) | Guarda una atención, un turno o una acción, más el enlace al siguiente | Crear: O(1) |
| `ListaEnlazada` | Secuencial | Historial clínico de cada mascota, en orden cronológico | agregarAlInicio O(1) · agregarAlFinal O(1) · recorrer O(n) · buscar O(n) · insertarDespuesDe O(n) · eliminar O(n) · tamaño O(1) |
| `RegistroClinico` | Índice (Map) + listas | Una lista por mascota, buscada por nombre | registrarAtencion O(1) · obtenerHistorial O(1) promedio · costoTotal O(n) |
| `Cola` | FIFO | Sala de espera: atiende en orden de llegada | encolar O(1) · desencolar O(1) · verFrente O(1) · tamanio O(1) |
| `Recepcion` | Dos FIFO con prioridad | Urgencias antes que consultas generales | registrarLlegada O(1) · llamarSiguiente O(1) |
| `Pila` | LIFO | Acciones para deshacer y para rehacer | apilar O(1) · desapilar O(1) · verTope O(1) · vaciar O(1) |
| `Editor` | 2 Pilas (LIFO) sobre el registro | Deshacer y rehacer de la recepcionista | agregar O(1) · eliminar O(n) · rehacer un agregar O(1) · deshacer un agregar O(n)* · deshacer un eliminar O(n)* |

\* Deshacer un *agregar* elimina la atención de la lista, que exige buscarla (O(n)), y deshacer un *eliminar* busca el nodo anterior para reinsertar (O(n)). Lo que es O(1) es el manejo de las pilas; el costo lineal viene de la lista, no del Editor.

### Cierre de la versión

- Todas las pruebas de `pruebas/` pasan.
- `node src/simulacion.js` ejecuta la mañana completa sin errores.

---

# Día 3 · Recursión

## MiniReto 9: el catálogo de servicios anidado

### Diseño previo de cada función

Una categoría es `{ nombre, servicios, subcategorias }`, y cada subcategoría tiene exactamente la misma forma. Por eso un catálogo grande es "una categoría con catálogos más pequeños adentro", y la recursión encaja.

| Función | Caso base | Reducción | Combinación |
|---|---|---|---|
| `contarServicios(categoria)` | Categoría sin subcategorías: el `for...of` no se ejecuta y devuelve solo `servicios.length` (implícito) | Cada subcategoría es un catálogo más pequeño | `servicios.length` propios + la suma de `contarServicios(sub)` de cada subcategoría |
| `listarCatalogo(categoria, nivel)` | Categoría sin subcategorías: imprime su nombre y sus servicios y termina (implícito) | Cada subcategoría con `nivel + 1` | Imprimir primero el nombre y los servicios (sangría de `nivel * 2` espacios) y luego, en orden, lo que imprime cada subcategoría |
| `profundidad(categoria)` | Categoría sin subcategorías: profundidad 1 (la `masProfunda` queda en 0 y devuelve `1 + 0`) | Cada subcategoría | `1 + máximo de profundidad(sub)` entre sus subcategorías |

Definición de profundidad: la categoría raíz cuenta como nivel 1. En el catálogo original, Patitas (1) → Consultas (2) → Especializada (3): **3 niveles**.

### Complejidad
Las tres recorren cada categoría y cada servicio una sola vez: **O(n)**, con n = total de categorías + servicios. La memoria extra es la pila de llamadas, que llega hasta la profundidad del catálogo (aquí 3 o 4 llamadas simultáneas).

### Resultados
- `contarServicios(catalogo)` = **9** (Consultas 4, Cirugías 3, Vacunas 2); por categoría: Consultas 4, Cirugías 3, Vacunas 2.
- `profundidad(catalogo)` = **3**.
- `listarCatalogo(catalogo)`:
```
Patitas
  Consultas
    Consulta general - $60.000
    Consulta a domicilio - $90.000
    Especializada
      Dermatología - $110.000
      Cardiología - $130.000
  Cirugías
    Esterilización
      Gata - $280.000
      Perra - $350.000
    Limpieza dental
      Con anestesia - $150.000
  Vacunas
    Rabia - $45.000
    Triple felina - $85.000
```

### Agregar "Oftalmología" sin cambiar el código
Dentro de "Especializada" agregué (en la prueba, sobre una copia con `structuredClone`) la subcategoría `Oftalmología` con un servicio de ejemplo ("Examen de la vista", precio ilustrativo $120.000). Sin tocar ninguna función:

| | Antes | Después |
|---|---|---|
| `contarServicios(catalogo)` | 9 | **10** |
| `profundidad(catalogo)` | 3 | **4** (Patitas → Consultas → Especializada → Oftalmología) |
| `listarCatalogo` | 16 líneas | 18 líneas, con Oftalmología a 6 espacios y su servicio a 8 |

Funciona porque las funciones no saben cuántos niveles hay: cada una solo sabe tratar una categoría y delegar sus subcategorías en sí misma.

### Traza de la pila de llamadas: `contarServicios(Cirugías)`

Salida de una versión de la función con mensajes de entrada y salida:
```
→ contarServicios(Cirugías)
  total inicial = 0
  → contarServicios(Esterilización)
    total inicial = 2
  ← devuelve 2
  total = 2 (tras Esterilización)
  → contarServicios(Limpieza dental)
    total inicial = 1
  ← devuelve 1
  total = 3 (tras Limpieza dental)
← devuelve 3
```

La pila en cada momento (la llamada activa está arriba):
```
1.  [Cirugías]                                   total = 0     (empieza)
2.  [Cirugías][Esterilización]                   total = 2     (caso base: sin subcategorías)
3.  [Cirugías]                                   total = 0+2=2 (Esterilización devolvió 2 y salió de la pila)
4.  [Cirugías][Limpieza dental]                  total = 1     (caso base)
5.  [Cirugías]                                   total = 2+1=3 (Limpieza dental devolvió 1)
6.  (pila vacía)                                 devuelve 3
```
La pila nunca tuvo más de 2 llamadas juntas, porque Cirugías tiene un solo nivel de subcategorías debajo.

### Error propio durante las pruebas
- **Síntoma:** la prueba del catálogo ampliado falló al buscar la línea de Oftalmología.
- **Hipótesis:** `listarCatalogo` ponía mal la sangría de los niveles nuevos.
- **Causa:** la sangría era correcta; mi prueba esperaba 8 espacios y Oftalmología está en el nivel 3, o sea 3 × 2 = 6 espacios (su servicio, 8).
- **Corrección:** cambié los valores esperados en la prueba.

---

## MiniReto 10: buscar en profundidad, rutas y paquetes

### Diseño previo de cada función

| Función | Caso base | Reducción | Combinación |
|---|---|---|---|
| `buscarServicio(cat, nombre)` | El servicio está en `cat.servicios` → se devuelve. Si no hay (más) subcategorías → `null` | Cada subcategoría, en orden | El **primer** resultado distinto de `null`; al hallarlo se hace `return` y no se revisan las demás ramas (retorno temprano) |
| `rutaDeServicio(cat, nombre)` | El servicio está en `cat.servicios` → `[cat.nombre, nombre]`. Sin más subcategorías → `null` | Cada subcategoría | Si una subcategoría devuelve una ruta, se le antepone `cat.nombre`; si devuelve `null`, se prueba la siguiente |
| `sumarPrecios(cat)` (auxiliar) | Categoría sin subcategorías → suma de sus servicios | Cada subcategoría | Precios propios + suma de lo que devuelve cada subcategoría |
| `precioPaquete(cat)` (principal) | — (no es recursiva) | — | `sumarPrecios(cat) × 0,9`, **una sola vez** |
| `serviciosEnRango(cat, min, max)` | Sin subcategorías → solo revisa sus servicios | Cada subcategoría | La auxiliar `recolectarEnRango` va agregando al mismo arreglo `resultado`; la principal lo crea y lo devuelve |

Separé la auxiliar recursiva de la principal en `precioPaquete` (para que el descuento no se repita) y en `serviciosEnRango` (para no crear y unir un arreglo nuevo en cada llamada).

### Complejidad
Todas son O(n) en el peor caso, con n = categorías + servicios. `buscarServicio` y `rutaDeServicio` pueden parar antes si el servicio está cerca del inicio; `rutaDeServicio` además copia el arreglo de la ruta en cada nivel de regreso (costo extra proporcional a la profundidad, muy pequeño aquí).

### Resultados
- `rutaDeServicio(catalogo, "Gata")` → `["Patitas", "Cirugías", "Esterilización", "Gata"]`; `"Peluquería"` → `null`.
- `precioPaquete(Cirugías)`: servicios 280.000 + 350.000 + 150.000 = **780.000**; con el 10 % de descuento **702.000**.
- `serviciosEnRango(catalogo, 80000, 150000)` (límites incluidos) → Consulta a domicilio ($90.000), Dermatología ($110.000), Cardiología ($130.000), Limpieza dental con anestesia ($150.000) y Triple felina ($85.000): **5 servicios**.

Pruebas con un servicio de nivel superior (Rabia), el más profundo (Dermatología, cuatro niveles de ruta) y uno inexistente (Peluquería), más categoría vacía.
Retorno temprano: la prueba pone una rama hermana "trampa" con un `getter` que avisa si alguien la abre. Con el servicio encontrado en la primera rama no se abre; con un servicio inexistente sí.

### Traza de `rutaDeServicio(Patitas, "Gata")`
Salida real de una versión con mensajes de entrada y salida:
```
→ ruta(Patitas)
  → ruta(Consultas)
    → ruta(Especializada)
    ← null                                  (caso base sin éxito: no tiene "Gata" ni subcategorías)
  ← null                                    (Consultas tampoco la tiene)
  → ruta(Cirugías)
    → ruta(Esterilización)
    ← [Esterilización, Gata]                (caso base con éxito: "Gata" está aquí)
  ← [Cirugías, Esterilización, Gata]        (antepone "Cirugías")
← [Patitas, Cirugías, Esterilización, Gata] (antepone "Patitas")
```
La ruta se arma **al regresar**: cada llamada antepone su nombre al resultado de la de abajo. La rama de Vacunas nunca se visita.

### Error común: aplicar el descuento en cada llamada recursiva

Versión incorrecta (el `* 0.9` queda dentro de la función recursiva):
```js
function paqueteIncorrecto(cat) {
  let total = 0;
  for (const s of cat.servicios) total += s.precio;
  for (const sub of cat.subcategorias) total += paqueteIncorrecto(sub);
  return total * 0.9;   // ← se aplica en cada nivel
}
```
**Cirugías con números:**

| Llamada | Cálculo | Resultado |
|---|---|---|
| Esterilización | (280.000 + 350.000) × 0,9 = 630.000 × 0,9 | 567.000 |
| Limpieza dental | 150.000 × 0,9 | 135.000 |
| Cirugías | (0 + 567.000 + 135.000) × 0,9 | **631.800** |

Correcto: 780.000 × 0,9 = **702.000**. La versión incorrecta cobra 70.200 menos.

**Por qué es incorrecto:** el descuento del 10 % es sobre el *total del paquete*, una sola vez. Cada servicio recibe un 10 % de descuento por cada categoría en la que está anidado: los de Cirugías quedan con ×0,9 × 0,9 = ×0,81 (19 % de descuento real, no 10 %).
En todo el catálogo es peor: la versión incorrecta da 970.380 en vez de 1.170.000, un descuento real de 25,4 %, porque los servicios de Esterilización y Especializada se descuentan tres veces (×0,729).
La corrección es separar la suma recursiva (`sumarPrecios`) del descuento (`precioPaquete`), que se aplica una vez al final.

La prueba `pruebas/busquedas.js` incluye esta versión incorrecta solo como demostración y comprueba que da 631.800 y 970.380.

---

## MiniReto 11: el historial, de forma recursiva

### Idea: una lista es un nodo seguido de otra lista más pequeña

```
cabeza → [A] → [B] → [C] → null
         └─ A + (lista más pequeña: B → C → null)
                    └─ B + (lista más pequeña: C → null)
                               └─ C + (lista vacía: null)   ← caso base
```

### Diseño previo de cada método (cada uno usa una auxiliar que recibe un nodo)

| Método | Caso base | Reducción | Combinación |
|---|---|---|---|
| `tamanioRecursivo` | `nodo === null` → 0 | `nodo.siguiente` | `1 + contar(nodo.siguiente)` |
| `costoTotalRecursivo` | `nodo === null` → 0 | `nodo.siguiente` | `nodo.dato.costo + sumar(nodo.siguiente)` |
| `buscarRecursivo(cond)` | `nodo === null` → `null` | `nodo.siguiente` | si `cond(nodo.dato)` devuelve el dato (retorno temprano); si no, lo que devuelva el resto |
| `imprimirAlReves` | `nodo === null` → no hace nada | `nodo.siguiente` | llama primero al resto y **después** imprime el dato del nodo |

### ¿Por qué la pila de llamadas hace el trabajo de `imprimirAlReves`?

Una lista simple solo se recorre hacia adelante: de un nodo no se puede "retroceder". Pero cada llamada recursiva queda *pendiente* en la pila de llamadas mientras se ejecuta la siguiente. Como la instrucción de imprimir va **después** de la llamada recursiva, se ejecuta cuando la llamada regresa, y las llamadas regresan en orden inverso al que se hicieron (la última en entrar es la primera en salir, LIFO). La pila de llamadas es la pila que, de otro modo, yo habría tenido que construir con `Pila` o con un arreglo.

Traza con el historial de Lola (la pila crece hacia la derecha; la llamada activa es la última):
```
1. [imprimir(Vacunación)]                                        baja
2. [imprimir(Vacunación)][imprimir(Control)]                     baja
3. [imprimir(Vacunación)][imprimir(Control)][imprimir(Limpieza)] baja
4. [...][imprimir(Limpieza)][imprimir(null)]                     caso base: regresa sin hacer nada
5. [imprimir(Vacunación)][imprimir(Control)][imprimir(Limpieza)] imprime Limpieza dental   ← 1.º en salir
6. [imprimir(Vacunación)][imprimir(Control)]                     imprime Control de peso
7. [imprimir(Vacunación)]                                        imprime Vacunación anual
```
Si la línea de imprimir se pusiera *antes* de la llamada recursiva, saldría en orden normal.

Salida real de `lola.imprimirAlReves()`:
```
20/05 | Limpieza dental | Dra. Ríos | $150.000
15/03 | Control de peso | Dr. Gómez | $40.000
02/02 | Vacunación anual | Dra. Ríos | $85.000
```

### Verificación contra las versiones iterativas

`node pruebas/recursivas.js`, con los historiales de Lola, Toby y Mía: tamaño (contador y conteo con `recorrer`), costo total (275.000, 265.000 y 280.000), búsqueda (existente, primero, último, inexistente) y orden inverso (igual a `aArreglo().reverse()`) coinciden en los tres. También con lista vacía (0, 0, `null` y sin salida) y verificando que las recursivas no modifican la lista.

### Desbordamiento de pila con 100.000 atenciones

`node pruebas/desbordamiento.js` (Node v22): se crea una lista de 100.000 atenciones y se ejecuta `tamanioRecursivo()`:
```
tamanioRecursivo() con 100000 nodos → RangeError: Maximum call stack size exceeded
```
- **Causa:** cada nodo genera una llamada, y ninguna puede terminar hasta que termine la siguiente. Con n nodos hay n marcos a la vez en la pila de llamadas, es decir, memoria **O(n)**. La pila de llamadas tiene un tamaño fijo y pequeño (unos cientos de KB); al agotarse, JavaScript lanza `RangeError`.
- **Límite medido en esta máquina:** `tamanioRecursivo()` funciona hasta unos **11.000 nodos** (la búsqueda binaria dio entre 10.928 y 11.026). El valor exacto depende de la versión de Node y del tamaño de cada marco.
- Los otros tres métodos recursivos fallan igual con 100.000 nodos.
- La lista queda intacta después del error (se comprueba el tamaño y que `cola.siguiente` es `null`).
- Las versiones iterativas funcionan con 100.000 y con 1.000.000 de nodos, porque solo usan unas pocas variables (memoria constante).

JavaScript no optimiza la recursión de cola, así que ni siquiera reescribiendo `buscarRecursivo` de forma que la llamada recursiva sea lo último se evita el problema.

### Tabla comparativa (n = nodos de la lista)

| Operación | Versión | Tiempo | Memoria extra |
|---|---|---|---|
| Tamaño | Contador `tamanio` (`obtenerTamanio`) | O(1) | O(1) |
| Tamaño | Iterativa (contando con `recorrer`) | O(n) | O(1) |
| Tamaño | Recursiva (`tamanioRecursivo`) | O(n) | **O(n)** (pila de llamadas) |
| Costo total | Iterativa (`costoTotal` con `recorrer`) | O(n) | O(1) |
| Costo total | Recursiva | O(n) | **O(n)** |
| Buscar | Iterativa (`buscar`) | O(n) | O(1) |
| Buscar | Recursiva | O(n) | **O(n)** |
| Imprimir al revés | Iterativa (necesita una `Pila` o un arreglo auxiliar) | O(n) | O(n) (memoria dinámica, sin límite fijo) |
| Imprimir al revés | Recursiva | O(n) | **O(n)** (pila de llamadas, con límite de ~11.000) |

El tiempo es el mismo en todas; la diferencia está en la memoria y en el límite de tamaño.

### Decisión: qué versión es la oficial del motor

| Operación | Versión oficial | Justificación |
|---|---|---|
| Tamaño | Contador (`obtenerTamanio`) | O(1): se actualiza en cada inserción y eliminación y nunca recorre. `tamanioRecursivo` queda como ejercicio |
| Costo total | Iterativa | Memoria constante y sin riesgo de `RangeError`; un historial puede crecer sin que nadie lo note |
| Buscar | Iterativa | Igual: la recursiva solo agrega el riesgo de desbordamiento, sin ninguna ventaja de tiempo |
| Imprimir al revés | **Recursiva** | Es la única operación donde la recursión ahorra código: no necesita una `Pila` ni un arreglo, y el historial de una mascota tiene decenas de atenciones, muy por debajo del límite de ~11.000. Si algún día una lista pudiera superar miles de nodos, habría que cambiarla por una versión con `Pila` |

Los métodos recursivos de tamaño, costo y búsqueda se conservan en la clase como referencia y con pruebas, pero el motor usa las versiones iterativas.

---

# Cierre de la semana: Patitas v1.0

## MiniReto 12: lanzamiento

- `src/` se organizó en `estructuras/` (Nodo, ListaEnlazada, Cola, Pila: genéricas, sin nada de veterinaria) y `dominio/` (RegistroClinico, Recepcion, Editor, catálogo, datos, simulación, reporte). Las estructuras no dependen del dominio; el dominio sí depende de las estructuras.
- `demo.js` muestra, con un solo comando, cinco secciones: catálogo, simulación de la mañana, deshacer y rehacer, historiales finales y búsqueda con ruta y paquete.
- `pruebas/todo.js` ejecuta 27 pruebas (un caso normal y uno borde, por lo menos, de cada estructura) y escribe OK o FALLA en cada una; termina con código 1 si alguna falla.
- El README pasó a ser la documentación del producto, con la tabla de complejidades de cada estructura.
- Verificación desde cero: se hizo un `git clone` del repositorio en una carpeta nueva y se ejecutaron `node demo.js` y `node pruebas/todo.js` sin errores.

## Resumen de los 12 MiniRetos

| # | Qué construí | Estructura o técnica elegida | Por qué |
|---|---|---|---|
| 1 | `Nodo`, tres atenciones de Lola enlazadas a mano, recorrido con `while`, enlace perdido a propósito | Nodos enlazados | Es la pieza mínima: sin entender el enlace no se entiende nada de lo demás. El enlace perdido mostró que un nodo sin flecha entrante queda inalcanzable |
| 2 | `ListaEnlazada` con `cabeza`, `cola` y `tamanio`, inserción al inicio y al final | Lista enlazada con cola | Agregar atenciones al final es lo más frecuente; con la referencia a la `cola` es O(1) y no hay que recorrer |
| 3 | `buscar`, `insertarDespuesDe`, `eliminar` con los casos borde de cabeza, cola y lista vacía | Lista enlazada, recorrido con `anterior` y `actual` | Corregir un historial exige reenlazar sin cortarlo; el nodo anterior es lo que permite saltarse el nodo eliminado |
| 4 | `RegistroClinico` con tres historiales y el reporte; tabla lista vs. arreglo | `Map` de mascota a lista enlazada | El `Map` encuentra al paciente por nombre en O(1) y la lista guarda su historia en orden. La lista gana en insertar y quitar en los extremos; el arreglo, en acceso por posición |
| 5 | `Cola` con nodos, medición con 100.000 turnos | Cola FIFO con nodos | Atender en orden de llegada. Desencolar con nodos fue unas 380 veces más rápido que `shift()` en un arreglo (≈ 2 ms contra ≈ 767 ms); encolar fue algo más lento por crear nodos |
| 6 | `Recepcion` con dos colas y simulación de la mañana | Dos colas FIFO (urgencias y generales) | La política es prioridad entre tipos y orden de llegada dentro de cada tipo, que es exactamente una cola por tipo. Costo: los generales esperaron 58,75 min contra 8,33 de las urgencias |
| 7 | `Pila` y `Editor` con deshacer y rehacer | Dos pilas (LIFO) | Lo último que se hizo es lo primero que se deshace. La segunda pila guarda lo deshecho para rehacerlo, y se vacía con cualquier acción nueva |
| 8 | Simulación completa con corrección de un error | Integración de colas, pilas, listas y `Map` | Probó que las estructuras funcionan juntas: la recepción atiende, el editor registra y deshacer corrige |
| 9 | `catalogo` con `contarServicios`, `listarCatalogo` y `profundidad` | Recursión sobre objetos anidados | Una categoría contiene categorías con la misma forma, así que la solución se escribe una vez y sirve para cualquier profundidad |
| 10 | `buscarServicio`, `rutaDeServicio`, `precioPaquete`, `serviciosEnRango` | Recursión con retorno temprano y función auxiliar | Retorno temprano para parar al encontrar; auxiliar separada para aplicar el descuento una sola vez (aplicarlo en cada llamada daba $631.800 en vez de $702.000) |
| 11 | Versiones recursivas de la lista y prueba de desbordamiento | Recursión sobre nodos (caso base `null`) | Mostró que cada llamada pendiente cuesta memoria: con 100.000 nodos hay `RangeError` (el límite está en unos 11.000). Solo `imprimirAlReves` quedó recursiva, porque la pila de llamadas hace el trabajo de invertir el orden |
| 12 | `demo.js`, `pruebas/todo.js`, carpetas, README de producto y cierre | Organización en módulos | Separar estructuras genéricas del dominio permite reutilizar las primeras y que otra persona entienda dónde mirar |

## Qué estructura para cada problema (resumen)

| Problema de la clínica | Estructura | Razón principal |
|---|---|---|
| Historial de una mascota que crece por el final y se lee completo | `ListaEnlazada` | Agregar al final en O(1) y recorrido natural; no necesita acceso por posición |
| Encontrar el historial de una mascota por su nombre | `Map` | Búsqueda por clave en tiempo constante |
| Sala de espera | `Cola` | FIFO |
| Urgencias antes que consultas generales | Dos `Cola` | Prioridad por tipo sin perder el orden de llegada |
| Deshacer y rehacer | Dos `Pila` | LIFO |
| Catálogo con categorías dentro de categorías | Objetos anidados + recursión | La estructura de los datos es recursiva |
| Mostrar un historial del más reciente al más antiguo | Recursión (pila de llamadas) | Evita una pila explícita para historiales cortos |

## Decisiones y límites que quedaron abiertos
- Deshacer una acción es O(n) porque busca en la lista; con historiales de decenas de atenciones no se nota. Una lista doblemente enlazada o guardar el nodo en la acción lo haría O(1).
- `buscarVacunacion` devuelve la primera vacunación, no la más reciente.
- Las atenciones de la simulación no tienen costo ni veterinario.
- Existe la posibilidad de inanición: si llegaran urgencias sin parar, las consultas generales no se atenderían. Habría que decidir con la directora un tope de espera.

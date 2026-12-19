# Propuesta: modelos de los productos vs. el buscador "Busca por tu moto"

**Sin aplicar. Necesita que el dueño la confirme.**

El buscador de la portada usa las marcas y modelos de `src/data/motos.js`. Los
productos (`src/data/productos.js`, y ahora la base de datos) usan otros
nombres, así que al buscar, por ejemplo, "Yamaha FZ 3.0" no aparece el aceite
Motul, que dice "FZ".

## Modelos

| Producto | Marca | Dice hoy | Propuesta | Duda para el dueño |
|---|---|---|---|---|
| 1 Aceite Motul 4T, 6 Llanta Michelin | Yamaha | FZ | **FZ 3.0** | ¿Es la FZ 150 (3.0) o también la FZ25? |
| 1 Aceite Motul 4T, 6 Llanta Michelin | Honda | CBR | *(agregar "CBR 250" a Honda)* | ¿Qué CBR? En la lista de Honda no hay ninguna. |
| 2 Pastillas Brembo | Yamaha | R15 | *(agregar "R15" a Yamaha)* | No está en la lista de Yamaha. |
| 2 Pastillas Brembo, 6 Llanta Michelin | Suzuki | Gixxer | **Gixxer 150** | ¿O también la Gixxer SF 250? |
| 3 Filtro K&N | Bajaj | Pulsar | **Pulsar P150** | El producto dice 200cc: ¿es la NS 200? |
| 3 Filtro K&N, 8 Aceite Mobil | Kawasaki | Ninja | **Ninja 500** | El Mobil dice 650cc: ¿Ninja 650? |
| 9 Carburador Pulsar 200 | Bajaj | Pulsar 200 | **NS 200** | ¿Pulsar 200 NS o la clásica de carburador? |
| 10 Bujía Bosch R6 | Bajaj | Pulsar NS 200 | **NS 200** | — |
| 10 Bujía Bosch R6 | Bajaj | RS 200 | *(agregar "RS 200" a Bajaj)* | No está en la lista. |
| 7 Batería Varta | AKT | TT | **TT 200** | El producto dice 125cc: ¿es la TT 125? |
| 11 Balineras | AKT | TTR 200 | TTR 200 (ya coincide) | — |

## Marcas que tienen productos pero no están en el buscador

Agregarlas a `motos.js` **sin modelos** hasta que el dueño diga cuáles
(no se inventan):

| Marca | Modelos que usan los productos |
|---|---|
| BMW | G310R, F850GS |
| Benelli | TNT |
| TVS | Apache |
| Hero | Xpulse |
| Victory | Cali |

Cuando el dueño confirme, los modelos se cambian desde el panel (formulario del
repuesto) o con una actualización a la base, y se agregan a `motos.js`.

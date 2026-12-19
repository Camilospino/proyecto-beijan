import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { ANIOS, CILINDRAJES, MARCAS_MOTO, MODELOS_POR_MARCA } from '../../data/motos';
import { CATEGORIAS, PRODUCTOS, nombreCategoria } from '../../data/productos';
import { enlaceWhatsApp } from '../../config/tienda';

const palabras = (texto) =>
  String(texto).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+/).filter(Boolean);

// El catálogo guarda modelos cortos ("FZ", "Gixxer", "Pulsar 200"). Un modelo
// del catálogo le sirve al elegido si sus palabras son el comienzo del nombre
// elegido: "FZ" sirve para "FZ 3.0", pero "Pulsar 200" no sirve para "Pulsar P150".
const modeloCoincide = (delCatalogo, elegido) => {
  const a = palabras(delCatalogo);
  const b = palabras(elegido);
  return a.length <= b.length && a.every((p, i) => p === b[i]);
};

// Busca en el catálogo. El año y el cilindraje todavía no filtran porque los
// productos no traen ese dato.
const buscarCompatibles = (marca, modelo) => {
  const deLaMarca = PRODUCTOS.filter((p) => p.marcaMoto.includes(marca));
  const modeloCatalogo = deLaMarca.flatMap((p) => p.modelo).find((m) => modeloCoincide(m, modelo));
  if (modeloCatalogo) {
    const delModelo = deLaMarca.filter((p) => p.modelo.includes(modeloCatalogo));
    return { productos: delModelo, exacto: true, modeloCatalogo };
  }
  return { productos: deLaMarca, exacto: false, modeloCatalogo: null };
};

function Campo({ etiqueta, valor, opciones, onChange }) {
  const id = useId();
  return (
    <div className="k-campo">
      <label htmlFor={id} className="k-mono">
        {etiqueta}
      </label>
      <select id={id} value={valor} onChange={(e) => onChange(e.target.value)} className="k-select">
        {opciones.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

export default function MotoSearch() {
  const [marca, setMarca] = useState(MARCAS_MOTO[0]);
  const [modelo, setModelo] = useState(MODELOS_POR_MARCA[MARCAS_MOTO[0]][0]);
  const [anio, setAnio] = useState(ANIOS[0]);
  const [cilindraje, setCilindraje] = useState(CILINDRAJES[0]);
  const [resultado, setResultado] = useState(null);

  // Cualquier cambio esconde el resultado anterior.
  const cambiar = (poner) => (valor) => {
    poner(valor);
    setResultado(null);
  };

  const cambiarMarca = (valor) => {
    setMarca(valor);
    setModelo(MODELOS_POR_MARCA[valor][0]);
    setResultado(null);
  };

  const buscar = (e) => {
    e.preventDefault();
    setResultado({ marca, modelo, anio, ...buscarCompatibles(marca, modelo) });
  };

  return (
    <section id="buscar" className="k-wrap k-seccion k-aparece">
      <div className="k-buscador">
        <p className="k-mono">Buscador · 4 pasos</p>
        <h2 className="k-titulo k-titulo--seccion">
          Busca por
          <span className="k-rojo">tu moto.</span>
        </h2>
        <p className="k-cabecera__texto">
          Elige marca, modelo, año y cilindraje. Te mostramos los repuestos que tenemos para tu moto.
        </p>

        <form className="k-buscador__form" onSubmit={buscar}>
          <Campo etiqueta="Marca" valor={marca} opciones={MARCAS_MOTO} onChange={cambiarMarca} />
          <Campo etiqueta="Modelo" valor={modelo} opciones={MODELOS_POR_MARCA[marca]} onChange={cambiar(setModelo)} />
          <Campo etiqueta="Año" valor={anio} opciones={ANIOS} onChange={cambiar(setAnio)} />
          <Campo etiqueta="Cilindraje" valor={cilindraje} opciones={CILINDRAJES} onChange={cambiar(setCilindraje)} />
          <button type="submit" className="k-btn k-btn--azul k-buscador__boton">
            Ver repuestos
          </button>
        </form>

        <div aria-live="polite">{resultado && <Resultado {...resultado} />}</div>
      </div>
    </section>
  );
}

function Resultado({ marca, modelo, anio, productos, exacto, modeloCatalogo }) {
  const moto = `${marca} ${modelo} · ${anio}`;

  if (productos.length === 0) {
    const whatsapp = enlaceWhatsApp(`Hola, busco repuestos para una ${marca} ${modelo} ${anio}.`);
    return (
      <div className="k-resultado">
        <span className="k-resultado__punto k-resultado__punto--gris" aria-hidden="true" />
        <p>
          Todavía no tenemos repuestos registrados para <strong>{moto}</strong>.{' '}
          {whatsapp ? (
            <a href={whatsapp} target="_blank" rel="noreferrer" className="k-enlace">
              Escríbenos y te lo buscamos →
            </a>
          ) : (
            'Escríbenos y te lo buscamos.'
          )}
        </p>
      </div>
    );
  }

  const filtro = new URLSearchParams({ marcaMoto: marca });
  if (modeloCatalogo) filtro.append('modelo', modeloCatalogo);
  const categorias = CATEGORIAS.filter((c) => productos.some((p) => p.categoria === c.id));

  return (
    <div className="k-resultado">
      <span className="k-resultado__punto" aria-hidden="true" />
      <div>
        <p>
          {exacto ? 'Repuestos compatibles con ' : `No tenemos piezas registradas para ese modelo exacto. Estos son para `}
          <strong>{exacto ? moto : marca}</strong>
        </p>
        <div className="k-chips">
          {categorias.map((c) => (
            <Link key={c.id} to={`/products?${filtro}&categoria=${c.id}`} className="k-chip">
              {nombreCategoria(c.id)}
            </Link>
          ))}
          <Link to={`/products?${filtro}`} className="k-enlace">
            Ver {productos.length} {productos.length === 1 ? 'repuesto' : 'repuestos'} →
          </Link>
        </div>
      </div>
    </div>
  );
}

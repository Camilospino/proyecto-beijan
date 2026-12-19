import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { ANIOS, CILINDRAJES, MARCAS_MOTO, MODELOS_POR_MARCA } from '../../data/motos';
import { CATEGORIAS, PRODUCTOS, nombreCategoria } from '../../data/productos';
import { enlaceWhatsApp } from '../../config/tienda';
import { guardarMoto, leerMotoGuardada, modeloCoincide, olvidarMoto, useMiMoto } from '../../data/miMoto';
import '../../styles/mi-moto.css';

// Marca y modelo con que arranca el buscador: los de la moto guardada si
// existen en esta lista; si no, los primeros.
const inicio = () => {
  const m = leerMotoGuardada();
  const marca = m && MODELOS_POR_MARCA[m.marca] ? m.marca : MARCAS_MOTO[0];
  const modelos = MODELOS_POR_MARCA[marca];
  const modelo = (m?.marca === marca && modelos.find((x) => modeloCoincide(x, m.modelo))) || modelos[0];
  return { marca, modelo };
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
  const [marca, setMarca] = useState(() => inicio().marca);
  const [modelo, setModelo] = useState(() => inicio().modelo);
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
    guardarMoto(marca, modelo);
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

        <div aria-live="polite">
          {resultado && <Resultado {...resultado} />}
          <MotoGuardada />
        </div>
      </div>
    </section>
  );
}

// "Guardamos tu moto": desde ahí la tienda le marca qué repuestos le sirven.
function MotoGuardada() {
  const moto = useMiMoto();
  if (!moto) return null;
  return (
    <p className="k-moto-guardada">
      <i className="bi bi-check-circle-fill" aria-hidden="true" />
      <span>
        Tu moto: <strong>{moto.marca} {moto.modelo}</strong>. En el catálogo te marcamos qué repuestos le sirven.
      </span>
      <button type="button" className="k-enlace" onClick={olvidarMoto}>
        Olvidar
      </button>
    </p>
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

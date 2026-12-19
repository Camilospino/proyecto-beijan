import { MARCAS_MOTO } from '../../data/motos';

export default function Intro() {
  return (
    <section className="k-intro k-wrap">
      <p className="k-mono">
        Repuestos para motos · {MARCAS_MOTO.length} marcas · Busca por modelo exacto
      </p>
      <h1 className="k-titulo k-intro__titulo">
        Cada pieza de tu moto,
        <span className="k-rojo">en un solo giro.</span>
      </h1>
      <a href="#buscar" className="k-btn k-btn--borde">
        Buscar por mi moto <span aria-hidden="true">↓</span>
      </a>
    </section>
  );
}

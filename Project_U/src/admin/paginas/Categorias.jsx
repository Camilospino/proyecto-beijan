import { useState } from 'react';
import { api } from '../api';
import { useAdmin } from '../datos';
import { useToast } from '../toast';
import { Topbar } from '../ui';

function NombreEditable({ categoria }) {
  const { cambiar, conGuardado } = useAdmin();
  const avisar = useToast();
  const [valor, setValor] = useState(null);
  const [ok, setOk] = useState(0);

  const guardar = async () => {
    if (valor === null) return;
    const nombre = valor.trim();
    setValor(null);
    if (!nombre || nombre === categoria.nombre) return;
    try {
      const { categoria: nueva } = await conGuardado(() => api('PATCH', `/admin/categorias/${categoria.id}`, { nombre }));
      cambiar('categorias', (l) => l.map((c) => (c.id === nueva.id ? nueva : c)));
      setOk(Date.now());
      avisar(`La categoría ahora se llama ${nueva.nombre}`);
    } catch (e) {
      avisar(e.message, { tipo: 'error' });
    }
  };

  return (
    <div className="adm-celda-nombre">
      <input
        className="adm-input"
        value={valor ?? categoria.nombre}
        onFocus={() => setValor(categoria.nombre)}
        onChange={(e) => setValor(e.target.value.slice(0, 60))}
        onBlur={guardar}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        aria-label={`Nombre de la categoría ${categoria.nombre}`}
      />
      {ok > 0 && <i key={ok} className="bi bi-check-circle-fill adm-ok" aria-hidden="true" />}
    </div>
  );
}

export default function Categorias() {
  const { categorias, productos, cambiar, conGuardado } = useAdmin();
  const avisar = useToast();

  const mover = async (i, paso) => {
    const lista = [...categorias];
    const j = i + paso;
    [lista[i], lista[j]] = [lista[j], lista[i]];
    const antes = categorias;
    cambiar('categorias', () => lista);
    try {
      const { categorias: nuevas } = await conGuardado(() => api('PUT', '/admin/categorias/orden', { ids: lista.map((c) => c.id) }));
      cambiar('categorias', () => nuevas);
      avisar(`${lista[j].nombre} quedó en el puesto ${j + 1}`);
    } catch (e) {
      cambiar('categorias', () => antes);
      avisar(e.message, { tipo: 'error' });
    }
  };

  return (
    <>
      <Topbar ruta="CATEGORÍAS" titulo="Categorías" />
      <div className="adm-pagina">
        <div className="adm-dos-columnas adm-entra">
          <section className="adm-tarjeta adm-tabla-caja" aria-label="Categorías">
            <div className="adm-tabla-scroll">
              <table className="adm-tabla">
                <thead>
                  <tr>
                    <th>Orden</th>
                    <th>Nombre</th>
                    <th>Repuestos</th>
                    <th>
                      <span className="adm-oculto">Mover</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {categorias.map((c, i) => (
                    <tr key={c.id}>
                      <td className="adm-orden">{String(i + 1).padStart(2, '0')}</td>
                      <td>
                        <NombreEditable categoria={c} />
                      </td>
                      <td className="adm-texto-2">{productos.filter((p) => p.categoria === c.id).length}</td>
                      <td>
                        <div className="adm-flechas">
                          <button type="button" className="adm-icono" disabled={i === 0} onClick={() => mover(i, -1)} aria-label={`Subir ${c.nombre}`}>
                            <i className="bi bi-arrow-up" aria-hidden="true" />
                          </button>
                          <button type="button" className="adm-icono" disabled={i === categorias.length - 1} onClick={() => mover(i, 1)} aria-label={`Bajar ${c.nombre}`}>
                            <i className="bi bi-arrow-down" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="adm-tabla-pie">
              <span>El nombre se guarda al salir de la casilla.</span>
              <span>Las categorías no se crean ni se borran aquí: su código va en las direcciones del catálogo.</span>
            </p>
          </section>

          <aside className="adm-lado-fijo">
            <p className="adm-mono">Vista previa · barra del catálogo</p>
            <div className="adm-tarjeta">
              <div className="adm-pildoras">
                <span>Todos</span>
                {categorias.map((c) => (
                  <span key={c.id}>{c.nombre}</span>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

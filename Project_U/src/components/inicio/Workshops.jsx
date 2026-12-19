import { useEffect, useMemo, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CIUDAD, PUNTOS } from '../../config/tienda';

const escapar = (texto) =>
  String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Pin propio (en vez del ícono azul de Leaflet) para que crezca y lata cuando
// su taller está activo.
const pin = (punto, activo) =>
  L.divIcon({
    className: 'k-pin-contenedor',
    html: `<span class="k-pin${activo ? ' is-activo' : ''}">
      <span class="k-pin__anillo"></span><span class="k-pin__punto"></span>
      <span class="k-pin__etiqueta">${escapar(punto.nombre)}</span></span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

// Al cargar, encuadra todos los puntos. Luego centra el que se elija.
function Encuadre({ activo }) {
  const map = useMap();
  useEffect(() => {
    if (PUNTOS.length > 1) map.fitBounds(PUNTOS.map((p) => p.coords), { padding: [60, 60] });
  }, [map]);
  useEffect(() => {
    if (activo !== null) map.panTo(PUNTOS[activo].coords, { animate: true });
  }, [map, activo]);
  return null;
}

export default function Workshops() {
  const [activo, setActivo] = useState(0);
  const [elegido, setElegido] = useState(null);
  const iconos = useMemo(() => PUNTOS.map((p, i) => pin(p, i === activo)), [activo]);

  const elegir = (i) => {
    setActivo(i);
    setElegido(i);
  };

  return (
    <section id="talleres" className="k-wrap k-seccion k-aparece">
      <h2 className="k-titulo k-titulo--seccion">
        ¿No quieres instalarla?
        <span className="k-rojo">Te la ponen cerca.</span>
      </h2>

      <div className="k-talleres">
        <ul className="k-talleres__lista">
          {PUNTOS.map((p, i) => (
            <li key={p.nombre}>
              <button
                type="button"
                className={`k-taller ${i === activo ? 'is-activo' : ''}`}
                onMouseEnter={() => setActivo(i)}
                onFocus={() => setActivo(i)}
                onClick={() => elegir(i)}
                aria-pressed={i === activo}
              >
                <span className="k-taller__numero">{String(i + 1).padStart(2, '0')}</span>
                <span>
                  <strong>{p.nombre}</strong>
                  <span className="k-taller__dir">
                    {p.direccion} · {p.ciudad}
                  </span>
                  {p.especialidades?.length > 0 && (
                    <span className="k-mono k-taller__esp">{p.especialidades.join(' · ')}</span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div className="k-mapa">
          <MapContainer
            center={PUNTOS[0]?.coords ?? [4.6, -74.08]}
            zoom={13}
            scrollWheelZoom={false}
            className="k-mapa__leaflet"
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />
            <Encuadre activo={elegido} />
            {PUNTOS.map((p, i) => (
              <Marker
                key={p.nombre}
                position={p.coords}
                icon={iconos[i]}
                title={p.nombre}
                zIndexOffset={i === activo ? 1000 : 0}
                eventHandlers={{ click: () => setActivo(i), mouseover: () => setActivo(i) }}
              />
            ))}
          </MapContainer>
          <p className="k-mono k-mapa__leyenda">Mapa · {CIUDAD}</p>
        </div>
      </div>
    </section>
  );
}

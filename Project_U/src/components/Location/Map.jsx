import { MapContainer, TileLayer, Marker, Popup, Rectangle, useMap, useMapEvent } from 'react-leaflet';
import { useEffect, useState, useCallback, useMemo } from 'react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet default icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Constants
const POSITION_CLASSES = {
  bottomleft: 'leaflet-bottom leaflet-left',
  bottomright: 'leaflet-bottom leaflet-right',
  topleft: 'leaflet-top leaflet-left',
  topright: 'leaflet-top leaflet-right',
};

const BOUNDS_STYLE = { weight: 1, color: '#0051ff', fillOpacity: 0.1 };
const DEFAULT_CENTER = [4.60971, -74.08175]; // Bogotá
const DEFAULT_ZOOM = 6;

// City categories for organization
const CITIES = {
  BOGOTA: 'Bogotá',
  MEDELLIN: 'Medellín',
  CALI: 'Cali',
  CARTAGENA: 'Cartagena',
  SANTA_MARTA: 'Santa Marta',
  BARRANQUILLA: 'Barranquilla',
  PEREIRA: 'Pereira',
  ARMENIA: 'Armenia',
  MANIZALES: 'Manizales',
};

// Locations data organized by city
const LOCATIONS_DATA = [
  // Bogotá
  {
    nombre: 'Monserrate',
    coords: [4.6057, -74.0551],
    city: CITIES.BOGOTA,
    description: 'Santuario en lo alto con vistas panorámicas de la ciudad',
  },
  {
    nombre: 'Museo del Oro',
    coords: [4.6010, -74.0721],
    city: CITIES.BOGOTA,
    description: 'Museo con la colección de oro precolombino más grande del mundo',
  },
  {
    nombre: 'Plaza de Bolívar',
    coords: [4.5981, -74.0760],
    city: CITIES.BOGOTA,
    description: 'Plaza principal de la ciudad rodeada de edificios históricos',
  },
  
  // Medellín
  {
    nombre: 'Plaza Botero',
    coords: [6.2536, -75.5680],
    city: CITIES.MEDELLIN,
    description: 'Plaza con esculturas del artista Fernando Botero',
  },
  {
    nombre: 'Pueblito Paisa',
    coords: [6.2445, -75.5833],
    city: CITIES.MEDELLIN,
    description: 'Réplica de un pueblo tradicional antioqueño',
  },
  {
    nombre: 'Parque Arví',
    coords: [6.2886, -75.5094],
    city: CITIES.MEDELLIN,
    description: 'Parque ecológico con senderos y actividades al aire libre',
  },
  
  // Cali
  {
    nombre: 'Cristo Rey',
    coords: [3.4106, -76.5681],
    city: CITIES.CALI,
    description: 'Estatua de Cristo similar a la de Río de Janeiro',
  },
  {
    nombre: 'Zoológico de Cali',
    coords: [3.4316, -76.5503],
    city: CITIES.CALI,
    description: 'Uno de los zoológicos más importantes de Colombia',
  },
  {
    nombre: 'Iglesia La Ermita',
    coords: [3.4516, -76.5320],
    city: CITIES.CALI,
    description: 'Iglesia neogótica con arquitectura única',
  },
  
  // Cartagena
  {
    nombre: 'Castillo de San Felipe de Barajas',
    coords: [10.4220, -75.5460],
    city: CITIES.CARTAGENA,
    description: 'Fortaleza colonial española del siglo XVII',
  },
  {
    nombre: 'Torre del Reloj',
    coords: [10.4236, -75.5472],
    city: CITIES.CARTAGENA,
    description: 'Entrada principal al centro histórico',
  },
  {
    nombre: 'Plaza de Santo Domingo',
    coords: [10.4231, -75.5520],
    city: CITIES.CARTAGENA,
    description: 'Plaza histórica con restaurantes y la escultura de Botero',
  },
  
  // Santa Marta
  {
    nombre: 'Parque de los Novios',
    coords: [11.2412, -74.2112],
    city: CITIES.SANTA_MARTA,
    description: 'Plaza central con vida nocturna',
  },
  {
    nombre: 'Quinta de San Pedro Alejandrino',
    coords: [11.2475, -74.1884],
    city: CITIES.SANTA_MARTA,
    description: 'Lugar donde murió Simón Bolívar',
  },
  {
    nombre: 'Bahía de Santa Marta',
    coords: [11.2393, -74.2110],
    city: CITIES.SANTA_MARTA,
    description: 'Hermosa bahía con playas y vistas al mar',
  },
  
  // Barranquilla
  {
    nombre: 'Malecón del Río',
    coords: [10.9853, -74.8079],
    city: CITIES.BARRANQUILLA,
    description: 'Paseo junto al río Magdalena',
  },
  {
    nombre: 'Museo del Caribe',
    coords: [10.9868, -74.7814],
    city: CITIES.BARRANQUILLA,
    description: 'Museo interactivo sobre la cultura caribeña',
  },
  {
    nombre: 'Plaza de la Paz',
    coords: [10.9876, -74.7819],
    city: CITIES.BARRANQUILLA,
    description: 'Plaza central donde se realizan eventos importantes',
  },
  
  // Pereira
  {
    nombre: 'Plaza de Bolívar',
    coords: [4.8133, -75.6961],
    city: CITIES.PEREIRA,
    description: 'Plaza principal con el Monumento al Bolívar Desnudo',
  },
  {
    nombre: 'Bioparque Ukumarí',
    coords: [4.7905, -75.6904],
    city: CITIES.PEREIRA,
    description: 'Parque temático y zoológico con flora y fauna nacional',
  },
  {
    nombre: 'Catedral de Nuestra Señora de la Pobreza',
    coords: [4.8143, -75.6946],
    city: CITIES.PEREIRA,
    description: 'Catedral principal de la ciudad',
  },
  
  // Armenia
  {
    nombre: 'Parque de la Vida',
    coords: [4.5343, -75.6789],
    city: CITIES.ARMENIA,
    description: 'Parque recreativo con actividades al aire libre',
  },
  {
    nombre: 'Plaza Bolívar de Armenia',
    coords: [4.5346, -75.6725],
    city: CITIES.ARMENIA,
    description: 'Plaza central con monumentos históricos',
  },
  {
    nombre: 'Estadio Centenario',
    coords: [4.5203, -75.6893],
    city: CITIES.ARMENIA,
    description: 'Estadio principal de la ciudad',
  },
  
  // Manizales
  {
    nombre: 'Catedral Basílica de Manizales',
    coords: [5.0689, -75.5173],
    city: CITIES.MANIZALES,
    description: 'Impresionante catedral con arquitectura neogótica',
  },
  {
    nombre: 'Monumento a Los Colonizadores',
    coords: [5.0663, -75.5267],
    city: CITIES.MANIZALES,
    description: 'Monumento que homenajea a los fundadores de la ciudad',
  },
  {
    nombre: 'Cable Aéreo Torre del Cable',
    coords: [5.0587, -75.4922],
    city: CITIES.MANIZALES,
    description: 'Estación del teleférico con vistas panorámicas',
  },
];

/**
 * Component that tracks and displays the user's current location
 */
function LiveLocationMarker() {
  const [position, setPosition] = useState(null);
  const [error, setError] = useState(null);
  const map = useMap();

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Tu navegador no soporta geolocalización');
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const coords = [pos.coords.latitude, pos.coords.longitude];
        setPosition(coords);
        map.setView(coords, map.getZoom());
        setError(null);
      },
      (err) => {
        console.error('Error de geolocalización:', err);
        setError('No se pudo acceder a tu ubicación');
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [map]);

  const userIcon = new L.Icon({
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

  return (
    <>
      {position && (
        <Marker position={position} icon={userIcon}>
          <Popup>
            <div className="location-popup">
              <h3>¡Estás aquí!</h3>
              <p>Lat: {position[0].toFixed(4)}, Lng: {position[1].toFixed(4)}</p>
            </div>
          </Popup>
        </Marker>
      )}
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}
    </>
  );
}

/**
 * Component that displays the main map's viewport boundaries on the minimap
 */
function MinimapBounds({ parentMap, zoom }) {
  const minimap = useMap();
  const [bounds, setBounds] = useState(parentMap.getBounds());

  const onClick = useCallback((e) => {
    parentMap.setView(e.latlng, parentMap.getZoom());
  }, [parentMap]);

  useMapEvent('click', onClick);

  const onChange = useCallback(() => {
    setBounds(parentMap.getBounds());
    minimap.setView(parentMap.getCenter(), zoom);
  }, [minimap, parentMap, zoom]);

  useEffect(() => {
    parentMap.on('move', onChange);
    parentMap.on('zoom', onChange);
    return () => {
      parentMap.off('move', onChange);
      parentMap.off('zoom', onChange);
    };
  }, [parentMap, onChange]);

  return <Rectangle bounds={bounds} pathOptions={BOUNDS_STYLE} />;
}

/**
 * Component that renders a minimap in the corner of the main map
 */
function MinimapControl({ position = 'topright', zoom = 0 }) {
  const parentMap = useMap();
  const mapCenter = useMemo(() => parentMap.getCenter(), [parentMap]);

  const minimap = useMemo(() => (
    <MapContainer
      style={{ 
        height: 100, 
        width: 100,
        border: '2px solid rgba(0, 0, 0, 0.2)',
        borderRadius: '4px',
        boxShadow: '0 1px 5px rgba(0, 0, 0, 0.4)'
      }}
      center={mapCenter}
      zoom={zoom}
      dragging={false}
      doubleClickZoom={false}
      scrollWheelZoom={false}
      attributionControl={false}
      zoomControl={false}
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <MinimapBounds parentMap={parentMap} zoom={zoom} />
    </MapContainer>
  ), [mapCenter, parentMap, zoom]);

  const positionClass = POSITION_CLASSES[position] || POSITION_CLASSES.topright;

  return (
    <div className={positionClass}>
      <div className="leaflet-control leaflet-bar" style={{ margin: '10px' }}>
        {minimap}
      </div>
    </div>
  );
}



/**
 * Custom marker component with enhanced popup
 */
function LocationMarker({ location }) {
  return (
    <Marker position={location.coords}>
      <Popup>
        <div className="location-popup">
          <h3>{location.nombre}</h3>
          <p><strong>Ciudad:</strong> {location.city}</p>
          <p>{location.description}</p>
        </div>
      </Popup>
    </Marker>
  );
}

/**
 * Main map component
 */
export default function MapaTuristicoColombia() {
  const [mapReady, setMapReady] = useState(false);

  return (
    <div className="map-container">
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={DEFAULT_ZOOM}
        style={{ 
          height: '60vh', 
          width: '99.9%', 
          borderRadius: '8px',
          boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)'
        }}
        whenReady={() => setMapReady(true)}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        
        {mapReady && (
          <>
            <LiveLocationMarker />
            {LOCATIONS_DATA.map((location, index) => (
              <LocationMarker key={index} location={location} />
            ))}
            <MinimapControl position="bottomright" zoom={0} />
          </>
        )}
      </MapContainer>
      <div className="map-footer">
        {/*<p>Datos actualizados: {new Date().toLocaleDateString()}</p>*/}
      </div>
    </div>
  );
}
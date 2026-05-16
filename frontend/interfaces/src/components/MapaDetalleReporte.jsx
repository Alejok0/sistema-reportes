import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function MapaDetalleReporte({ ubicacion }) {
  const lat = Number(ubicacion.latitud);
  const lng = Number(ubicacion.longitud);

  return (
    <div className="mb-3">
      <p>
        {ubicacion.direccion || "Sin dirección"}
        {ubicacion.colonia ? ` - ${ubicacion.colonia}` : ""}
      </p>

      <MapContainer
        center={[lat, lng]}
        zoom={16}
        style={{ height: "320px", width: "100%" }}
      >
        <TileLayer
          attribution="OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <Marker position={[lat, lng]}>
          <Popup>
            {ubicacion.direccion || "Ubicación del reporte"}
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}

export default MapaDetalleReporte;
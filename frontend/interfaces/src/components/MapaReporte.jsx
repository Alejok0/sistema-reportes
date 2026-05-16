import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function SelectorMapa({ setForm, obtenerDireccion }) {
  useMapEvents({
    click(e) {
      obtenerDireccion(e.latlng.lat, e.latlng.lng, setForm);
    }
  });

  return null;
}

function MapaReporte({ lat, lng, form, setForm, obtenerDireccion }) {
  return (
    <div className="mb-3">
      <MapContainer center={[lat, lng]} zoom={15} style={{ height: "350px", width: "100%" }}>
        <TileLayer
          attribution="OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <SelectorMapa setForm={setForm} obtenerDireccion={obtenerDireccion} />

        {form.latitud && form.longitud && (
          <Marker position={[Number(form.latitud), Number(form.longitud)]} />
        )}
      </MapContainer>

      <small className="text-muted">
        Haz clic en el mapa para seleccionar la ubicación del reporte.
      </small>
    </div>
  );
}

export default MapaReporte;
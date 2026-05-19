import { useEffect, useState } from "react";
import api from "../services/api";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function InicioResponsable() {
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
  const departamentoId = usuario.departamentoId || 1;

  const [cargando, setCargando] = useState(false);
  const [puntos, setPuntos] = useState([]);

  const cargar = async () => {
    try {
      setCargando(true);

      const resIncidencias = await api.get("http://localhost:8080/incidencias");
      const resReportes = await api.get("http://localhost:8080/reportes");
      const resRelaciones = await api.get("http://localhost:8080/reporte-incidencia");
      const resUbicaciones = await api.get("http://localhost:8080/ubicaciones");

      const incidenciasArea = resIncidencias.data.filter(
        (i) => Number(i.departamentoId) === Number(departamentoId)
      );

      const puntosMapa = incidenciasArea.map((incidencia) => {
        const relaciones = resRelaciones.data.filter(
          (r) => Number(r.incidenciaId) === Number(incidencia.id)
        );

        const reporte = resReportes.data.find(
          (r) => Number(r.id) === Number(relaciones[0]?.reporteId)
        );

        const ubicacion = resUbicaciones.data.find(
          (u) => Number(u.id) === Number(reporte?.ubicacionId)
        );

        if (!ubicacion?.latitud || !ubicacion?.longitud) return null;

        return {
          incidencia,
          reporte,
          ubicacion
        };
      }).filter(Boolean);

      setPuntos(puntosMapa);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const centro = puntos.length > 0
    ? [Number(puntos[0].ubicacion.latitud), Number(puntos[0].ubicacion.longitud)]
    : [17.5515, -99.5007];

  return (
    <div>
      <h2>Panel del responsable</h2>

      <p className="text-muted">
        Mapa de incidencias asignadas al área y resumen del personal en campo.
      </p>

      {cargando && (
        <div className="text-center my-4">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-2">Cargando...</p>
        </div>
      )}

      {!cargando && (
        <>
          <div className="row mb-3">
            <div className="col-md-4">
              <div className="card card-body">
                <h5>Total asignadas</h5>
                <h2>{puntos.length}</h2>
</div>
</div>

            <div className="col-md-4">
              <div className="card card-body">
                <h5>En proceso</h5>
                <h2>
                  {puntos.filter((p) => p.incidencia.estado === "EN_PROCESO").length}
                </h2>
</div>
</div>

            <div className="col-md-4">
              <div className="card card-body">
                <h5>Resueltas</h5>
                <h2>
                  {puntos.filter((p) => p.incidencia.estado === "RESUELTO").length}
                </h2>
</div>
</div>
</div>

          <div className="card card-body">
            <MapContainer
              center={centro}
              zoom={14}
              style={{ height: "500px", width: "100%" }}
            >
              <TileLayer
                attribution="OpenStreetMap"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {puntos.map((p) => (
                <Marker
                  key={p.incidencia.id}
                  position={[
                    Number(p.ubicacion.latitud),
                    Number(p.ubicacion.longitud)
                  ]}
                >
                  <Popup>
                    <strong>Incidencia #{p.incidencia.id}</strong>
                    <br />
                    Estado: {p.incidencia.estado}
                    <br />
                    Descripción: {p.reporte?.descripcion || "Sin descripción"}
                    <br />
                    Dirección: {p.ubicacion.direccion || "Sin dirección"}
                    <br />
                    Colonia: {p.ubicacion.colonia || "Sin colonia"}
                    <br />
                    Coordenadas: {p.ubicacion.latitud}, {p.ubicacion.longitud}
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
</div>

          {puntos.length === 0 && (
            <div className="alert alert-info mt-3">
              No hay incidencias con ubicación asignadas a tu área.
</div>
          )}
</>
      )}
</div>
  );
}

export default InicioResponsable;

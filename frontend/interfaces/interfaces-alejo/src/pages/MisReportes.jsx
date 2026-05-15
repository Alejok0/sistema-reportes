import { useEffect, useState } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function MisReportes() {
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");

  const [reportes, setReportes] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [ubicaciones, setUbicaciones] = useState([]);
  const [motivos, setMotivos] = useState({});
  const [detalle, setDetalle] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [busqueda, setBusqueda] = useState("");

  const cargar = async () => {
    try {
      setCargando(true);

      const resReportes = await axios.get("http://localhost:8082/reportes");
      const resMotivos = await axios.get("http://localhost:8082/reportes/motivos-cierre");
      const resUsuarios = await axios.get("http://localhost:8081/usuarios");
      const resUbicaciones = await axios.get("http://localhost:8084/ubicaciones");

      const mapaMotivos = {};
      resMotivos.data.forEach((m) => {
        mapaMotivos[m.id] = m.descripcion;
      });

      const rol = String(usuario.rol || "").toUpperCase();

      const datos = resReportes.data.filter((r) => {
        const estado = String(r.estado || "").toUpperCase();

        const estadoPermitido =
          estado === "EN_PROCESO" ||
          estado === "CERRADO";

        if (!estadoPermitido) return false;

        if (rol.includes("CIUDADANO")) {
          return Number(r.usuarioId) === Number(usuario.id);
        }

        return true;
      });

      setMotivos(mapaMotivos);
      setUsuarios(resUsuarios.data);
      setUbicaciones(resUbicaciones.data);
      setReportes(datos);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const formatearFecha = (fecha) => {
    if (!fecha) return "";
    const d = new Date(fecha);

    return d.toLocaleString("es-MX", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const causaCierre = (r) => {
    if (!r.idMotivoCierre) return "";
    return motivos[r.idMotivoCierre] || `Motivo ${r.idMotivoCierre}`;
  };

  const estadoConMotivo = (r) => {
    const motivo = causaCierre(r);
    if (!motivo) return r.estado || "SIN_ESTADO";
    return `${r.estado || "SIN_ESTADO"} - ${motivo}`;
  };

  const nombreUsuario = (usuarioId) => {
    const u = usuarios.find((x) => Number(x.id) === Number(usuarioId));
    if (!u?.nombre) return "Usuario no disponible";
    return u.nombre.split(" ")[0];
  };

  const ubicacionReporte = (ubicacionId) => {
    return ubicaciones.find((u) => Number(u.id) === Number(ubicacionId));
  };

  const reportesFiltrados = reportes.filter((r) => {
    const texto = busqueda.toLowerCase();
    return (
      !texto ||
      String(r.descripcion || "").toLowerCase().includes(texto) ||
      String(r.estado || "").toLowerCase().includes(texto) ||
      estadoConMotivo(r).toLowerCase().includes(texto) ||
      nombreUsuario(r.usuarioId).toLowerCase().includes(texto)
    );
  });

  const ubicacionDetalle = detalle ? ubicacionReporte(detalle.ubicacionId) : null;

  return (
    <div>
      <h2>Mis reportes</h2>

      <p className="text-muted">
        Aquí puedes consultar los reportes que has atendido o cerrado.
      </p>

      <div className="card card-body mb-3">
        <input
          className="form-control"
          placeholder="Buscar por descripción, estado o usuario"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
</div>

      {cargando && (
        <div className="text-center my-4">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-2">Cargando...</p>
        </div>
      )}

      {!cargando && (
        <>
          <table className="table table-bordered table-striped">
            <thead>
              <tr>
                <th>Descripción</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {reportesFiltrados.map((r) => (
                <tr key={r.id}>
                  <td>{r.descripcion}</td>
                  <td>{estadoConMotivo(r)}</td>
                  <td>{formatearFecha(r.fecha || r.fechaCreacion)}</td>
                  <td>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => setDetalle(r)}
                    >
                      Ver detalles
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {reportesFiltrados.length === 0 && (
            <div className="alert alert-info">
              No hay reportes que coincidan con la búsqueda.
</div>
          )}
</>
      )}

      {detalle && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
        >
          <div className="modal-dialog modal-xl modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Detalle del reporte</h5>
                <button
                  className="btn-close"
                  onClick={() => setDetalle(null)}
                ></button>
</div>

              <div className="modal-body">
                <p><strong>Reportó:</strong> {nombreUsuario(detalle.usuarioId)}</p>

                <p><strong>Descripción:</strong></p>

                <div className="border rounded p-3 mb-3 bg-light">
                  {detalle.descripcion}
</div>

                <p><strong>Estado:</strong> {estadoConMotivo(detalle)}</p>

                <p>
                  <strong>Fecha:</strong>{" "}
                  {formatearFecha(detalle.fecha || detalle.fechaCreacion)}
                </p>

                {detalle.fechaCierre && (
                  <p>
                    <strong>Fecha de cierre:</strong>{" "}
                    {formatearFecha(detalle.fechaCierre)}
                  </p>
                )}

                <h5>Ubicación</h5>

                {ubicacionDetalle?.latitud && ubicacionDetalle?.longitud ? (
                  <div className="mb-3">
                    <p>
                      {ubicacionDetalle.direccion || "Sin dirección"}
                      {ubicacionDetalle.colonia ? ` - ${ubicacionDetalle.colonia}` : ""}
                    </p>

                    <MapContainer
                      center={[
                        Number(ubicacionDetalle.latitud),
                        Number(ubicacionDetalle.longitud)
                      ]}
                      zoom={16}
                      style={{ height: "320px", width: "100%" }}
                    >
                      <TileLayer
                        attribution="OpenStreetMap"
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />

                      <Marker
                        position={[
                          Number(ubicacionDetalle.latitud),
                          Number(ubicacionDetalle.longitud)
                        ]}
                      >
                        <Popup>
                          {ubicacionDetalle.direccion || "Ubicación del reporte"}
                        </Popup>
                      </Marker>
                    </MapContainer>
</div>
                ) : (
                  <div className="alert alert-warning">
                    No hay ubicación disponible para este reporte.
</div>
                )}

                {detalle.evidenciaRutas && detalle.evidenciaRutas.length > 0 && (
                  <>
                    <h5>Evidencias</h5>

                    <div className="d-flex flex-wrap gap-3">
                      {detalle.evidenciaRutas.map((ruta, index) => (
                        <div
                          key={index}
                          className="border rounded p-2"
                          style={{ width: "220px" }}
                        >
                          <img
                            src={ruta.startsWith("http") ? ruta : `http://localhost:8082${ruta}`}
                            alt={`Evidencia ${index + 1}`}
                            className="img-thumbnail mb-2"
                            style={{
                              width: "100%",
                              height: "140px",
                              objectFit: "cover"
                            }}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />

                          <small className="d-block text-break">
                            {ruta}
                          </small>
</div>
                      ))}
</div>
</>
                )}
</div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setDetalle(null)}
                >
                  Cerrar
                </button>
</div>
</div>
</div>
</div>
      )}
</div>
  );
}

export default MisReportes;

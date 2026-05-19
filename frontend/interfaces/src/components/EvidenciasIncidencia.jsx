import { useEffect, useState } from "react";
import {
  listarEvidenciasIncidencia,
  subirEvidenciaIncidencia,
  urlEvidencia
} from "../api/evidenciasApi";

function EvidenciasIncidencia({ incidenciaId, permitirSubida = true }) {
  const [evidencias, setEvidencias] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [mensaje, setMensaje] = useState("");

  const cargar = async () => {
    if (!incidenciaId) return;

    try {
      setCargando(true);
      const res = await listarEvidenciasIncidencia(incidenciaId);
      setEvidencias(res.data || []);
    } catch {
      setMensaje("No se pudieron cargar las evidencias.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, [incidenciaId]);

  const subir = async (e) => {
    const archivo = e.target.files?.[0];
    if (!archivo || !incidenciaId) return;

    try {
      setSubiendo(true);
      setMensaje("");
      await subirEvidenciaIncidencia(incidenciaId, archivo);
      await cargar();
      setMensaje("Imagen subida correctamente.");
    } catch {
      setMensaje("No se pudo subir la imagen.");
    } finally {
      setSubiendo(false);
      e.target.value = "";
    }
  };

  if (!incidenciaId) {
    return (
      <div className="alert alert-warning">
        Este reporte todavía no tiene incidencia asociada. Valídalo o anéxalo primero para agregar evidencias.
      </div>
    );
  }

  return (
    <div className="mt-3">
      <h5>Evidencias de la incidencia</h5>

      {permitirSubida && (
        <input
          className="form-control mb-3"
          type="file"
          accept="image/*"
          onChange={subir}
          disabled={subiendo}
        />
      )}

      {subiendo && (
        <div className="alert alert-info">Subiendo imagen...</div>
      )}

      {cargando && (
        <div className="alert alert-info">Cargando evidencias...</div>
      )}

      {mensaje && (
        <div className="alert alert-secondary">{mensaje}</div>
      )}

      {!cargando && evidencias.length === 0 && (
        <div className="alert alert-light border">
          Esta incidencia todavía no tiene evidencias.
        </div>
      )}

      <div className="d-flex flex-wrap gap-3">
        {evidencias.map((ev) => (
          <div key={ev.id} className="border rounded p-2" style={{ width: "220px" }}>
            <img
              src={urlEvidencia(ev.urlImagen)}
              alt="Evidencia"
              className="img-thumbnail"
              loading="lazy"
              style={{
                width: "100%",
                height: "140px",
                objectFit: "cover"
              }}
            />

            <small className="d-block text-muted mt-2">
              {ev.fecha || ""}
            </small>
          </div>
        ))}
      </div>
    </div>
  );
}

export default EvidenciasIncidencia;

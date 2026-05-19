import { useEffect, useState } from "react";
import {
  listarComentariosIncidencia,
  crearComentario,
  listarImagenesComentario,
  subirImagenComentario,
  urlImagenComentario
} from "../api/comentariosApi";
import api from "../services/api";

function SeguimientoIncidencia({ incidenciaId }) {
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
  const usuarioId = usuario.usuarioId || usuario.id;

  const [comentarios, setComentarios] = useState([]);
  const [imagenes, setImagenes] = useState({});
  const [mensaje, setMensaje] = useState("");
  const [archivos, setArchivos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [publicando, setPublicando] = useState(false);
  const [error, setError] = useState("");

  const cargar = async () => {
    if (!incidenciaId) return;

    try {
      setCargando(true);
      setError("");

      const res = await listarComentariosIncidencia(incidenciaId);
      const lista = Array.isArray(res.data) ? res.data : [];
      setComentarios(lista);

      const mapa = {};

      for (const c of lista) {
        try {
          const resImgs = await listarImagenesComentario(c.id);
          mapa[c.id] = Array.isArray(resImgs.data) ? resImgs.data : [];
        } catch {
          mapa[c.id] = [];
        }
      }

      setImagenes(mapa);
    } catch (e) {
      console.error(e);
      setError("No se pudo cargar el seguimiento.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, [incidenciaId]);

  const notificarRelacionados = async (texto) => {
    try {
      const [resRel, resReportes] = await Promise.all([
        api.get("/reporte-incidencia"),
        api.get("/reportes")
      ]);

      const relaciones = Array.isArray(resRel.data) ? resRel.data : [];
      const reportes = Array.isArray(resReportes.data) ? resReportes.data : [];

      const idsReportes = relaciones
        .filter((r) => Number(r.incidenciaId) === Number(incidenciaId))
        .map((r) => Number(r.reporteId));

      const reportesRelacionados = reportes.filter((r) =>
        idsReportes.includes(Number(r.id))
      );

      const usuariosDestino = [
        ...new Set(
          reportesRelacionados
            .map((r) => r.usuarioId)
            .filter(Boolean)
            .filter((id) => Number(id) !== Number(usuarioId))
        )
      ];

      for (const idUsuario of usuariosDestino) {
        const reporte = reportesRelacionados.find(
          (r) => Number(r.usuarioId) === Number(idUsuario)
        );

        await api.post("/notificaciones", {
          usuarioId: idUsuario,
          mensaje: `Nuevo seguimiento en tu reporte: ${texto}`,
          reporteId: reporte?.id || null,
          incidenciaId: incidenciaId
        });
      }
    } catch (e) {
      console.error("No se pudieron crear notificaciones:", e.response?.data || e);
    }
  };

  const publicar = async (e) => {
    e.preventDefault();

    if (!mensaje.trim()) return;

    try {
      setPublicando(true);
      setError("");

      const resComentario = await crearComentario({
        incidenciaId,
        usuarioId,
        mensaje
      });

      const comentarioId = resComentario.data.id;

      for (const archivo of archivos) {
        await subirImagenComentario(comentarioId, archivo);
      }

      await notificarRelacionados(mensaje);

      setMensaje("");
      setArchivos([]);
      await cargar();
    } catch (e) {
      console.error(e);
      setError("No se pudo publicar el seguimiento.");
    } finally {
      setPublicando(false);
    }
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return "";
    return new Date(fecha).toLocaleString("es-MX", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div className="mt-2">
      <h5>Seguimiento de la incidencia</h5>

      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={publicar} className="card card-body mb-3">
        <label className="form-label">Agregar actualización</label>

        <textarea
          className="form-control mb-2"
          placeholder="Escribe un comentario o avance..."
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          required
        />

        <input
          className="form-control mb-2"
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => setArchivos(Array.from(e.target.files || []))}
        />

        {archivos.length > 0 && (
          <div className="alert alert-secondary py-2">
            {archivos.length} imagen(es) seleccionada(s)
          </div>
        )}

        <button className="btn btn-primary" disabled={publicando}>
          {publicando ? "Publicando..." : "Publicar seguimiento"}
        </button>
      </form>

      {cargando && <div className="alert alert-info">Cargando seguimiento...</div>}

      {!cargando && comentarios.length === 0 && (
        <div className="alert alert-light border">
          Aún no hay seguimiento para esta incidencia.
        </div>
      )}

      <div className="d-flex flex-column gap-3">
        {comentarios.map((c) => (
          <div key={c.id} className="card shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <strong>Usuario #{c.usuarioId}</strong>
                <small className="text-muted">{formatearFecha(c.fecha)}</small>
              </div>

              <p className="mt-2 mb-3">{c.mensaje}</p>

              {imagenes[c.id]?.length > 0 && (
                <div className="d-flex flex-wrap gap-2">
                  {imagenes[c.id].map((img) => (
                    <a
                      key={img.id}
                      href={urlImagenComentario(img.urlImagen)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <img
                        src={urlImagenComentario(img.urlImagen)}
                        alt="Seguimiento"
                        className="img-thumbnail"
                        loading="lazy"
                        style={{
                          width: "180px",
                          height: "120px",
                          objectFit: "cover"
                        }}
                      />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default SeguimientoIncidencia;

import { useEffect, useState } from "react";
import api from "../services/api";

function MisIncidencias() {
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
  const departamentoId = usuario.departamentoId || 1;

  const [incidencias, setIncidencias] = useState([]);
  const [reportes, setReportes] = useState([]);
  const [relaciones, setRelaciones] = useState([]);
  const [cargando, setCargando] = useState(false);

  const cargar = async () => {
    try {
      setCargando(true);

      const [resInc, resRep, resRel] = await Promise.all([
        api.get("/incidencias"),
        api.get("/reportes"),
        api.get("/reporte-incidencia")
      ]);

      const listaIncidencias = Array.isArray(resInc.data) ? resInc.data : [];

      const finalizadas = listaIncidencias.filter((i) => {
        const estado = String(i.estado || "").toUpperCase();

        return (
          Number(i.departamentoId) === Number(departamentoId) &&
          ["RESUELTO", "FINALIZADO", "CERRADO"].includes(estado)
        );
      });

      setIncidencias(finalizadas);
      setReportes(Array.isArray(resRep.data) ? resRep.data : []);
      setRelaciones(Array.isArray(resRel.data) ? resRel.data : []);
    } catch (error) {
      console.error("Error cargando mis incidencias:", error.response?.data || error);
      setIncidencias([]);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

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

  const reportesDeIncidencia = (incidenciaId) => {
    const idsReportes = relaciones
      .filter((r) => Number(r.incidenciaId) === Number(incidenciaId))
      .map((r) => Number(r.reporteId));

    return reportes.filter((r) => idsReportes.includes(Number(r.id)));
  };

  const descripcionPrincipal = (incidenciaId) => {
    const reps = reportesDeIncidencia(incidenciaId);
    return reps[0]?.descripcion || "Sin descripción";
  };

  const claseEstado = (estado) => {
    const e = String(estado || "").toUpperCase();

    if (e === "RESUELTO") return "bg-success";
    if (e === "FINALIZADO") return "bg-dark";
    if (e === "CERRADO") return "bg-danger";

    return "bg-secondary";
  };

  return (
    <div>
      <h2>Mis incidencias finalizadas</h2>

      <div className="alert alert-info">
        Aquí aparecen las incidencias resueltas, finalizadas o cerradas de tu área.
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
                <th>ID</th>
                <th>Descripción</th>
                <th>Estado</th>
                <th>Departamento</th>
                <th>Reportes vinculados</th>
                <th>Fecha</th>
              </tr>
            </thead>

            <tbody>
              {incidencias.map((i) => (
                <tr key={i.id}>
                  <td>{i.id}</td>
                  <td>{descripcionPrincipal(i.id)}</td>
                  <td>
                    <span className={`badge ${claseEstado(i.estado)}`}>
                      {i.estado}
                    </span>
                  </td>
                  <td>{i.departamentoId}</td>
                  <td>{reportesDeIncidencia(i.id).length}</td>
                  <td>{formatearFecha(i.fechaCreacion)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {incidencias.length === 0 && (
            <div className="alert alert-warning">
              Todavía no hay incidencias finalizadas en tu área.
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default MisIncidencias;

import { useEffect, useState } from "react";
import axios from "axios";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function Home() {
  const [cargando, setCargando] = useState(false);
  const [reportes, setReportes] = useState([]);
  const [incidencias, setIncidencias] = useState([]);
  const [relaciones, setRelaciones] = useState([]);
  const [ubicaciones, setUbicaciones] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);

  const colores = [
    "#dc3545",
    "#0d6efd",
    "#198754",
    "#ffc107",
    "#6f42c1",
    "#fd7e14",
    "#20c997",
    "#6610f2"
  ];

  const cargar = async () => {
    try {
      setCargando(true);

      const resReportes = await axios.get("http://localhost:8082/reportes");
      const resIncidencias = await axios.get("http://localhost:8082/incidencias");
      const resRelaciones = await axios.get("http://localhost:8082/reporte-incidencia");
      const resUbicaciones = await axios.get("http://localhost:8084/ubicaciones");
      const resDepartamentos = await axios.get("http://localhost:8083/gestion/departamentos");

      setReportes(resReportes.data);
      setIncidencias(resIncidencias.data);
      setRelaciones(resRelaciones.data);
      setUbicaciones(resUbicaciones.data);
      setDepartamentos(resDepartamentos.data);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const colorDepartamento = (departamentoId) => {
    if (!departamentoId) return "#6c757d";
    return colores[Number(departamentoId) % colores.length];
  };

  const nombreDepartamento = (id) => {
    const dep = departamentos.find((d) => Number(d.id) === Number(id));
    return dep?.nombre || "Sin dependencia";
  };

  const ubicacionPorId = (id) => {
    return ubicaciones.find((u) => Number(u.id) === Number(id));
  };

  const reportesDeIncidencia = (incidenciaId) => {
    const ids = relaciones
      .filter((r) => Number(r.incidenciaId) === Number(incidenciaId))
      .map((r) => Number(r.reporteId));

    return reportes.filter((r) => ids.includes(Number(r.id)));
  };

  const puntosIncidencias = incidencias
    .map((incidencia) => {
      const reps = reportesDeIncidencia(incidencia.id);
      const reporte = reps[0];
      const ubicacion = ubicacionPorId(reporte?.ubicacionId);

      if (!ubicacion?.latitud || !ubicacion?.longitud) return null;

      return {
        tipo: "incidencia",
        incidencia,
        reporte,
        ubicacion,
        color: colorDepartamento(incidencia.departamentoId)
      };
    })
    .filter(Boolean);

  const reportesSinIncidencia = reportes
    .filter((reporte) => {
      return !relaciones.some((rel) => Number(rel.reporteId) === Number(reporte.id));
    })
    .map((reporte) => {
      const ubicacion = ubicacionPorId(reporte.ubicacionId);

      if (!ubicacion?.latitud || !ubicacion?.longitud) return null;

      return {
        tipo: "reporte",
        reporte,
        ubicacion,
        color: "#6c757d"
      };
    })
    .filter(Boolean);

  const puntos = [...puntosIncidencias, ...reportesSinIncidencia];

  const centro = puntos.length > 0
    ? [Number(puntos[0].ubicacion.latitud), Number(puntos[0].ubicacion.longitud)]
    : [17.5515, -99.5007];

  const incidenciasEnCurso = incidencias.filter((i) => {
    const estado = String(i.estado || "").toUpperCase();
    return estado === "EN_PROCESO" || estado === "EN_ATENCION";
  }).length;

  const reportesPendientes = reportes.filter((r) => {
    const estado = String(r.estado || "").toUpperCase();
    return estado === "REPORTADO" || estado === "EN_REVISION";
  }).length;

  return (
    <div>
      <h2>Dashboard</h2>

      <p className="text-muted">
        Resumen general de reportes e incidencias registradas en el sistema.
      </p>

      {cargando && (
        <div className="text-center my-4">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-2">Cargando...</p>
        </div>
      )}

      {!cargando && (
        <>
          <div className="row mb-4">
            <div className="col-md-3 mb-2">
              <div className="card card-body">
                <h6>Total reportes</h6>
                <h2>{reportes.length}</h2>
</div>
</div>

            <div className="col-md-3 mb-2">
              <div className="card card-body">
                <h6>Reportes pendientes</h6>
                <h2>{reportesPendientes}</h2>
</div>
</div>

            <div className="col-md-3 mb-2">
              <div className="card card-body">
                <h6>Total incidencias</h6>
                <h2>{incidencias.length}</h2>
</div>
</div>

            <div className="col-md-3 mb-2">
              <div className="card card-body">
                <h6>Incidencias en curso</h6>
                <h2>{incidenciasEnCurso}</h2>
</div>
</div>
</div>

          <div className="card card-body mb-4">
            <h5>Mapa general</h5>

            <MapContainer
              center={centro}
              zoom={13}
              style={{ height: "520px", width: "100%" }}
            >
              <TileLayer
                attribution="OpenStreetMap"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {puntos.map((p, index) => (
                <CircleMarker
                  key={index}
                  center={[
                    Number(p.ubicacion.latitud),
                    Number(p.ubicacion.longitud)
                  ]}
                  radius={9}
                  pathOptions={{
                    color: "#ffffff",
                    weight: 3,
                    fillColor: p.color,
                    fillOpacity: 1
                  }}
                >
                  <Popup>
                    {p.tipo === "incidencia" ? (
                      <>
                        <strong>Incidencia #{p.incidencia.id}</strong>
                        <br />
                        Dependencia: {nombreDepartamento(p.incidencia.departamentoId)}
                        <br />
                        Color: {p.color}
                        <br />
                        Estado: {p.incidencia.estado}
                        <br />
                        Reporte base: {p.reporte?.descripcion || "Sin descripción"}
</>
                    ) : (
                      <>
                        <strong>Reporte sin incidencia</strong>
                        <br />
                        Estado: {p.reporte.estado || "SIN_ESTADO"}
                        <br />
                        Descripción: {p.reporte.descripcion}
</>
                    )}

                    <br />
                    Dirección: {p.ubicacion.direccion || "Sin dirección"}
                    <br />
                    Colonia: {p.ubicacion.colonia || "Sin colonia"}
                    <br />
                    Coordenadas: {p.ubicacion.latitud}, {p.ubicacion.longitud}
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
</div>

          <div className="card card-body">
            <h5>Colores por dependencia</h5>

            <div className="d-flex flex-wrap gap-3">
              {departamentos.map((d) => (
                <div key={d.id} className="d-flex align-items-center gap-2">
                  <span
                    style={{
                      display: "inline-block",
                      width: "18px",
                      height: "18px",
                      borderRadius: "50%",
                      background: colorDepartamento(d.id),
                      border: "2px solid #fff",
                      boxShadow: "0 0 4px rgba(0,0,0,.4)"
                    }}
                  ></span>
                  <span>{d.nombre}</span>
</div>
              ))}

              <div className="d-flex align-items-center gap-2">
                <span
                  style={{
                    display: "inline-block",
                    width: "18px",
                    height: "18px",
                    borderRadius: "50%",
                    background: "#6c757d",
                    border: "2px solid #fff",
                    boxShadow: "0 0 4px rgba(0,0,0,.4)"
                  }}
                ></span>
                <span>Reporte sin incidencia</span>
</div>
</div>
</div>
</>
      )}
</div>
  );
}

export default Home;

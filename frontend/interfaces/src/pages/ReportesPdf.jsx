import { useEffect, useMemo, useRef, useState } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend
} from "recharts";

import {
  listarReportes,
  listarIncidencias
} from "../api/incidenciasApi";

function ReportesPdf() {
  const reporteRef = useRef();

  const [reportes, setReportes] = useState([]);
  const [incidencias, setIncidencias] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [resReportes, resIncidencias] = await Promise.all([
        listarReportes(),
        listarIncidencias()
      ]);

      setReportes(resReportes.data || []);
      setIncidencias(resIncidencias.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setCargando(false);
    }
  };

  const colores = [
    "#0d6efd",
    "#198754",
    "#ffc107",
    "#dc3545",
    "#6f42c1",
    "#20c997"
  ];

  const reportesPorEstado = useMemo(() => {
    const mapa = {};

    reportes.forEach((r) => {
      mapa[r.estado] = (mapa[r.estado] || 0) + 1;
    });

    return Object.entries(mapa).map(([name, value]) => ({
      name,
      value
    }));
  }, [reportes]);

  const incidenciasPorEstado = useMemo(() => {
    const mapa = {};

    incidencias.forEach((i) => {
      mapa[i.estado] = (mapa[i.estado] || 0) + 1;
    });

    return Object.entries(mapa).map(([name, value]) => ({
      name,
      value
    }));
  }, [incidencias]);

  const incidenciasPorDepartamento = useMemo(() => {
    const mapa = {};

    incidencias.forEach((i) => {
      const dep = `Depto ${i.departamentoId}`;

      mapa[dep] = (mapa[dep] || 0) + 1;
    });

    return Object.entries(mapa).map(([name, total]) => ({
      name,
      total
    }));
  }, [incidencias]);

  const reportesPorFecha = useMemo(() => {
    const mapa = {};

    reportes.forEach((r) => {
      const fecha = new Date(r.fecha).toLocaleDateString();

      mapa[fecha] = (mapa[fecha] || 0) + 1;
    });

    return Object.entries(mapa).map(([fecha, total]) => ({
      fecha,
      total
    }));
  }, [reportes]);

  const exportarPDF = async () => {
    const canvas = await html2canvas(reporteRef.current, {
      scale: 2
    });

    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");

    const ancho = 190;
    const alto = (canvas.height * ancho) / canvas.width;

    pdf.addImage(imgData, "PNG", 10, 10, ancho, alto);

    pdf.save("reporte-estadistico.pdf");
  };

  if (cargando) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border" />
      </div>
    );
  }

  return (
    <div className="container py-4">

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Panel estadístico PDF</h2>

        <button
          className="btn btn-danger"
          onClick={exportarPDF}
        >
          Descargar PDF
        </button>
      </div>

      <div ref={reporteRef} className="bg-white p-4">

        <div className="row g-3 mb-4">

          <div className="col-md-3">
            <div className="card shadow-sm">
              <div className="card-body">
                <h6>Total reportes</h6>
                <h2>{reportes.length}</h2>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card shadow-sm">
              <div className="card-body">
                <h6>Total incidencias</h6>
                <h2>{incidencias.length}</h2>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card shadow-sm">
              <div className="card-body">
                <h6>En proceso</h6>
                <h2>
                  {
                    incidencias.filter(
                      (i) => i.estado === "EN_PROCESO"
                    ).length
                  }
                </h2>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card shadow-sm">
              <div className="card-body">
                <h6>Resueltas</h6>
                <h2>
                  {
                    incidencias.filter(
                      (i) => i.estado === "RESUELTO"
                    ).length
                  }
                </h2>
              </div>
            </div>
          </div>

        </div>

        <div className="row g-4">

          <div className="col-md-6">
            <div className="card shadow-sm p-3">
              <h5>Reportes por estado</h5>

              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={reportesPorEstado}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={100}
                    label
                  >
                    {reportesPorEstado.map((_, index) => (
                      <Cell
                        key={index}
                        fill={colores[index % colores.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="col-md-6">
            <div className="card shadow-sm p-3">
              <h5>Incidencias por estado</h5>

              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={incidenciasPorEstado}>
                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="name" />
                  <YAxis />

                  <Tooltip />
                  <Legend />

                  <Bar dataKey="value" fill="#0d6efd" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="col-md-6">
            <div className="card shadow-sm p-3">
              <h5>Incidencias por departamento</h5>

              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={incidenciasPorDepartamento}>
                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="name" />
                  <YAxis />

                  <Tooltip />

                  <Bar dataKey="total" fill="#198754" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="col-md-6">
            <div className="card shadow-sm p-3">
              <h5>Reportes por fecha</h5>

              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={reportesPorFecha}>
                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="fecha" />
                  <YAxis />

                  <Tooltip />

                  <Bar dataKey="total" fill="#ffc107" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

export default ReportesPdf;
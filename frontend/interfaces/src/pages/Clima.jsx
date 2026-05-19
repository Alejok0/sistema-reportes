import { useEffect, useState } from "react";
import api from "../services/api";

function Clima() {
  const [clima, setClima] = useState([]);
  const [cargando, setCargando] = useState(false);

  const cargar = async () => {
    try {
      setCargando(true);
      const res = await api.get("http://localhost:8080/clima");
      setClima(res.data);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const evaluarRiesgo = (dia) => {
    const cielo = String(dia.cielo || "").toLowerCase();

    if (
      cielo.includes("tormenta") ||
      cielo.includes("chubasco") ||
      cielo.includes("lluvia fuerte")
    ) {
      return {
        nivel: "Alto",
        porcentaje: 25,
        clase: "danger",
        texto: "No es recomendable enviar personal. Existe riesgo operativo para trabajo en campo."
      };
    }

    if (
      cielo.includes("lluvia") ||
      cielo.includes("precipitación") ||
      cielo.includes("nublado")
    ) {
      return {
        nivel: "Medio",
        porcentaje: 55,
        clase: "warning",
        texto: "Se recomienda precaución. Enviar personal solo si la actividad es necesaria."
      };
    }

    return {
      nivel: "Bajo",
      porcentaje: 90,
      clase: "success",
      texto: "Condiciones aceptables para enviar personal a campo."
    };
  };

  const riesgoGeneral = () => {
    if (clima.some((d) => evaluarRiesgo(d).nivel === "Alto")) {
      return {
        titulo: "Riesgo alto",
        clase: "danger",
        texto: "No es recomendable asignar personal por el pronóstico actual."
      };
    }

    if (clima.some((d) => evaluarRiesgo(d).nivel === "Medio")) {
      return {
        titulo: "Riesgo moderado",
        clase: "warning",
        texto: "La asignación de personal debe hacerse con precaución."
      };
    }

    return {
      titulo: "Riesgo bajo",
      clase: "success",
      texto: "El clima es favorable para asignar personal."
    };
  };

  const riesgo = riesgoGeneral();

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Clima operativo</h2>
          <p className="text-muted mb-0">
            Pronóstico utilizado para decidir si es recomendable enviar personal a campo.
          </p>
        </div>

        <button className="btn btn-primary" onClick={cargar}>
          Actualizar
        </button>
      </div>

      {cargando && (
        <div className="text-center my-5">
          <div className="spinner-border text-primary" role="status"></div>
          <div className="mt-2">Cargando clima...</div>
        </div>
      )}

      {!cargando && (
        <>
          <div className={`alert alert-${riesgo.clase} shadow-sm`}>
            <h4 className="alert-heading">{riesgo.titulo}</h4>
            <p className="mb-0">{riesgo.texto}</p>
          </div>

          <div className="row mb-4">
            {clima.map((d, index) => {
              const r = evaluarRiesgo(d);

              return (
                <div className="col-md-6 col-lg-3 mb-3" key={index}>
                  <div className="card shadow-sm h-100 border-0">
                    <div className={`card-header bg-${r.clase} text-white`}>
                      Día {d.dia}
                    </div>

                    <div className="card-body">
                      <h5 className="card-title">{d.cielo}</h5>

                      <p className="mb-1">
                        <strong>Mínima:</strong> {d.tmin} °C
                      </p>

                      <p className="mb-3">
                        <strong>Máxima:</strong> {d.tmax} °C
                      </p>

                      <div className="mb-2">
                        <strong>Recomendación:</strong> {r.nivel}
                      </div>

                      <div className="progress mb-3" style={{ height: "12px" }}>
                        <div
                          className={`progress-bar bg-${r.clase}`}
                          style={{ width: `${r.porcentaje}%` }}
                        ></div>
                      </div>

                      <small className="text-muted">
                        {r.texto}
                      </small>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h5>Escala de decisión para envío de personal</h5>

              <div className="row mt-3">
                <div className="col-md-4 mb-2">
                  <div className="p-3 rounded border-start border-5 border-success">
                    <strong>Bajo</strong>
                    <p className="mb-0 text-muted">
                      Se puede enviar personal con normalidad.
                    </p>
                  </div>
                </div>

                <div className="col-md-4 mb-2">
                  <div className="p-3 rounded border-start border-5 border-warning">
                    <strong>Medio</strong>
                    <p className="mb-0 text-muted">
                      Enviar solo si es necesario y con precauciones.
                    </p>
                  </div>
                </div>

                <div className="col-md-4 mb-2">
                  <div className="p-3 rounded border-start border-5 border-danger">
                    <strong>Alto</strong>
                    <p className="mb-0 text-muted">
                      No es recomendable asignar personal en campo.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {clima.length === 0 && (
            <div className="alert alert-info mt-3">
              No hay información climática disponible.
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Clima;

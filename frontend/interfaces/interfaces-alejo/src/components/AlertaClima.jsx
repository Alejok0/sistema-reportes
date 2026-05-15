function AlertaClima({ clima, onAbortar, onContinuar }) {
  const diasRiesgo = clima.filter((d) => {
    const cielo = String(d.cielo || "").toLowerCase();

    return (
      cielo.includes("lluvia") ||
      cielo.includes("tormenta") ||
      cielo.includes("chubasco") ||
      cielo.includes("precipitación") ||
      cielo.includes("nublado")
    );
  });

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
    >
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header bg-warning">
            <h5 className="modal-title">
              Advertencia por condiciones climáticas
            </h5>
          </div>

          <div className="modal-body">
            <p>
              El pronóstico indica condiciones climáticas que podrían volver riesgosa
              la asignación de personal en campo.
            </p>

            <table className="table table-bordered">
              <thead>
                <tr>
                  <th>Día</th>
                  <th>Cielo</th>
                  <th>Temperatura mínima</th>
                  <th>Temperatura máxima</th>
                </tr>
              </thead>

              <tbody>
                {diasRiesgo.map((d, index) => (
                  <tr key={index}>
                    <td>{d.dia}</td>
                    <td>{d.cielo}</td>
                    <td>{d.tmin} °C</td>
                    <td>{d.tmax} °C</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="alert alert-warning">
              No es recomendable asignar personal si existe riesgo por lluvia,
              tormenta o condiciones inseguras.
            </div>
          </div>

          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onAbortar}>
              Abortar
            </button>

            <button className="btn btn-danger" onClick={onContinuar}>
              Entiendo los riesgos
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AlertaClima;

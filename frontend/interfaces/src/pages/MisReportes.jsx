import MisReportesCiudadano from "./MisReportesCiudadano";
import MisReportesVerificador from "./MisReportesVerificador";
import Reportes from "./Reportes";

function MisReportes() {
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
  const rol = String(usuario.rol || "").toUpperCase();

  if (rol === "ROLE_CIUDADANO") {
    return <MisReportesCiudadano />;
  }

  if (rol === "ROLE_VERIFICADOR") {
    return <MisReportesVerificador />;
  }

  return <Reportes />;
}

export default MisReportes;

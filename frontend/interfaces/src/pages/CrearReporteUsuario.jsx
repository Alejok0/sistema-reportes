import { lazy, Suspense, useRef, useState } from "react";
import { crearReporte } from "../api/incidenciasApi";
import { crearUbicacion } from "../api/ubicacionesApi";

const MapaReporte = lazy(() => import("../components/MapaReporte"));


async function obtenerDireccion(latitud, longitud, setForm) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&lat=${latitud}&lon=${longitud}`;
    const res = await fetch(url);
    const data = await res.json();
    const address = data.address || {};

    const calleBase =
    address.road ||
    address.pedestrian ||
    address.footway ||
    address.path ||
    address.residential ||
    "";

    const numero = address.house_number || "";

    const direccion =
    calleBase && numero
    ? `${calleBase} #${numero}`
    : calleBase || data.display_name || "Dirección no encontrada";

    const colonia =
    address.neighbourhood ||
    address.suburb ||
    address.quarter ||
    address.hamlet ||
    address.residential ||
    address.city_district ||
    address.locality ||
    "Colonia no encontrada";

    setForm((prev) => ({
      ...prev,
      latitud,
      longitud,
      direccion,
      colonia
    }));
  } catch {
    setForm((prev) => ({
      ...prev,
      latitud,
      longitud,
      direccion: "No se pudo obtener dirección",
      colonia: "No se pudo obtener colonia"
    }));
  }
}

function CrearReporteUsuario() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");

  const [toast, setToast] = useState({
    visible: false,
    mensaje: "",
    tipo: "success"
  });


  const [mostrarMapa, setMostrarMapa] = useState(false);
  const [preview, setPreview] = useState([]);
  const [modoEvidencia, setModoEvidencia] = useState("");
  const [camaraActiva, setCamaraActiva] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const [form, setForm] = useState({
    descripcion: "",
    latitud: "",
    longitud: "",
    direccion: "",
    colonia: "",
    evidenciaArchivos: [],
    evidenciaRutas: []
  });

  const limpiarEvidencias = () => {
    preview.forEach((src) => URL.revokeObjectURL(src));

    setForm((prev) => ({
      ...prev,
      evidenciaArchivos: [],
      evidenciaRutas: []
    }));

    setPreview([]);
  };

  const cerrarCamara = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setCamaraActiva(false);
  };

  const cambiarModo = (modo) => {
    limpiarEvidencias();
    setModoEvidencia(modo);

    if (modo !== "camara-pc") {
      cerrarCamara();
    }
  };

  const agregarArchivos = (archivosNuevos) => {
    const rutas = archivosNuevos.map((archivo, index) => {
      const nombreSeguro = archivo.name.replaceAll(" ", "_");
      return `/imagenes_reportes/reporte-${Date.now()}-${index}-${nombreSeguro}`;
    });

    const previews = archivosNuevos.map((archivo) => URL.createObjectURL(archivo));

    setForm((prev) => ({
      ...prev,
      evidenciaArchivos: [...prev.evidenciaArchivos, ...archivosNuevos],
      evidenciaRutas: [...prev.evidenciaRutas, ...rutas]
    }));

    setPreview((prev) => [...prev, ...previews]);
  };

  const seleccionarImagenes = (e) => {
    const archivos = Array.from(e.target.files || []);
    if (archivos.length === 0) return;

    agregarArchivos(archivos);
    e.target.value = "";
  };

  const abrirCamaraPC = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        alert("Tu navegador no permite abrir cámara web. Usa la opción Tomar foto desde teléfono.");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      setCamaraActiva(true);
    } catch {
      alert("No se pudo abrir la cámara web. Revisa permisos del navegador.");
    }
  };

  const tomarFotoPC = () => {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;

        const archivo = new File([blob], `foto-${Date.now()}.jpg`, {
          type: "image/jpeg"
        });

        agregarArchivos([archivo]);
      },
      "image/jpeg",
      0.8
      );
  };

  const eliminarImagen = (index) => {
    const previewEliminar = preview[index];
    if (previewEliminar) URL.revokeObjectURL(previewEliminar);

    setForm((prev) => ({
      ...prev,
      evidenciaArchivos: prev.evidenciaArchivos.filter((_, i) => i !== index),
      evidenciaRutas: prev.evidenciaRutas.filter((_, i) => i !== index)
    }));

    setPreview((prev) => prev.filter((_, i) => i !== index));
  };

  const usarUbicacionActual = () => {
    if (!navigator.geolocation) {
      alert("Tu navegador no soporta geolocalización");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        obtenerDireccion(
          position.coords.latitude,
          position.coords.longitude,
          setForm
          );
      },
      () => {
        alert("No se pudo obtener la ubicación");
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 60000
      }
      );
  };

  const guardar = async (e) => {
    e.preventDefault();

    if (enviando) return;

    try {
      setEnviando(true);

      const ubicacionRes = await crearUbicacion({
        latitud: Number(form.latitud),
        longitud: Number(form.longitud),
        direccion: form.direccion,
        colonia: form.colonia
      });

      const ubicacionId = ubicacionRes.data.id;

      await crearReporte({
        usuarioId: usuario.usuarioId || usuario.id,
        ubicacionId,
        descripcion: form.descripcion
      });

      cerrarCamara();
      limpiarEvidencias();

      setToast({
  visible: true,
  mensaje: "Reporte enviado correctamente",
  tipo: "success"
});

setTimeout(() => {
  setToast((prev) => ({
    ...prev,
    visible: false
  }));
}, 3000);

      setForm({
        descripcion: "",
        latitud: "",
        longitud: "",
        direccion: "",
        colonia: "",
        evidenciaArchivos: [],
        evidenciaRutas: []
      });

      setModoEvidencia("");
      setMostrarMapa(false);
    } catch {
      setToast({
  visible: true,
  mensaje: "No se pudo enviar el reporte",
  tipo: "danger"
});

setTimeout(() => {
  setToast((prev) => ({
    ...prev,
    visible: false
  }));
}, 3000);
    } finally {
      setEnviando(false);
    }
  };

  const lat = form.latitud ? Number(form.latitud) : 17.5515;
  const lng = form.longitud ? Number(form.longitud) : -99.5007;

  return (
    <div>
      <h2>Crear reporte ciudadano</h2>

      {toast.visible && (
        <div
          className="position-fixed top-0 end-0 p-3"
          style={{ zIndex: 9999 }}
        >
          <div className={`toast show text-white bg-${toast.tipo}`}>
            <div className="d-flex align-items-center">
              <div className="toast-body">
                {toast.mensaje}
              </div>

              <button
                type="button"
                className="btn-close btn-close-white me-2 m-auto"
                onClick={() =>
                  setToast((prev) => ({
                    ...prev,
                    visible: false
                  }))
                }
              />
            </div>
          </div>
        </div>
      )}

      

      <form onSubmit={guardar} className="card card-body mb-4">
        <label className="form-label">Descripción del problema</label>
        <textarea
          className="form-control mb-3"
          name="descripcion"
          placeholder="Describe el problema"
          value={form.descripcion}
          onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
          required
        />

        <h5>Ubicación</h5>

        <div className="row mb-3">
          <div className="col-md-6 mb-2">
            <button
              type="button"
              className="btn btn-outline-primary w-100"
              onClick={usarUbicacionActual}
            >
              Usar mi ubicación actual
            </button>
          </div>

          <div className="col-md-6 mb-2">
            <button
              type="button"
              className="btn btn-outline-success w-100"
              onClick={() => setMostrarMapa((prev) => !prev)}
            >
              {mostrarMapa ? "Ocultar mapa" : "Seleccionar del mapa"}
            </button>
          </div>
        </div>

        {mostrarMapa && (
          <Suspense fallback={<div className="alert alert-info">Cargando mapa...</div>}>
            <MapaReporte
              lat={lat}
              lng={lng}
              form={form}
              setForm={setForm}
              obtenerDireccion={obtenerDireccion}
            />
          </Suspense>
          )}

        <div className="row">
          <div className="col-md-6 mb-2">
            <input
              className="form-control"
              placeholder="Latitud"
              value={form.latitud}
              readOnly
              required
            />
          </div>

          <div className="col-md-6 mb-2">
            <input
              className="form-control"
              placeholder="Longitud"
              value={form.longitud}
              readOnly
              required
            />
          </div>

          <div className="col-md-8 mb-2">
            <input
              className="form-control"
              placeholder="Dirección"
              value={form.direccion}
              readOnly
              required
            />
          </div>

          <div className="col-md-4 mb-2">
            <input
              className="form-control"
              placeholder="Colonia"
              value={form.colonia}
              readOnly
              required
            />
          </div>
        </div>

        <h5 className="mt-3">Evidencia</h5>

        <div className="row mb-3">
          <div className="col-md-4 mb-2">
            <button
              type="button"
              className={`btn w-100 ${modoEvidencia === "archivo" ? "btn-primary" : "btn-outline-primary"}`}
              onClick={() => cambiarModo("archivo")}
            >
              Subir imágenes
            </button>
          </div>

          <div className="col-md-4 mb-2">
            <button
              type="button"
              className={`btn w-100 ${modoEvidencia === "telefono" ? "btn-success" : "btn-outline-success"}`}
              onClick={() => cambiarModo("telefono")}
            >
              Tomar foto desde teléfono
            </button>
          </div>

          <div className="col-md-4 mb-2">
            <button
              type="button"
              className={`btn w-100 ${modoEvidencia === "camara-pc" ? "btn-dark" : "btn-outline-dark"}`}
              onClick={() => cambiarModo("camara-pc")}
            >
              Cámara web PC
            </button>
          </div>
        </div>

        {modoEvidencia === "archivo" && (
          <input
            className="form-control mb-3"
            type="file"
            accept="image/*"
            multiple
            onChange={seleccionarImagenes}
            />
            )}

        {modoEvidencia === "telefono" && (
          <input
            className="form-control mb-3"
            type="file"
            accept="image/*"
            capture="environment"
            onChange={seleccionarImagenes}
            />
            )}

        {modoEvidencia === "camara-pc" && (
          <div className="border rounded p-3 mb-3">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-100 mb-2"
              style={{ maxHeight: "350px", background: "#000" }}
            />

            <div className="d-flex gap-2">
              {!camaraActiva && (
                <button type="button" className="btn btn-success" onClick={abrirCamaraPC}>
                  Iniciar cámara web
                </button>
                )}

              {camaraActiva && (
                <>
                <button type="button" className="btn btn-primary" onClick={tomarFotoPC}>
                  Tomar foto
                </button>

                <button type="button" className="btn btn-secondary" onClick={cerrarCamara}>
                  Cerrar cámara
                </button>
                </>
                )}
            </div>
          </div>
          )}

        {form.evidenciaRutas.length > 0 && (
          <div className="mb-2">
            {form.evidenciaRutas.map((ruta, index) => (
              <input key={index} className="form-control mb-2" value={ruta} readOnly />
              ))}
          </div>
          )}

        {preview.length > 0 && (
          <div className="d-flex flex-wrap gap-3 mb-3">
            {preview.map((src, index) => (
              <div key={src} className="border rounded p-2 text-center" style={{ width: "200px" }}>
                <img
                  src={src}
                  alt={`Vista previa ${index + 1}`}
                  className="img-thumbnail mb-2"
                  loading="lazy"
                  style={{ maxHeight: "140px", width: "100%", objectFit: "cover" }}
                />

                <button
                  type="button"
                  className="btn btn-danger btn-sm w-100"
                  onClick={() => eliminarImagen(index)}
                >
                  Quitar imagen
                </button>
              </div>
              ))}
          </div>
          )}

        <button className="btn btn-primary" disabled={enviando}>
          {enviando ? "Enviando..." : "Enviar reporte"}
        </button>
      </form>
    </div>
    );
}

export default CrearReporteUsuario;
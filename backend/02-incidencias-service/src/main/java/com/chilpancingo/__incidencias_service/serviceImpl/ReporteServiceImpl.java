package com.chilpancingo.__incidencias_service.serviceImpl;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.chilpancingo.__incidencias_service.client.UbicacionClient;
import com.chilpancingo.__incidencias_service.dto.*;
import com.chilpancingo.__incidencias_service.entity.*;
import com.chilpancingo.__incidencias_service.mapper.ReporteMapper;
import com.chilpancingo.__incidencias_service.repository.BitacoraRepository;
import com.chilpancingo.__incidencias_service.repository.EvidenciaReporteRepository;
import com.chilpancingo.__incidencias_service.repository.HistorialRepository;
import com.chilpancingo.__incidencias_service.repository.IncidenciaRepository;
import com.chilpancingo.__incidencias_service.repository.MotivoCierreRepository;
import com.chilpancingo.__incidencias_service.repository.ReporteIncidenciaRepository;
import com.chilpancingo.__incidencias_service.repository.ReporteRepository;
import com.chilpancingo.__incidencias_service.service.ReporteService;
import com.chilpancingo.__incidencias_service.util.EstadosReporte;

@Service
public class ReporteServiceImpl implements ReporteService {
	
	@Autowired
	private BitacoraRepository bitacoraRepository;
	
	@Autowired
	private UbicacionClient ubicacionClient;

    @Autowired
    private HistorialRepository historialRepository;

    @Autowired
    private EvidenciaReporteRepository evidenciaReporteRepository;

    @Autowired
    private MotivoCierreRepository motivoCierreRepository;

    @Autowired
    private ReporteRepository reporteRepository;

    @Autowired
    private IncidenciaRepository incidenciaRepository;

    @Autowired
    private ReporteIncidenciaRepository reporteIncidenciaRepository;

    @Override
    public ReporteResponse crearReporte(ReporteRequest request) {

        Reporte reporte = new Reporte();
        reporte.setUsuarioId(request.getUsuarioId());
        reporte.setUbicacionId(request.getUbicacionId());
        reporte.setDescripcion(request.getDescripcion());
        reporte.setEstado(EstadosReporte.REPORTADO);
        reporte.setFecha(LocalDateTime.now());

        reporte = reporteRepository.save(reporte);

        if (request.getEvidenciaRutas() != null) {
            for (String ruta : request.getEvidenciaRutas()) {
                EvidenciaReporte evidencia = new EvidenciaReporte();
                evidencia.setReporteId(reporte.getId());
                evidencia.setRuta(ruta);
                evidenciaReporteRepository.save(evidencia);
            }
        }

        List<EvidenciaReporte> evidencias =
                evidenciaReporteRepository.findByReporteId(reporte.getId());

        return ReporteMapper.toResponse(reporte, evidencias);
    }

    @Override
    public ReporteResponse actualizar(Long id, ReporteRequest request) {

        Reporte reporte = reporteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reporte no encontrado"));

        reporte.setDescripcion(request.getDescripcion());

        if (request.getEstado() != null) {
            reporte.setEstado(request.getEstado());
        }

        reporte = reporteRepository.save(reporte);

        return ReporteMapper.toResponse(reporte, obtenerEvidencias(reporte.getId()));
    }

    @Override
    public ReporteResponse validarComoIncidencia(Long reporteId, ValidarReporteRequest request) {

        Reporte reporte = reporteRepository.findById(reporteId)
                .orElseThrow(() -> new RuntimeException("Reporte no encontrado"));

        List<ReporteIncidencia> relaciones =
                reporteIncidenciaRepository.findByReporteId(reporteId);

        Incidencia incidencia;

        if (relaciones.isEmpty()) {

            incidencia = new Incidencia();
            incidencia.setTipoIncidenciaId(request.getTipoIncidenciaId());
            incidencia.setDepartamentoId(request.getDepartamentoId());
            incidencia.setEstado(EstadosReporte.VALIDADO);
            incidencia.setFechaCreacion(LocalDateTime.now());

            incidencia = incidenciaRepository.save(incidencia);

            ReporteIncidencia relacion = new ReporteIncidencia();
            relacion.setReporteId(reporte.getId());
            relacion.setIncidenciaId(incidencia.getId());

            reporteIncidenciaRepository.save(relacion);

        } else {

            ReporteIncidencia relacion = relaciones.get(0);

            incidencia = incidenciaRepository.findById(relacion.getIncidenciaId())
                    .orElseThrow(() -> new RuntimeException("Incidencia no encontrada"));

            incidencia.setTipoIncidenciaId(request.getTipoIncidenciaId());
            incidencia.setDepartamentoId(request.getDepartamentoId());
            incidencia.setEstado(EstadosReporte.VALIDADO);

            incidenciaRepository.save(incidencia);
        }

        String estadoAnterior = reporte.getEstado();

        reporte.setEstado(
                request.getNuevoEstado() != null ? request.getNuevoEstado() : EstadosReporte.VALIDADO
        );

        reporteRepository.save(reporte);

        Historial historial = new Historial();
        historial.setIncidenciaId(incidencia.getId());
        historial.setEstadoAnterior(estadoAnterior);
        historial.setEstadoNuevo(reporte.getEstado());
        historial.setUsuarioId(request.getUsuarioId());
        historial.setFecha(LocalDateTime.now());

        historialRepository.save(historial);

        List<EvidenciaReporte> evidencias =
                evidenciaReporteRepository.findByReporteId(reporte.getId());
        
        registrarBitacora(
                request.getUsuarioId(),
                "VALIDAR",
                "Validó el reporte como incidencia",
                reporte.getId(),
                incidencia.getId()
        );

        return ReporteMapper.toResponse(reporte, evidencias);
    }

    @Override
    public List<ReporteResponse> obtenerPorIncidencia(Long incidenciaId) {

        incidenciaRepository.findById(incidenciaId)
                .orElseThrow(() -> new RuntimeException("Incidencia no encontrada"));

        List<ReporteIncidencia> relaciones =
                reporteIncidenciaRepository.findByIncidenciaId(incidenciaId);

        return relaciones.stream()
                .map(rel -> reporteRepository.findById(rel.getReporteId())
                        .orElseThrow(() -> new RuntimeException("Reporte no encontrado")))
                .map(reporte -> ReporteMapper.toResponse(
                        reporte,
                        obtenerEvidencias(reporte.getId())
                ))
                .toList();
    }

    @Override
    public List<ReporteResponse> listar() {
        return reporteRepository.findAll()
                .stream()
                .map(reporte -> ReporteMapper.toResponse(
                        reporte,
                        obtenerEvidencias(reporte.getId())
                ))
                .toList();
    }

    
    @Override
    public List<ReporteResponse> listarPorVerificador(Long usuarioId) {

        List<Long> ids =
                bitacoraRepository.findIdsReportesAtendidosPorUsuario(usuarioId);

        return reporteRepository.findAll()
                .stream()
                .filter(r -> ids.contains(r.getId()))
                .map(r -> ReporteMapper.toResponse(
                        r,
                        evidenciaReporteRepository.findByReporteId(r.getId())
                ))
                .toList();
    }


@Override
    public ReporteResponse obtener(Long id) {

        Reporte reporte = reporteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reporte no encontrado"));

        return ReporteMapper.toResponse(reporte, obtenerEvidencias(reporte.getId()));
    }

    @Override
    public void eliminar(Long id) {

        Reporte reporte = reporteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reporte no encontrado"));

        List<ReporteIncidencia> relaciones =
                reporteIncidenciaRepository.findByReporteId(id);

        reporteIncidenciaRepository.deleteAll(relaciones);

        List<EvidenciaReporte> evidencias =
                evidenciaReporteRepository.findByReporteId(id);

        evidenciaReporteRepository.deleteAll(evidencias);

        reporteRepository.delete(reporte);
    }

    @Override
    public ReporteResponse cambiarEstado(Long id, CambioEstadoRequest request) {

        Reporte reporte = reporteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reporte no encontrado"));

        String estadoAnterior = reporte.getEstado();

        reporte.setEstado(request.getNuevoEstado());
        reporte = reporteRepository.save(reporte);

        List<ReporteIncidencia> relaciones =
                reporteIncidenciaRepository.findByReporteId(id);

        if (!relaciones.isEmpty()) {
            ReporteIncidencia rel = relaciones.get(0);

            Historial historial = new Historial();
            historial.setIncidenciaId(rel.getIncidenciaId());
            historial.setEstadoAnterior(estadoAnterior);
            historial.setEstadoNuevo(request.getNuevoEstado());
            historial.setUsuarioId(request.getUsuarioId());
            historial.setFecha(LocalDateTime.now());

            historialRepository.save(historial);
        }

        List<EvidenciaReporte> evidencias =
                evidenciaReporteRepository.findByReporteId(reporte.getId());
        
        registrarBitacora(
                request.getUsuarioId(),
                "CAMBIAR_ESTADO",
                "Cambió el estado del reporte de " + estadoAnterior + " a " + request.getNuevoEstado(),
                reporte.getId(),
                relaciones.isEmpty() ? null : relaciones.get(0).getIncidenciaId()
        );

        return ReporteMapper.toResponse(reporte, evidencias);
    }

    @Override
    public ReporteResponse cerrar(Long id, CerrarReporteRequest request) {

        Reporte reporte = reporteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reporte no encontrado"));

        reporte.setEstado(EstadosReporte.CERRADO);
        reporte.setIdMotivoCierre(request.getMotivoId());
        reporte.setFechaCierre(LocalDateTime.now());

        reporte = reporteRepository.save(reporte);
        
        registrarBitacora(
                request.getUsuarioId(),
                "CERRAR",
                "Cerró el reporte con motivo " + request.getMotivoId(),
                reporte.getId(),
                null
        );

        return ReporteMapper.toResponse(reporte, obtenerEvidencias(reporte.getId()));
    }

    @Override
    public List<MotivoCierre> listarMotivosCierre() {
        return motivoCierreRepository.findAll();
    }

    private List<EvidenciaReporte> obtenerEvidencias(Long reporteId) {
        return evidenciaReporteRepository.findByReporteId(reporteId);
    }
    
    private double calcularDistanciaMetros(
            double lat1,
            double lon1,
            double lat2,
            double lon2
    ) {
        final int RADIO_TIERRA = 6371000;

        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);

        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1))
                * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2)
                * Math.sin(lonDistance / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return RADIO_TIERRA * c;
    }
    
    @Override
    public List<IncidenciaCercanaResponse> buscarIncidenciasCercanas(Long reporteId, Double radioMetros) {

        Reporte reporte = reporteRepository.findById(reporteId)
                .orElseThrow(() -> new RuntimeException("Reporte no encontrado"));

        UbicacionResponse ubicacionReporte =
                ubicacionClient.obtenerUbicacion(reporte.getUbicacionId());

        List<Incidencia> incidencias = incidenciaRepository.findAll();

        return incidencias.stream()
                .map(incidencia -> {

                    List<ReporteIncidencia> relaciones =
                            reporteIncidenciaRepository.findByIncidenciaId(incidencia.getId());

                    if (relaciones.isEmpty()) {
                        return null;
                    }

                    ReporteIncidencia relacion = relaciones.get(0);

                    Reporte reporteRelacionado = reporteRepository.findById(relacion.getReporteId())
                            .orElse(null);

                    if (reporteRelacionado == null || reporteRelacionado.getUbicacionId() == null) {
                        return null;
                    }

                    UbicacionResponse ubicacionIncidencia =
                            ubicacionClient.obtenerUbicacion(reporteRelacionado.getUbicacionId());

                    double distancia = calcularDistanciaMetros(
                            ubicacionReporte.getLatitud(),
                            ubicacionReporte.getLongitud(),
                            ubicacionIncidencia.getLatitud(),
                            ubicacionIncidencia.getLongitud()
                    );

                    if (distancia > radioMetros) {
                        return null;
                    }

                    IncidenciaCercanaResponse response = new IncidenciaCercanaResponse();
                    response.setIncidenciaId(incidencia.getId());
                    response.setReporteRelacionadoId(reporteRelacionado.getId());
                    response.setUbicacionId(ubicacionIncidencia.getId());
                    response.setTipoIncidenciaId(incidencia.getTipoIncidenciaId());
                    response.setDepartamentoId(incidencia.getDepartamentoId());
                    response.setEstado(incidencia.getEstado());
                    response.setFechaCreacion(incidencia.getFechaCreacion());
                    response.setDistanciaMetros(distancia);
                    response.setDireccion(ubicacionIncidencia.getDireccion());
                    response.setColonia(ubicacionIncidencia.getColonia());

                    return response;
                })
                .filter(item -> item != null)
                .toList();
    }
    
    @Override
    public ReporteResponse anexarReporteAIncidencia(Long reporteId, Long incidenciaId) {

        Reporte reporte = reporteRepository.findById(reporteId)
                .orElseThrow(() -> new RuntimeException("Reporte no encontrado"));

        Incidencia incidencia = incidenciaRepository.findById(incidenciaId)
                .orElseThrow(() -> new RuntimeException("Incidencia no encontrada"));

        if (reporteIncidenciaRepository.existsByReporteId(reporteId)) {
            throw new RuntimeException("El reporte ya está asociado a una incidencia");
        }

        ReporteIncidencia relacion = new ReporteIncidencia();
        relacion.setReporteId(reporte.getId());
        relacion.setIncidenciaId(incidencia.getId());

        reporteIncidenciaRepository.save(relacion);

        reporte.setEstado(EstadosReporte.VALIDADO);
        reporteRepository.save(reporte);

        List<EvidenciaReporte> evidencias =
                evidenciaReporteRepository.findByReporteId(reporte.getId());

        return ReporteMapper.toResponse(reporte, evidencias);
    }
    
    private void registrarBitacora(
            Long usuarioId,
            String accion,
            String descripcion,
            Long reporteId,
            Long incidenciaId
    ) {
        Bitacora b = new Bitacora();
        b.setUsuarioId(usuarioId);
        b.setModulo("REPORTES");
        b.setAccion(accion);
        b.setDescripcion(descripcion);
        b.setReporteId(reporteId);
        b.setIncidenciaId(incidenciaId);
        b.setFecha(LocalDateTime.now());

        bitacoraRepository.save(b);
    }
   
}
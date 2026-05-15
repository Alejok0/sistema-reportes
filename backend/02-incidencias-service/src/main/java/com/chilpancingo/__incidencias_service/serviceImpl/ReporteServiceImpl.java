package com.chilpancingo.__incidencias_service.serviceImpl;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.chilpancingo.__incidencias_service.dto.*;
import com.chilpancingo.__incidencias_service.entity.*;
import com.chilpancingo.__incidencias_service.mapper.ReporteMapper;
import com.chilpancingo.__incidencias_service.repository.EvidenciaReporteRepository;
import com.chilpancingo.__incidencias_service.repository.HistorialRepository;
import com.chilpancingo.__incidencias_service.repository.IncidenciaRepository;
import com.chilpancingo.__incidencias_service.repository.MotivoCierreRepository;
import com.chilpancingo.__incidencias_service.repository.ReporteIncidenciaRepository;
import com.chilpancingo.__incidencias_service.repository.ReporteRepository;
import com.chilpancingo.__incidencias_service.service.ReporteService;

@Service
public class ReporteServiceImpl implements ReporteService {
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
		

	    // 1. Crear incidencia automática para que el front no mande incidenciaId
	    Incidencia incidencia = new Incidencia();
	    incidencia.setTipoIncidenciaId(1L); // Por clasificar
	    incidencia.setDepartamentoId(1L);   // Por asignar
	    incidencia.setEstado("EN_PROCESO");
	    incidencia.setFechaCreacion(LocalDateTime.now());

	    incidencia = incidenciaRepository.save(incidencia);

	    // 2. Crear reporte
	    Reporte reporte = new Reporte();
	    reporte.setUsuarioId(request.getUsuarioId());
	    reporte.setUbicacionId(request.getUbicacionId());
	    reporte.setDescripcion(request.getDescripcion());
	    reporte.setEstado("REPORTADO");
	    reporte.setFecha(LocalDateTime.now());

	    reporte = reporteRepository.save(reporte);
	    
	 // Guardar evidencias
	    if (request.getEvidenciaRutas() != null) {

	        for (String ruta : request.getEvidenciaRutas()) {

	            EvidenciaReporte evidencia = new EvidenciaReporte();

	            evidencia.setReporteId(reporte.getId());
	            evidencia.setRuta(ruta);

	            evidenciaReporteRepository.save(evidencia);
	        }
	    }

	    // 3. Relacionar reporte con incidencia
	    ReporteIncidencia relacion = new ReporteIncidencia();
	    relacion.setReporteId(reporte.getId());
	    relacion.setIncidenciaId(incidencia.getId());

	    reporteIncidenciaRepository.save(relacion);

	    ReporteResponse response = ReporteMapper.toResponse(reporte);

	    response.setEvidenciaRutas(
	        evidenciaReporteRepository.findByReporteId(reporte.getId())
	            .stream()
	            .map(EvidenciaReporte::getRuta)
	            .toList()
	    );

	    return response;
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

	    List<EvidenciaReporte> evidencias =
	            evidenciaReporteRepository.findByReporteId(reporte.getId());

	    return ReporteMapper.toResponse(reporte, evidencias);
	}
	
	@Override
	public ReporteResponse validarComoIncidencia(Long reporteId, ValidarReporteRequest request) {

	    Reporte reporte = reporteRepository.findById(reporteId)
	            .orElseThrow(() -> new RuntimeException("Reporte no encontrado"));

	    ReporteIncidencia relacion = reporteIncidenciaRepository.findByReporteId(reporteId)
	            .stream()
	            .findFirst()
	            .orElseThrow(() -> new RuntimeException("El reporte no tiene incidencia relacionada"));

	    Incidencia incidencia = incidenciaRepository.findById(relacion.getIncidenciaId())
	            .orElseThrow(() -> new RuntimeException("Incidencia no encontrada"));

	    incidencia.setTipoIncidenciaId(request.getTipoIncidenciaId());
	    incidencia.setDepartamentoId(request.getDepartamentoId());
	    incidencia.setEstado("EN_PROCESO");
	    incidenciaRepository.save(incidencia);

	    reporte.setEstado(
	            request.getNuevoEstado() != null ? request.getNuevoEstado() : "EN_PROCESO"
	    );
	    reporteRepository.save(reporte);

	    Historial historial = new Historial();
	    historial.setIncidenciaId(incidencia.getId());
	    historial.setEstadoAnterior("REPORTADO");
	    historial.setEstadoNuevo("EN_PROCESO");
	    historial.setUsuarioId(request.getUsuarioId());
	    historial.setFecha(LocalDateTime.now());
	    historialRepository.save(historial);

	    return ReporteMapper.toResponse(reporte);
	}
	
	@Override
	public List<ReporteResponse> obtenerPorIncidencia(Long incidenciaId) {

	    // Validar que exista la incidencia
	    incidenciaRepository.findById(incidenciaId)
	            .orElseThrow(() -> new RuntimeException("Incidencia no encontrada"));

	    // Obtener relaciones
	    List<ReporteIncidencia> relaciones =
	            reporteIncidenciaRepository.findByIncidenciaId(incidenciaId);

	    // Convertir a reportes
	    return relaciones.stream()
	            .map(rel -> reporteRepository.findById(rel.getReporteId())
	                    .orElseThrow(() -> new RuntimeException("Reporte no encontrado")))
	            .map(ReporteMapper::toResponse)
	            .toList();
	}

	@Override
	public List<ReporteResponse> listar() {
	    return reporteRepository.findAll()
	            .stream()
	            .map(ReporteMapper::toResponse)
	            .toList();
	}

	@Override
	public ReporteResponse obtener(Long id) {
	    Reporte r = reporteRepository.findById(id)
	            .orElseThrow(() -> new RuntimeException("Reporte no encontrado"));
	    return ReporteMapper.toResponse(r);
	}

	@Override
	public void eliminar(Long id) {

	    // opcional: validar que exista
	    Reporte r = reporteRepository.findById(id)
	            .orElseThrow(() -> new RuntimeException("Reporte no encontrado"));

	    // eliminar relación primero
	    List<ReporteIncidencia> relaciones =
	            reporteIncidenciaRepository.findByReporteId(id);

	    reporteIncidenciaRepository.deleteAll(relaciones);

	    // eliminar reporte
	    reporteRepository.deleteById(id);
	}

	@Override
	public ReporteResponse cambiarEstado(Long id, CambioEstadoRequest request) {

	    Reporte r = reporteRepository.findById(id)
	            .orElseThrow(() -> new RuntimeException("Reporte no encontrado"));

	    String estadoAnterior = r.getEstado();
	    r.setEstado(request.getNuevoEstado());

	    reporteRepository.save(r);

	    // obtener incidencia relacionada
	    ReporteIncidencia rel = reporteIncidenciaRepository.findByReporteId(id)
	            .stream()
	            .findFirst()
	            .orElseThrow(() -> new RuntimeException("Relación no encontrada"));

	    // guardar historial
	    Historial h = new Historial();
	    h.setIncidenciaId(rel.getIncidenciaId());
	    h.setEstadoAnterior(estadoAnterior);
	    h.setEstadoNuevo(request.getNuevoEstado());
	    h.setUsuarioId(request.getUsuarioId());
	    h.setFecha(LocalDateTime.now());

	    //historialRepository.save(h);

	    return ReporteMapper.toResponse(r);
	}

	@Override
	public ReporteResponse cerrar(Long id, CerrarReporteRequest request) {

	    Reporte r = reporteRepository.findById(id)
	            .orElseThrow(() -> new RuntimeException("Reporte no encontrado"));

	    r.setEstado("CERRADO");
	    r.setIdMotivoCierre(request.getMotivoId());
	    r.setFechaCierre(LocalDateTime.now());

	    reporteRepository.save(r);

	    return ReporteMapper.toResponse(r);
	}

	@Override
	public List<MotivoCierre> listarMotivosCierre() {
	    return motivoCierreRepository.findAll();
	}
	
}
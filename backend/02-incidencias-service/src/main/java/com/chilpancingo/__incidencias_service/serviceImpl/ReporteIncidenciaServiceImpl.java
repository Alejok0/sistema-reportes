package com.chilpancingo.__incidencias_service.serviceImpl;

import com.chilpancingo.__incidencias_service.dto.ReporteIncidenciaRequest;
import com.chilpancingo.__incidencias_service.dto.ReporteIncidenciaResponse;
import com.chilpancingo.__incidencias_service.entity.ReporteIncidencia;
import com.chilpancingo.__incidencias_service.repository.ReporteIncidenciaRepository;
import com.chilpancingo.__incidencias_service.service.ReporteIncidenciaService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReporteIncidenciaServiceImpl implements ReporteIncidenciaService {

    @Autowired
    private ReporteIncidenciaRepository repository;

    @Override
    public ReporteIncidenciaResponse crear(ReporteIncidenciaRequest request) {
        ReporteIncidencia entidad = new ReporteIncidencia();
        entidad.setReporteId(request.getReporteId());
        entidad.setIncidenciaId(request.getIncidenciaId());

        return convertirResponse(repository.save(entidad));
    }

    @Override
    public List<ReporteIncidenciaResponse> listar() {
        return repository.findAll()
                .stream()
                .map(this::convertirResponse)
                .toList();
    }

    @Override
    public ReporteIncidenciaResponse obtener(Long id) {
        ReporteIncidencia entidad = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Relación reporte-incidencia no encontrada con ID: " + id));

        return convertirResponse(entidad);
    }

    @Override
    public List<ReporteIncidenciaResponse> listarPorReporte(Long reporteId) {
        return repository.findByReporteId(reporteId)
                .stream()
                .map(this::convertirResponse)
                .toList();
    }

    @Override
    public List<ReporteIncidenciaResponse> listarPorIncidencia(Long incidenciaId) {
        return repository.findByIncidenciaId(incidenciaId)
                .stream()
                .map(this::convertirResponse)
                .toList();
    }

    @Override
    public ReporteIncidenciaResponse actualizar(Long id, ReporteIncidenciaRequest request) {
        ReporteIncidencia entidad = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Relación reporte-incidencia no encontrada con ID: " + id));

        entidad.setReporteId(request.getReporteId());
        entidad.setIncidenciaId(request.getIncidenciaId());

        return convertirResponse(repository.save(entidad));
    }

    @Override
    public void eliminar(Long id) {
        if (!repository.existsById(id)) {
            throw new RuntimeException("Relación reporte-incidencia no encontrada con ID: " + id);
        }

        repository.deleteById(id);
    }

    private ReporteIncidenciaResponse convertirResponse(ReporteIncidencia entidad) {
        ReporteIncidenciaResponse response = new ReporteIncidenciaResponse();
        response.setId(entidad.getId());
        response.setReporteId(entidad.getReporteId());
        response.setIncidenciaId(entidad.getIncidenciaId());
        return response;
    }
}
package com.chilpancingo.__incidencias_service.service;

import com.chilpancingo.__incidencias_service.dto.ReporteIncidenciaRequest;
import com.chilpancingo.__incidencias_service.dto.ReporteIncidenciaResponse;

import java.util.List;

public interface ReporteIncidenciaService {

    ReporteIncidenciaResponse crear(ReporteIncidenciaRequest request);

    List<ReporteIncidenciaResponse> listar();

    ReporteIncidenciaResponse obtener(Long id);

    List<ReporteIncidenciaResponse> listarPorReporte(Long reporteId);

    List<ReporteIncidenciaResponse> listarPorIncidencia(Long incidenciaId);

    ReporteIncidenciaResponse actualizar(Long id, ReporteIncidenciaRequest request);

    void eliminar(Long id);
}
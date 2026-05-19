package com.chilpancingo.__incidencias_service.service;

import java.util.List;

import com.chilpancingo.__incidencias_service.dto.*;
import com.chilpancingo.__incidencias_service.entity.MotivoCierre;

public interface ReporteService {
    ReporteResponse crearReporte(ReporteRequest request);
    List<ReporteResponse> listar();
    ReporteResponse obtener(Long id);

    List<ReporteResponse> listarPorVerificador(Long usuarioId);
    void eliminar(Long id);
    ReporteResponse cambiarEstado(Long id, CambioEstadoRequest request);
    ReporteResponse cerrar(Long id, CerrarReporteRequest request);
    List<ReporteResponse> obtenerPorIncidencia(Long incidenciaId);
    ReporteResponse validarComoIncidencia(Long reporteId, ValidarReporteRequest request);
    List<MotivoCierre> listarMotivosCierre();
	ReporteResponse actualizar(Long id, ReporteRequest request);
	List<IncidenciaCercanaResponse> buscarIncidenciasCercanas(Long reporteId, Double radioMetros);
	ReporteResponse anexarReporteAIncidencia(Long reporteId, Long incidenciaId);
}
package com.chilpancingo.__incidencias_service.service;

import com.chilpancingo.__incidencias_service.dto.*;

import java.util.List;

public interface IncidenciaService {
    IncidenciaResponse crear(IncidenciaRequest request);
    List<IncidenciaResponse> listar();
    IncidenciaResponse obtener(Long id);
    IncidenciaResponse actualizar(Long id, IncidenciaRequest request);
    void eliminar(Long id);
}
package com.chilpancingo.__incidencias_service.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ReporteIncidenciaRequest {

    private Long reporteId;
    private Long incidenciaId;
    private String estado;
}
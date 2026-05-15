package com.chilpancingo.__incidencias_service.dto;

import lombok.Getter;
import lombok.Setter;

@Getter @Setter
public class CrearReporteIncidenciaRequest {

    private Long usuarioId;
    private Long ubicacionId;
    private String descripcion;

    private Long tipoIncidenciaId;
    private Long departamentoId;
}

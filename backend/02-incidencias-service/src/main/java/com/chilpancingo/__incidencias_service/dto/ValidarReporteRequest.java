package com.chilpancingo.__incidencias_service.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ValidarReporteRequest {

    private Long tipoIncidenciaId;
    private Long departamentoId;
    private Long usuarioId;
    private String nuevoEstado;
}
package com.chilpancingo.__incidencias_service.dto;

import lombok.Getter;
import lombok.Setter;

@Getter @Setter
public class CerrarReporteRequest {
    private Long motivoId;
    private Long usuarioId;
}
